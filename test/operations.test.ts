import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadConfig } from '../src/server/config.ts';
import { createDb, type Db } from '../src/server/db/pool.ts';
import { migrate } from '../src/server/db/migrations.ts';
import { seed } from '../src/server/db/seed.ts';
import { QUIET_MS, withErrorAlerts } from '../src/server/lib/alerts.ts';
import { matchTotp, totpAt } from '../src/server/lib/crypto.ts';
import { createLogger } from '../src/server/lib/log.ts';
import { login, upsertAdmin } from '../src/server/services/auth.ts';
import { dump, open, restore, saveFullBackup, seal } from '../src/server/services/backup.ts';
import type { Ctx } from '../src/server/services/context.ts';
import { getSetting, setSetting } from '../src/server/services/content.ts';
import { runMaintenance } from '../src/server/services/maintenance.ts';

const quiet = createLogger('error', () => {});

describe('error alerts', () => {
  it('sends the first error at once, then counts the rest until the quiet time is over', async () => {
    let clock = 0;
    const sent: string[] = [];
    const log = withErrorAlerts(
      quiet,
      async (t) => void sent.push(t),
      'site.test',
      () => clock,
    );
    log.error('request failed', { path: '/work', id: 'abc', err: new Error('ada@example.com typed this') });
    for (let i = 0; i < 50; i++) log.error('request failed', { path: '/about' });
    expect(sent).toHaveLength(1);
    expect(sent[0]).toContain('/work');
    expect(sent[0]).not.toContain('ada@example.com');
    clock = QUIET_MS + 1;
    log.error('request failed');
    expect(sent[1]).toContain('50 more');
  });

  it('does not alert about a failed alert', async () => {
    const send = vi.fn().mockRejectedValue(new Error('Telegram 500'));
    withErrorAlerts(quiet, send, 'site.test').error('x');
    await new Promise((r) => setTimeout(r, 5));
    expect(send).toHaveBeenCalledTimes(1);
  });
});

const url = process.env.TEST_DATABASE_URL;

describe.skipIf(!url)('backups, daily jobs and sign-in codes', () => {
  let db: Db;
  let ctx: Ctx;
  let dir = '';
  const files: { url: string; form: FormData }[] = [];
  const addMessage = (body: string, age = '0 DAY') =>
    db.query(
      `INSERT INTO messages (name, email, intent, body, ip_hash, notify_email, notify_whatsapp, created_at)
       VALUES ('Adé Ọlá 🎉', 'ade@example.com', 'hire', ?, REPEAT('a', 64), 'sent', 'off', NOW() - INTERVAL ${age})`,
      [body],
    );
  const bodies = async () =>
    ((await db.query('SELECT body FROM messages ORDER BY id'))[0] as { body: string }[]).map((r) => r.body);

  beforeAll(async () => {
    db = createDb(url!);
    await migrate(db, () => {});
    dir = mkdtempSync(join(tmpdir(), 'backups-'));
    ctx = {
      db,
      log: quiet,
      config: {
        ...loadConfig({ NODE_ENV: 'test' }),
        APP_ENV: 'production',
        isProd: true,
        TELEGRAM_BOT_TOKEN: '1:x',
        TELEGRAM_CHAT_ID: '1',
      },
      fetch: (async (u: string, init: RequestInit) => {
        files.push({ url: u, form: init.body as FormData });
        return new Response('{}');
      }) as typeof fetch,
    };
  });
  beforeEach(async () => {
    for (const t of ['messages', 'settings', 'admins', 'projects']) await db.query(`DELETE FROM ${t}`);
    await seed(db);
    files.length = 0;
  });
  afterAll(async () => {
    await db.query('DELETE FROM messages');
    await db.query('DELETE FROM settings');
    await db.query('DELETE FROM admins');
    await db.end();
    rmSync(dir, { recursive: true, force: true });
  });

  it('works in UTC on every connection', async () => {
    const zones = await Promise.all(
      Array.from({ length: 8 }, () => db.query('SELECT @@session.time_zone AS z, SLEEP(0.02)')),
    );
    expect(new Set(zones.map(([r]) => (r as { z: string }[])[0]!.z))).toEqual(new Set(['+00:00']));
  });

  it('restore drill: brings back everything exactly as it was', async () => {
    await upsertAdmin(ctx, 'admin@example.com', 'a-long-password-1');
    await addMessage('Ẹ káàárọ̀! "quotes", back\\slash,\nnew line and 🚗');
    const before = await dump(db, 'full');
    expect(before.tables.profile![0]!.data).toContain('I’ve built'); // a JSON column
    expect(before.tables.projects!.map((p) => p.mark)).toContain('₦ ⇄ $');
    const file = await saveFullBackup(ctx, dir);

    await db.query('DELETE FROM messages');
    await db.query('DELETE FROM admins');
    await db.query("UPDATE projects SET title = 'broken', links = '{}'");
    await db.query("UPDATE profile SET data = '{}'");
    await addMessage('written after the backup');

    const counts = await restore(db, open(readFileSync(file), ctx.config.SESSION_SECRET));
    expect(counts).toMatchObject({ messages: 1, admins: 1, profile: 1 });
    expect((await dump(db, 'full')).tables).toEqual(before.tables);
  });

  it('refuses a damaged file, the wrong secret, and a backup from a newer version', async () => {
    const d = await dump(db, 'full');
    const good = seal(d, 'secret');
    expect(good.includes('Korrect')).toBe(false); // encrypted
    const bad = Buffer.from(good);
    bad[bad.length - 1]! ^= 1;
    expect(() => open(bad, 'secret')).toThrow(/can’t be opened/);
    expect(() => open(good, 'other')).toThrow(/can’t be opened/);
    d.tables.schema_migrations!.push({ id: '999_future' });
    await expect(restore(db, d)).rejects.toThrow('999_future');
  });

  it('a restore that fails half way changes nothing', async () => {
    const d = await dump(db, 'full');
    const now = d.tables;
    const broken = structuredClone(d);
    broken.tables.projects!.push({ ...broken.tables.projects![0]!, id: '9999' }); // same slug twice
    await expect(restore(db, broken)).rejects.toThrow();
    expect((await dump(db, 'full')).tables).toEqual(now);
  });

  it('runs once a day: deletes old messages, keeps 14 days of backups, sends the content only when it changed', async () => {
    await addMessage('too old', '25 MONTH');
    await addMessage('recent', '23 MONTH');
    writeFileSync(join(dir, 'full-2020-01-01.bak'), 'old');
    writeFileSync(join(dir, 'notes.txt'), 'not ours');

    // Two copies of the app at the same moment: one does the work.
    const both = await Promise.all([runMaintenance(ctx, dir), runMaintenance(ctx, dir)]);
    expect(both.filter(Boolean)).toHaveLength(1);
    expect(await bodies()).toEqual(['recent']);
    expect(readdirSync(dir)).not.toContain('full-2020-01-01.bak');
    expect(readdirSync(dir)).toContain('notes.txt');
    expect(await runMaintenance(ctx, dir)).toBe(false); // not due again yet

    expect(files).toHaveLength(1);
    const doc = files[0]!.form.get('document') as File;
    const text = gunzipSync(Buffer.from(await doc.arrayBuffer())).toString('utf8');
    expect(text).toContain('Korrect Cars');
    for (const secret of ['ade@example.com', 'password_hash', 'totp_secret', '"messages"', '"admins"'])
      expect(text).not.toContain(secret);

    const tomorrow = Date.now() + 86_400_000;
    expect(await runMaintenance(ctx, dir, tomorrow)).toBe(true);
    expect(files).toHaveLength(1); // nothing changed, nothing sent
    await db.query("UPDATE projects SET title = 'New title' WHERE slug = 'drfix'");
    expect(await runMaintenance(ctx, dir, tomorrow + 86_400_000)).toBe(true);
    expect(files).toHaveLength(2);
  });

  it('tries again when the backup fails, and does not record a good run', async () => {
    const error = vi.fn();
    const blocked = join(dir, 'notes.txt', 'x'); // a folder can't be made inside a file
    expect(await runMaintenance({ ...ctx, log: { ...quiet, error } }, blocked)).toBe(false);
    expect(error).toHaveBeenCalledTimes(1);
    expect(await getSetting(db, 'maintenance_last_ok', null)).toBeNull();
    await setSetting(db, 'maintenance_last_ok', null);
    expect(await runMaintenance(ctx, dir)).toBe(true);
  });

  it('a sign-in code works once, also when it is sent twice at the same moment', async () => {
    const { totpSecret } = await upsertAdmin(ctx, 'admin@example.com', 'a-long-password-1');
    const code = totpAt(totpSecret, Math.floor(Date.now() / 30_000));
    expect(matchTotp(totpSecret, code)).not.toBeNull();
    const tryIt = () => login(ctx, { email: 'admin@example.com', password: 'a-long-password-1', totp: code });
    const both = await Promise.allSettled([tryIt(), tryIt()]);
    expect(both.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
    await expect(tryIt()).rejects.toMatchObject({ status: 401 });
  });
});
