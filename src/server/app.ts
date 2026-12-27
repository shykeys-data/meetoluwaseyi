import express, { type NextFunction, type Request, type Response } from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { rateKey } from './lib/client-ip.ts';
import { randomBytes, randomUUID } from 'node:crypto';
import type { Ctx } from './services/context.ts';
import type { DocumentRenderer } from './render.ts';
import { apiRouter } from './routes/api.ts';
import { pagesRouter } from './routes/pages.ts';
import { ping } from './db/pool.ts';
import { HttpError, tooMany } from './lib/http.ts';
import { safeEqual } from './lib/crypto.ts';
import { createPublicContent } from './services/public-content.ts';
import { getProfile } from './services/content.ts';
import { PROFILE } from './db/seed-data.ts';

export interface AppDeps {
  ctx: Ctx;
  renderer: DocumentRenderer;
  /** Static files and, in development, Vite's middleware. Mounted before the page routes. */
  assets?: express.RequestHandler[];
  /** False until the start-up database work (migrations, launch content) has finished. */
  isPrepared?: () => boolean;
}

/** Staging is private: HTTP basic auth on every route except the health checks, and never indexed. */
function stagingGate(ctx: Ctx): express.RequestHandler {
  const user = ctx.config.STAGING_USER;
  const pass = ctx.config.STAGING_PASSWORD ?? '';
  return (req, res, next) => {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    if (req.path === '/healthz' || req.path === '/readyz') return next();
    const [scheme, encoded] = (req.headers.authorization ?? '').split(' ');
    if (scheme === 'Basic' && encoded) {
      const [u = '', ...rest] = Buffer.from(encoded, 'base64').toString('utf8').split(':');
      if (safeEqual(u, user) && safeEqual(rest.join(':'), pass)) return next();
    }
    res.setHeader('WWW-Authenticate', 'Basic realm="meetoluwaseyi staging", charset="UTF-8"');
    res.status(401).type('text/plain').send('Staging is password-protected.');
  };
}

export function createApp({ ctx, renderer, assets = [], isPrepared = () => true }: AppDeps): express.Express {
  const { config, log } = ctx;
  const content = createPublicContent(ctx);
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1); // one proxy hop: the host's web server. Cloudflare's visitor IP is read in lib/client-ip.ts.

  // Request id + one access log line per request (no IPs, no bodies).
  app.use((req, res, next) => {
    const id = (req.get('x-request-id') ?? '').slice(0, 64) || randomUUID();
    res.locals.requestId = id;
    res.setHeader('X-Request-Id', id);
    res.locals.nonce = randomBytes(16).toString('base64');
    const started = Date.now();
    res.on('finish', () => {
      if (req.path.startsWith('/assets/')) return;
      log.info('request', {
        id,
        method: req.method,
        path: req.path,
        status: res.statusCode,
        ms: Date.now() - started,
      });
    });
    next();
  });

  // Security headers. Scripts run only from this site, Turnstile, or with this response's nonce.
  app.use((req, res, next) =>
    helmet({
      contentSecurityPolicy: config.isDev
        ? false // Vite's hot reload injects inline scripts in development
        : {
            useDefaults: false,
            directives: {
              defaultSrc: ["'self'"],
              scriptSrc: [
                "'self'",
                `'nonce-${res.locals.nonce as string}'`,
                'https://challenges.cloudflare.com',
                'https://www.googletagmanager.com',
              ],
              styleSrc: ["'self'", "'unsafe-inline'"],
              imgSrc: [
                "'self'",
                'data:',
                'https://res.cloudinary.com',
                'https://*.google-analytics.com',
                'https://*.googletagmanager.com',
              ],
              fontSrc: ["'self'"],
              connectSrc: [
                "'self'",
                'https://api.cloudinary.com',
                'https://*.google-analytics.com',
                'https://*.analytics.google.com',
                'https://*.googletagmanager.com',
              ],
              frameSrc: ['https://challenges.cloudflare.com'],
              frameAncestors: ["'none'"],
              formAction: ["'self'"],
              baseUri: ["'self'"],
              objectSrc: ["'none'"],
              upgradeInsecureRequests: [],
            },
          },
      strictTransportSecurity: config.isDev ? false : { maxAge: 31536000, includeSubDomains: true },
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
      crossOriginEmbedderPolicy: false,
      xFrameOptions: { action: 'deny' },
    })(req, res, next),
  );
  app.use((_req, res, next) => {
    res.setHeader(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
    );
    next();
  });

  // Health: /healthz = the process is up; /readyz = start-up work is done, the database
  // answers, the saved profile is valid and the home page renders. The deploy script approves or rolls back a
  // release on /readyz, so a release whose pages are broken must fail here. Never cached.
  app.get('/healthz', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({ data: { status: 'ok' } });
  });
  app.get('/readyz', async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const status = await recentReadiness();
    res.status(status === 'ready' ? 200 : 503).json({ data: { status } });
  });

  // /readyz is public and renders a page, so a flood of calls shares one check every 2 seconds.
  let check: { at: number; result: Promise<string> } | null = null;
  function recentReadiness(): Promise<string> {
    if (!check || Date.now() - check.at > 2000) check = { at: Date.now(), result: readiness() };
    return check.result;
  }
  async function readiness(): Promise<string> {
    if (!(await ping(ctx.db))) return 'database unavailable';
    if (!isPrepared()) return 'database setup not finished';
    try {
      const profile = await getProfile(ctx.db);
      if (!profile) return 'saved profile missing or not valid';
      const data = { route: 'home', path: '/', mode: 'serious', intro: false, profile } as const;
      await renderer.page({ ...data, projects: await content.projects() }, 'readyz', config.SITE_URL);
      return 'ready';
    } catch (err) {
      log.error('readiness check failed', { err });
      return 'pages do not render';
    }
  }

  // One address for the live site: anything that isn't SITE_URL's host (e.g. meetoluwaseyi.com without www)
  // is sent there permanently, keeping the path, so links and search results all point to one place.
  if (config.isProd) {
    const canonical = new URL(config.SITE_URL);
    app.use((req, res, next) => {
      if (req.hostname === canonical.hostname) return next();
      res.redirect(301, `${canonical.origin}${req.originalUrl}`);
    });
  }

  if (config.isStaging) app.use(stagingGate(ctx));

  // Every route: 300 requests per minute per IP.
  app.use(
    rateLimit({
      windowMs: 60_000,
      limit: 300,
      standardHeaders: 'draft-8',
      legacyHeaders: false,
      keyGenerator: rateKey,
      handler: (_q, _s, next) => next(tooMany()),
    }),
  );

  // Bodies are small: 50 KB cap, JSON for the API, urlencoded for the no-JavaScript contact form.
  app.use(express.json({ limit: '50kb' }));
  app.use(express.urlencoded({ extended: false, limit: '50kb', parameterLimit: 20 }));

  for (const a of assets) app.use(a);

  app.use('/api/v1', apiRouter(ctx, content));
  app.use('/api', (_req, _res, next) => next(new HttpError(404, 'not_found', 'No such endpoint.')));

  // Admin: an unlisted path that loads a separate, lazy bundle. Never indexed or cached.
  app.get([config.ADMIN_PATH, `${config.ADMIN_PATH}/{*rest}`], async (_req, res, next) => {
    try {
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      res.type('html').send(await renderer.admin(res.locals.nonce as string));
    } catch (err) {
      next(err);
    }
  });

  app.use(pagesRouter(ctx, renderer, content));

  // Last resort: log the details, never send a stack trace to the browser.
  app.use(async (err: unknown, req: Request, res: Response, _next: NextFunction) => {
    const known = err instanceof HttpError;
    const status = known
      ? err.status
      : typeof err === 'object' && err && 'status' in err && Number((err as { status: number }).status) < 500
        ? Number((err as { status: number }).status)
        : 500;
    if (status >= 500) log.error('request failed', { id: res.locals.requestId, path: req.path, err });
    if (res.headersSent) return;
    if (status === 503) res.setHeader('Retry-After', '60'); // tells search engines to come back, not drop the page
    if (req.path.startsWith('/api/')) {
      const body = known
        ? { code: err.code, message: err.message, ...(err.fields ? { fields: err.fields } : {}) }
        : status === 413
          ? { code: 'too_large', message: 'That request is too large.' }
          : status < 500
            ? { code: 'bad_request', message: 'That request couldn’t be read.' }
            : { code: 'server_error', message: 'Something went wrong on our side. Please try again.' };
      return res.status(status).json({ error: body });
    }
    try {
      const profile = await content.profile().catch(() => PROFILE);
      const html = await renderer.page(
        {
          route: status === 404 ? 'notfound' : 'error',
          path: req.path,
          mode: 'playful',
          intro: false,
          profile,
          projects: [],
        },
        res.locals.nonce as string,
        config.SITE_URL,
      );
      res.status(status).setHeader('Cache-Control', 'no-store');
      res.type('html').send(html);
    } catch {
      res
        .status(status)
        .type('text/plain')
        .send('Something went wrong on our side. Please try again in a minute.');
    }
  });

  return app;
}
