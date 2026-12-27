import mysql from 'mysql2/promise';

export type Db = mysql.Pool;

/** Longest one page or API query may take, including the wait for a free connection. */
export const QUERY_TIMEOUT_MS = 5_000;

/**
 * One connection pool for the app. Every query in the codebase goes through
 * `db.execute(sql, params)` with `?` placeholders, so user input is never pasted into SQL.
 */
export function createDb(url: string, opts: { queryTimeoutMs?: number } = {}): Db {
  const pool = mysql.createPool({
    uri: url,
    connectionLimit: 5,
    waitForConnections: true,
    queueLimit: 200,
    charset: 'utf8mb4',
    timezone: 'Z',
    dateStrings: false,
    // Multiple statements stay off, so one query can never smuggle in a second.
    multipleStatements: false,
    connectTimeout: 5_000,
  });
  // Every connection works in UTC, whatever the database server's own clock is set to. Without this, saved
  // times and the daily message limit drift by the server's offset.
  pool.on('connection', (conn) => void conn.query("SET time_zone = '+00:00'"));
  return withTimeLimit(pool, opts.queryTimeoutMs ?? QUERY_TIMEOUT_MS);
}

type Run = (...args: unknown[]) => Promise<unknown>;

/**
 * Gives every query a time limit. When one runs over, its connection is closed instead of going back to the
 * pool: a stuck connection never answers again, and five of them would stop the whole site.
 */
export function withTimeLimit(pool: Db, ms: number): Db {
  const late = () => new Error(`Database query took longer than ${ms} ms`);
  const limit = <T>(work: Promise<T>, giveUp: () => void, left: number): Promise<T> =>
    new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        giveUp();
        reject(late());
      }, left);
      work.then(resolve, reject).finally(() => clearTimeout(timer));
    });

  const open = pool.getConnection.bind(pool);
  const connect = () => {
    const wanted = open();
    // If the connection turns up after we gave up, hand it straight back.
    return limit(wanted, () => void wanted.then((c) => c.release()).catch(() => {}), ms);
  };

  const guarded = async () => {
    const conn = await connect();
    for (const name of ['query', 'execute', 'beginTransaction', 'commit', 'rollback'] as const) {
      const run = conn[name].bind(conn) as Run;
      (conn as unknown as Record<string, Run>)[name] = (...args) =>
        limit(run(...args), () => conn.destroy(), ms);
    }
    return conn;
  };

  const once =
    (name: 'query' | 'execute'): Run =>
    async (...args) => {
      const until = Date.now() + ms;
      const conn = await connect();
      let stuck = false;
      try {
        return await limit(
          (conn[name].bind(conn) as Run)(...args),
          () => {
            stuck = true;
            conn.destroy();
          },
          Math.max(1, until - Date.now()),
        );
      } finally {
        if (!stuck) conn.release();
      }
    };

  return Object.assign(pool, {
    getConnection: guarded,
    query: once('query'),
    execute: once('execute'),
  }) as Db;
}

/** MySQL returns JSON columns as objects; MariaDB returns them as strings. Accept both. */
export function json<T>(value: unknown, fallback: T): T {
  if (value === null || value === undefined) return fallback;
  if (typeof value === 'string') {
    try {
      return JSON.parse(value) as T;
    } catch {
      return fallback;
    }
  }
  return value as T;
}

export async function ping(db: Db): Promise<boolean> {
  try {
    await db.query('SELECT 1');
    return true;
  } catch {
    return false;
  }
}
