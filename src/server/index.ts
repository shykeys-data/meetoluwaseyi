import { cacheControlFor } from './lib/cache.ts';
import express from 'express';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadConfig, loadDotEnv, ConfigError } from './config.ts';
import { createDb } from './db/pool.ts';
import { keepPreparing, prepareDatabase } from './db/setup.ts';
import { resendPendingAlerts } from './services/messages.ts';
import { runMaintenance } from './services/maintenance.ts';
import { sendTelegram } from './services/notify.ts';
import { withErrorAlerts } from './lib/alerts.ts';
import { createLogger } from './lib/log.ts';
import { createApp } from './app.ts';
import { createRenderer } from './render.ts';
import { pingIndexNow } from './jobs/indexnow.ts';
import type { Ctx } from './services/context.ts';

const here = dirname(fileURLToPath(import.meta.url));
// Built: dist/server/index.js -> dist/client. Development (tsx): src/server -> dist/client is unused.
const root = resolve(here, '../..');
const clientDir = resolve(root, 'dist/client');

async function main() {
  // A full disk or a closed log pipe must not stop the site: losing log lines is better than losing the pages.
  for (const out of [process.stdout, process.stderr]) out.on('error', () => {});
  if (process.env.NODE_ENV !== 'production') loadDotEnv(resolve(root, '.env'));
  let config;
  try {
    config = loadConfig();
  } catch (err) {
    if (err instanceof ConfigError) {
      // Refuse to start half-configured. The message lists every problem at once.
      console.error(err.message);
      process.exit(1);
    }
    throw err;
  }
  const log = createLogger(config.isDev ? 'debug' : 'info');
  const db = createDb(config.DATABASE_URL);
  if (!config.isDev) {
    const off = (
      ['TURNSTILE_SECRET', 'RESEND_API_KEY', 'TELEGRAM_BOT_TOKEN', 'CLOUDINARY_KEY'] as const
    ).filter((k) => !config[k]);
    if (off.length) log.warn('features off until their keys are set', { missing: off });
  }
  const ctx: Ctx = { db, config, log, fetch: globalThis.fetch };
  if (!config.isDev && config.TELEGRAM_BOT_TOKEN && config.TELEGRAM_CHAT_ID)
    ctx.log = withErrorAlerts(log, (text) => sendTelegram(ctx, text), new URL(config.SITE_URL).host);

  // If the database is down, the app still starts, keeps retrying the setup, and /readyz says it isn't ready.
  let prepared = false;
  await keepPreparing(
    () => prepareDatabase(ctx),
    ctx.log,
    () => {
      prepared = true;
      // Alerts cut off by a restart are sent now, then checked for every 10 minutes.
      const resend = () =>
        void resendPendingAlerts(ctx).catch((err) => log.warn('resending alerts failed', { err }));
      resend();
      setInterval(resend, 10 * 60_000).unref();
      // Daily jobs: due once a day, checked shortly after start and then every hour.
      if (!config.isDev) {
        const daily = () =>
          void runMaintenance(ctx, resolve(root, 'backups')).catch((err) =>
            ctx.log.error('daily jobs failed', { err }),
          );
        setTimeout(daily, 15_000).unref();
        setInterval(daily, 60 * 60_000).unref();
      }
    },
  );

  const assets: express.RequestHandler[] = [];
  let vite: import('vite').ViteDevServer | undefined;
  if (config.isDev) {
    const { createServer } = await import('vite');
    vite = await createServer({ root, server: { middlewareMode: true }, appType: 'custom' });
    assets.push(vite.middlewares);
  } else {
    const files = express.static(clientDir, {
      index: false,
      setHeaders(res, path) {
        res.setHeader('Cache-Control', cacheControlFor(path));
      },
    });
    assets.push((req, res, next) => (req.path === '/manifest.json' ? next() : files(req, res, next)));
  }

  const renderer = createRenderer({ clientDir, ...(vite ? { vite } : {}) });
  const app = createApp({ ctx, renderer, assets, isPrepared: () => prepared });

  const server = app.listen(config.PORT, () =>
    log.info('listening', { port: config.PORT, env: config.APP_ENV }),
  );

  // Live site only: a minute after start, tell Bing about new or changed pages (IndexNow).
  if (config.APP_ENV === 'production')
    setTimeout(() => {
      pingIndexNow(ctx, resolve(root, 'tmp/indexnow-sent.json')).catch((err) =>
        log.warn('indexnow ping failed', { err }),
      );
    }, 60_000).unref();

  // Graceful shutdown: stop taking requests, finish the ones in flight, close the database.
  let closing = false;
  const shutdown = (signal: string) => {
    if (closing) return;
    closing = true;
    log.info('shutting down', { signal });
    server.close(() => {
      void db.end().finally(() => process.exit(0));
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('unhandledRejection', (err) => ctx.log.error('unhandled rejection', { err }));
}

void main();
