import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { mkdir, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { gunzipSync, gzipSync } from 'node:zlib';
import type { RowDataPacket } from 'mysql2';
import type { Db } from '../db/pool.ts';
import type { Ctx } from './context.ts';
import { fetchWithTimeout } from './context.ts';
import { deriveKey } from '../lib/crypto.ts';

/**
 * Two kinds of backup (see docs/adr/0008-backups-and-alerts.md):
 *  - full: every table, encrypted, kept on the server for 14 days.
 *  - content: the public site content only, sent to Oluwaseyi's private Telegram chat, so a copy survives if the
 *    server is lost. It holds no messages and no login details, because Telegram keeps files for good.
 */
const CONTENT_TABLES = ['schema_migrations', 'profile', 'projects', 'project_slug_history'] as const;
const PRIVATE_TABLES = ['messages', 'admins', 'settings'] as const;
export const KEEP_DAYS = 14;
const MAGIC = Buffer.from('MOBK1');

type Row = Record<string, string | null>;
export interface Dump {
  kind: 'full' | 'content';
  createdAt: string;
  tables: Record<string, Row[]>;
}

/** Reads the tables in one moment, so rows that refer to each other always match. */
export async function dump(db: Db, kind: Dump['kind']): Promise<Dump> {
  const names = kind === 'full' ? [...CONTENT_TABLES, ...PRIVATE_TABLES] : [...CONTENT_TABLES];
  const conn = await db.getConnection();
  try {
    await conn.query('START TRANSACTION WITH CONSISTENT SNAPSHOT');
    const tables: Dump['tables'] = {};
    for (const name of names) {
      // Every value is read as text and goes back in as text, so nothing is rounded or reformatted.
      const [rows] = await conn.query<RowDataPacket[]>({
        sql: `SELECT * FROM \`${name}\` ORDER BY 1`,
        // utf8 is stated because MySQL labels JSON columns as binary, which garbles ’, ₦ and ọ.
        typeCast: (field) => field.string('utf8'),
      });
      tables[name] = rows.map((r) => ({ ...r }) as Row);
    }
    return { kind, createdAt: new Date().toISOString(), tables };
  } finally {
    await conn.rollback().catch(() => {});
    conn.release();
  }
}

/**
 * Replaces the tables found in the dump, all or nothing. Tables that are not in the dump are left alone.
 * The database must already have the current structure (run migrate first).
 */
export async function restore(db: Db, d: Dump): Promise<Record<string, number>> {
  const known: readonly string[] = [...CONTENT_TABLES, ...PRIVATE_TABLES];
  const names = Object.keys(d.tables).filter((n) => n !== 'schema_migrations');
  const unknown = names.filter((n) => !known.includes(n));
  if (unknown.length) throw new Error(`This backup has tables the site doesn't know: ${unknown.join(', ')}`);
  const [have] = await db.query<RowDataPacket[]>('SELECT id FROM schema_migrations');
  const applied = new Set(have.map((r) => String(r.id)));
  const newer = (d.tables.schema_migrations ?? []).map((r) => String(r.id)).filter((id) => !applied.has(id));
  if (newer.length)
    throw new Error(`This backup is from a newer version of the site. Missing here: ${newer.join(', ')}`);

  const counts: Record<string, number> = {};
  const conn = await db.getConnection();
  try {
    await conn.query('SET FOREIGN_KEY_CHECKS = 0');
    await conn.beginTransaction();
    for (const name of names) {
      const rows = d.tables[name] ?? [];
      await conn.query(`DELETE FROM \`${name}\``);
      for (const row of rows) {
        const cols = Object.keys(row);
        if (!cols.every((c) => /^[a-z0-9_]+$/.test(c))) throw new Error(`Unexpected column in ${name}`);
        await conn.query(
          `INSERT INTO \`${name}\` (${cols.map((c) => `\`${c}\``).join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`,
          cols.map((c) => row[c] ?? null),
        );
      }
      counts[name] = rows.length;
    }
    await conn.commit();
    return counts;
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    await conn.query('SET FOREIGN_KEY_CHECKS = 1').catch(() => conn.destroy());
    conn.release();
  }
}

const pack = (d: Dump) => gzipSync(JSON.stringify(d));

export function seal(d: Dump, secret: string): Buffer {
  const iv = randomBytes(12);
  const c = createCipheriv('aes-256-gcm', deriveKey(secret, 'backup'), iv);
  const body = Buffer.concat([c.update(pack(d)), c.final()]);
  return Buffer.concat([MAGIC, iv, c.getAuthTag(), body]);
}

/** Opens either kind of file: an encrypted full backup or a plain content backup. */
export function open(file: Buffer, secret: string): Dump {
  if (!file.subarray(0, MAGIC.length).equals(MAGIC)) return JSON.parse(gunzipSync(file).toString('utf8'));
  const at = MAGIC.length;
  const d = createDecipheriv('aes-256-gcm', deriveKey(secret, 'backup'), file.subarray(at, at + 12));
  d.setAuthTag(file.subarray(at + 12, at + 28));
  let plain: Buffer;
  try {
    plain = Buffer.concat([d.update(file.subarray(at + 28)), d.final()]);
  } catch {
    throw new Error(
      'This backup can’t be opened: the file is damaged, or SESSION_SECRET is not the one it was made with.',
    );
  }
  return JSON.parse(gunzipSync(plain).toString('utf8'));
}

const NAME = /^full-(\d{4}-\d{2}-\d{2})\.bak$/;

/** Writes today's full backup and removes copies older than KEEP_DAYS. Returns the file's path. */
export async function saveFullBackup(ctx: Ctx, dir: string, now = new Date()): Promise<string> {
  const data = seal(await dump(ctx.db, 'full'), ctx.config.SESSION_SECRET);
  open(data, ctx.config.SESSION_SECRET); // a backup that can't be opened is not a backup
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const file = join(dir, `full-${now.toISOString().slice(0, 10)}.bak`);
  await writeFile(`${file}.part`, data, { mode: 0o600 });
  await rename(`${file}.part`, file);
  const oldest = new Date(now.getTime() - KEEP_DAYS * 86_400_000).toISOString().slice(0, 10);
  for (const name of await readdir(dir)) {
    const day = NAME.exec(name)?.[1];
    if (day && day <= oldest) await rm(join(dir, name));
  }
  return file;
}

/** The same content gives the same fingerprint, so an unchanged site isn't sent again every night. */
export const fingerprint = (d: Dump) => createHash('sha256').update(JSON.stringify(d.tables)).digest('hex');

export async function sendContentBackup(ctx: Ctx, d: Dump): Promise<void> {
  const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: chatId } = ctx.config;
  if (!token || !chatId) throw new Error('Telegram not configured');
  const form = new FormData();
  form.set('chat_id', chatId);
  form.set(
    'caption',
    `meetoluwaseyi.com (${ctx.config.APP_ENV}): copy of the site content. Keep it; the runbook says how to restore it. No messages or login details inside.`,
  );
  form.set('disable_notification', 'true');
  form.set('document', new Blob([pack(d)]), `site-content-${d.createdAt.slice(0, 10)}.json.gz`);
  const res = await fetchWithTimeout(
    ctx,
    `https://api.telegram.org/bot${token}/sendDocument`,
    { method: 'POST', body: form },
    30_000,
  );
  // Never echo the response body: the bot token is part of the URL and errors can quote it.
  if (!res.ok) throw new Error(`Telegram ${res.status}`);
}
