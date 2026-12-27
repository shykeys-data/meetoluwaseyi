import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { createApp } from '../src/server/app.ts';
import { loadConfig } from '../src/server/config.ts';
import { createDb, withTimeLimit, type Db } from '../src/server/db/pool.ts';
import { migrate } from '../src/server/db/migrations.ts';
import { seed } from '../src/server/db/seed.ts';
import { keepPreparing, prepareDatabase } from '../src/server/db/setup.ts';
import { createLogger } from '../src/server/lib/log.ts';
import { lastGood } from '../src/server/services/public-content.ts';
import { resendPendingAlerts, verifyTurnstile } from '../src/server/services/messages.ts';
import type { Ctx } from '../src/server/services/context.ts';
import type { DocumentRenderer } from '../src/server/render.ts';

/** Each test here repeats a failure found in the December 2026 failure tests. */
const quiet = createLogger('error', () => {});
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe('last good copy', () => {
  it('shares one query between many visitors at once', async () => {
    const load = vi.fn(async () => {
      await wait(20);
      return 'content';
    });
    const c = lastGood('x', load, quiet);
    const all = await Promise.all(Array.from({ length: 200 }, () => c.get()));
    expect(new Set(all)).toEqual(new Set(['content']));
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('shows the last good copy when the database fails or hangs, and recovers', async () => {
    let mode: 'ok' | 'down' | 'hang' = 'ok';
    let n = 0;
    const load = () =>
      mode === 'ok'
        ? Promise.resolve(++n)
        : mode === 'down'
          ? Promise.reject(new Error('down'))
          : new Promise<number>((_, no) => setTimeout(() => no(new Error('late')), 60));
    const c = lastGood('x', load, quiet, { freshMs: 0, waitMs: 20 });
    expect(await c.get()).toBe(1);
    mode = 'down';
    expect(await c.get()).toBe(1);
    mode = 'hang';
    const started = Date.now();
    expect(await c.get()).toBe(1);
    expect(Date.now() - started).toBeLessThan(55);
    await wait(80);
    mode = 'ok';
    expect(await c.get()).toBe(2);
  });

  it('fails when there is no copy yet, and never keeps a result that an admin save made old', async () => {
    await expect(lastGood('x', () => Promise.reject(new Error('down')), quiet).get()).rejects.toThrow('down');
    const answers = ['before save', 'after save'];
    const c = lastGood(
      'x',
      async () => {
        const a = answers.shift();
        await wait(20);
        return a;
      },
      quiet,
    );
    const slow = c.get();
    c.expire();
    await slow;
    expect(await c.get()).toBe('after save');
  });
});

describe('database time limit', () => {
  it('closes a stuck connection instead of reusing it', async () => {
    const conn = { query: () => new Promise(() => {}), execute: vi.fn(), destroy: vi.fn(), release: vi.fn() };
    const db = withTimeLimit({ getConnection: async () => conn } as unknown as Db, 30);
    await expect(db.query('SELECT 1')).rejects.toThrow('longer than 30 ms');
    expect(conn.destroy).toHaveBeenCalledTimes(1);
    expect(conn.release).not.toHaveBeenCalled();
  });

  it('returns the connection after a normal query and after a failed one', async () => {
    const conn = {
      query: vi.fn().mockResolvedValueOnce('rows').mockRejectedValueOnce(new Error('bad sql')),
      execute: vi.fn(),
      destroy: vi.fn(),
      release: vi.fn(),
    };
    const db = withTimeLimit({ getConnection: async () => conn } as unknown as Db, 50);
    expect(await db.query('SELECT 1')).toBe('rows');
    await expect(db.query('SELECT x')).rejects.toThrow('bad sql');
    expect(conn.release).toHaveBeenCalledTimes(2);
    expect(conn.destroy).not.toHaveBeenCalled();
  });
});

it('keeps retrying the start-up database work until it succeeds', async () => {
  const prepare = vi.fn().mockRejectedValueOnce(new Error('down')).mockResolvedValue(undefined);
  const ready = vi.fn();
  await keepPreparing(prepare, quiet, ready, 10);
  expect(ready).not.toHaveBeenCalled();
  await wait(60);
  expect(ready).toHaveBeenCalledTimes(1);
});

it('accepts a message when the spam check is down, but not when it says no', async () => {
  const config = { ...loadConfig({ NODE_ENV: 'test' }), TURNSTILE_SECRET: 's' };
  const ctx = (answer: () => Promise<Response>) => ({ config, log: quiet, fetch: answer }) as unknown as Ctx;
  const down = ctx(() => Promise.reject(new Error('no answer')));
  const broken = ctx(async () => new Response('', { status: 503 }));
  const no = ctx(async () => new Response('{"success":false}'));
  expect(await verifyTurnstile(down, 't', '1.1.1.1')).toBe(true);
  expect(await verifyTurnstile(broken, 't', '1.1.1.1')).toBe(true);
  expect(await verifyTurnstile(no, 't', '1.1.1.1')).toBe(false);
  expect(await verifyTurnstile(down, undefined, '1.1.1.1')).toBe(false);
});

const url = process.env.TEST_DATABASE_URL;

describe.skipIf(!url)('with a real database', () => {
  let db: Db;
  let ctx: Ctx;
  let server: Server;
  let base = '';
  let broken = false;
  const calls: string[] = [];
  const renderer: DocumentRenderer = {
    page: async (d) => {
      if (broken) throw new Error('template bug');
      return `<html data-route="${d.route}">${d.profile.name} ${d.projects.length}</html>`;
    },
    admin: async () => '',
  };
  const status = async (path: string) => (await fetch(base + path, { redirect: 'manual' })).status;

  beforeAll(async () => {
    db = createDb(url!);
    await migrate(db, () => {});
    await seed(db);
    ctx = {
      db,
      config: { ...loadConfig({ NODE_ENV: 'test', DATABASE_URL: url }), RESEND_API_KEY: 'k' },
      log: quiet,
      fetch: (async (u: string) => {
        calls.push(u);
        return new Response('{}');
      }) as typeof fetch,
    };
    server = createApp({ ctx, renderer }).listen(0);
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });
  afterAll(async () => {
    server.close();
    await db.end();
  });

  it('answers 100 visitors at the same moment', async () => {
    const all = await Promise.all(Array.from({ length: 100 }, () => status('/')));
    expect(all.every((s) => s === 200)).toBe(true);
  });

  it('fails the readiness check when pages do not render, so a bad release is rolled back', async () => {
    broken = true;
    await wait(2100);
    expect(await status('/readyz')).toBe(503);
    broken = false;
    await wait(2100);
    expect(await status('/readyz')).toBe(200);
  });

  it('keeps an invalid saved profile as it is, and keeps the site up', async () => {
    await db.query("UPDATE profile SET data = JSON_REMOVE(data, '$.name') WHERE id = 1");
    const saved = async () => JSON.stringify((await db.query('SELECT data FROM profile WHERE id = 1'))[0]);
    const before = await saved();
    await prepareDatabase(ctx);
    expect(await saved()).toBe(before);
    const fresh = createApp({ ctx, renderer }).listen(0);
    const at = `http://127.0.0.1:${(fresh.address() as AddressInfo).port}`;
    expect(await (await fetch(`${at}/`)).text()).toContain('Oluwaseyi Oshunwusi');
    expect((await fetch(`${at}/readyz`)).status).toBe(503);
    fresh.close();
    await seed(db);
  });

  it('answers 503 with Retry-After when there is nothing to show', async () => {
    const dead = { ...ctx, db: createDb('mysql://x:x@127.0.0.1:1/x') };
    const app = createApp({ ctx: dead, renderer }).listen(0);
    const r = await fetch(`http://127.0.0.1:${(app.address() as AddressInfo).port}/`);
    expect(r.status).toBe(503);
    expect(r.headers.get('retry-after')).toBe('60');
    app.close();
    await dead.db.end();
  });

  it('sends an alert that a restart cut off, once', async () => {
    const add = (minutes: number) =>
      db.query(
        `INSERT INTO messages (name, email, intent, body, ip_hash, notify_whatsapp, created_at)
         VALUES ('Ada', 'ada@example.com', 'hire', 'Can we talk about a project?', REPEAT('a', 64), 'off', NOW() - INTERVAL ? MINUTE)`,
        [minutes],
      );
    await db.query('DELETE FROM messages');
    await add(10);
    await add(0); // still being sent by the running app: leave it alone
    calls.length = 0;
    const [a, b] = await Promise.all([resendPendingAlerts(ctx), resendPendingAlerts(ctx)]);
    expect(a + b).toBe(1);
    expect(calls).toHaveLength(1);
    expect(await resendPendingAlerts(ctx)).toBe(0);
    await db.query('DELETE FROM messages');
  });
});
