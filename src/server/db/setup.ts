import type { Ctx } from '../services/context.ts';
import { createDb } from './pool.ts';
import { migrate } from './migrations.ts';
import { seed } from './seed.ts';
import { getProfile, hasProfile } from '../services/content.ts';
import { bootstrapAdmin } from '../services/auth.ts';

/**
 * The host has no shell, so the app prepares its own database on start: apply new migrations, load the launch
 * content into an empty database, and create the first admin from ADMIN_INITIAL_PASSWORD. Safe to repeat.
 * It uses its own connection, because a migration may take longer than a page query is allowed to.
 */
export async function prepareDatabase(ctx: Ctx): Promise<void> {
  const { log } = ctx;
  const db = createDb(ctx.config.DATABASE_URL, { queryTimeoutMs: 120_000 });
  try {
    await migrate(db, (m) => log.info('migration', { m }));
    // Launch content goes into an empty database only. A saved profile is never replaced, even a broken one.
    if (!(await hasProfile(db))) log.info('loaded launch content', await seed(db));
    else if (!(await getProfile(db)))
      log.error('the saved profile is not valid: pages use the built-in one until it is fixed in the admin');
    if (await bootstrapAdmin({ ...ctx, db }))
      log.warn('first admin created: sign in and set up 2FA, then remove ADMIN_INITIAL_PASSWORD');
  } finally {
    await db.end().catch(() => {});
  }
}

/** Runs the setup and, if the database is down, keeps trying until it works. */
export function keepPreparing(
  prepare: () => Promise<void>,
  log: Ctx['log'],
  onReady: () => void,
  retryMs = 15_000,
): Promise<void> {
  return prepare().then(onReady, (err) => {
    log.error('database setup failed, trying again soon', { err, retryMs });
    setTimeout(() => void keepPreparing(prepare, log, onReady, retryMs), retryMs).unref();
  });
}
