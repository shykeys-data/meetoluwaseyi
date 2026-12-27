import type { Ctx } from './context.ts';
import { getProfile, hasProfile, listPublishedProjects } from './content.ts';
import { PROFILE } from '../db/seed-data.ts';
import { HttpError } from '../lib/http.ts';
import type { Profile, PublicProject } from '../../shared/schemas.ts';

/** How long a copy is used before the next visitor triggers a refresh. */
export const FRESH_MS = 30_000;
/** Longest a visitor waits for a refresh when an older copy is ready to show. */
export const WAIT_MS = 2_000;

const unavailable = () =>
  new HttpError(
    503,
    'not_ready',
    'The site’s content can’t be loaded right now. Please try again in a minute.',
  );

/**
 * Keeps the last good copy of something read from the database. Many visitors at once share one query,
 * and if the database is down or slow they get the last good copy instead of an error.
 */
export function lastGood<T>(
  name: string,
  load: () => Promise<T>,
  log: Ctx['log'],
  opts: { freshMs?: number; waitMs?: number } = {},
) {
  const freshMs = opts.freshMs ?? FRESH_MS;
  const waitMs = opts.waitMs ?? WAIT_MS;
  let copy: { value: T } | null = null;
  let checkedAt = 0;
  let version = 0;
  let pending: Promise<T> | null = null;

  const refresh = (): Promise<T> => {
    const startedAt = version;
    const p: Promise<T> = load()
      .then((value) => {
        // A save in the admin while this was loading makes the result old: don't keep it.
        if (startedAt === version) {
          copy = { value };
          checkedAt = Date.now();
        }
        return value;
      })
      .finally(() => {
        if (pending === p) pending = null;
      });
    return p;
  };

  return {
    async get(): Promise<T> {
      if (copy && Date.now() - checkedAt < freshMs) return copy.value;
      pending ??= refresh();
      if (!copy) return pending;
      const old = copy.value;
      let timer: NodeJS.Timeout | undefined;
      try {
        return await Promise.race([
          pending,
          new Promise<never>((_, reject) => {
            timer = setTimeout(() => reject(new Error(`${name} took longer than ${waitMs} ms`)), waitMs);
          }),
        ]);
      } catch (err) {
        checkedAt = Date.now(); // don't make every visitor wait: try again after freshMs
        log.error('database problem: showing the last good copy', { name, err });
        return old;
      } finally {
        clearTimeout(timer);
      }
    },
    /** Called after a save in the admin, so the change shows on the next visit. The old copy stays as backup. */
    expire() {
      version++;
      checkedAt = 0;
      pending = null;
    },
  };
}

export interface PublicContent {
  profile(): Promise<Profile>;
  projects(): Promise<PublicProject[]>;
  expire(): void;
}

export function createPublicContent(ctx: Ctx): PublicContent {
  const profile = lastGood<Profile | null>(
    'profile',
    async () => {
      const found = await getProfile(ctx.db);
      if (!found && (await hasProfile(ctx.db))) throw new InvalidProfile();
      return found;
    },
    ctx.log,
  );
  const projects = lastGood('projects', () => listPublishedProjects(ctx.db), ctx.log);
  return {
    async profile() {
      try {
        const found = await profile.get();
        if (found) return found;
      } catch (err) {
        ctx.log.error('profile not available', { err });
        // A saved profile that fails validation must not take the site down. The saved row is left alone.
        if (err instanceof InvalidProfile) return PROFILE;
      }
      throw unavailable();
    },
    async projects() {
      try {
        return await projects.get();
      } catch (err) {
        ctx.log.error('projects not available', { err });
        throw unavailable();
      }
    },
    expire() {
      profile.expire();
      projects.expire();
    },
  };
}

class InvalidProfile extends Error {
  constructor() {
    super('The saved profile is missing a field or has a wrong value. Fix it in the admin.');
    this.name = 'InvalidProfile';
  }
}
