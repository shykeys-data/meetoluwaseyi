import { execFileSync, spawnSync } from 'node:child_process';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

/** Runs the real deploy/pull.sh against a fake GitHub, a fake npm and a health check we control. */
describe('deploy/pull.sh', () => {
  let home = '';
  let app = '';
  const read = (p: string) => readFileSync(p, 'utf8').trim();
  const put = (p: string, text: string) => {
    mkdirSync(resolve(p, '..'), { recursive: true });
    writeFileSync(p, text);
  };

  /** A release is a dist folder with one hashed script, the package files and a VERSION. */
  function files(dir: string, v: string) {
    put(join(dir, 'dist/server/index.js'), v);
    put(join(dir, `dist/client/assets/app-${v}.js`), v);
    for (const f of ['app.cjs', 'package.json', 'package-lock.json']) put(join(dir, f), v);
    put(join(dir, 'VERSION'), v);
  }

  function deploy(v: string, env: Record<string, string> = {}): number | null {
    const src = join(home, 'src');
    rmSync(src, { recursive: true, force: true });
    files(join(src, 'release'), v);
    execFileSync('tar', ['-czf', join(home, 'release.tgz'), '-C', src, 'release']);
    return spawnSync('bash', [resolve('deploy/pull.sh'), 'production'], {
      env: {
        PATH: `${join(home, 'bin')}:${process.env.PATH ?? ''}`,
        HOME: home,
        APP_DIR: app,
        VENV: join(home, 'activate'),
        HEALTH_URL: 'http://health.test/readyz',
        ...env,
      },
    }).status;
  }
  const running = () => read(join(app, 'dist/server/index.js'));

  beforeEach(() => {
    home = mkdtempSync(join(tmpdir(), 'deploy-'));
    app = join(home, 'app');
    files(app, 'v1');
    mkdirSync(join(home, 'deploy'));
    put(join(home, 'activate'), ':');
    put(
      join(home, 'bin/curl'),
      `#!/bin/bash\nfor a in "$@"; do [ "$p" = -o ] && out="$a"; p="$a"; done\n` +
        `case "$p" in *raw.githubusercontent*) [ -z "$RAW_DOWN" ] && cat "$HOME/src/release/VERSION"; exit;; esac\n` +
        `if [ -n "$out" ]; then echo x >> "$HOME/downloads"; cp "$HOME/release.tgz" "$out"; else ! grep -q bad "$APP_DIR/dist/server/index.js"; fi\n`,
    );
    put(join(home, 'bin/npm'), '#!/bin/bash\n[ -z "$NPM_FAILS" ]\n');
    put(join(home, 'bin/sleep'), '#!/bin/bash\n');
    for (const f of readdirSync(join(home, 'bin'))) chmodSync(join(home, 'bin', f), 0o755);
  });
  afterEach(() => rmSync(home, { recursive: true, force: true }));

  it('installs a healthy release and keeps the old scripts for pages already open', () => {
    expect(deploy('v2')).toBe(0);
    expect(running()).toBe('v2');
    expect(read(join(app, 'VERSION'))).toBe('v2');
    expect(readdirSync(join(app, 'dist/client/assets')).sort()).toEqual(['app-v1.js', 'app-v2.js']);
    expect(existsSync(join(app, 'tmp/restart.txt'))).toBe(true);
  });

  it('downloads a release only when the version changed', () => {
    expect(deploy('v1')).toBe(0);
    expect(existsSync(join(home, 'downloads'))).toBe(false);
    expect(deploy('v2', { RAW_DOWN: '1' })).toBe(0);
    expect(running()).toBe('v2');
    expect(read(join(home, 'downloads'))).toBe('x');
  });

  it('rolls back an unhealthy release and does not try it again', () => {
    expect(deploy('bad')).toBe(1);
    expect(running()).toBe('v1');
    expect(read(join(app, 'VERSION'))).toBe('v1');
    expect(deploy('bad')).toBe(0);
    expect(running()).toBe('v1');
  });

  it('goes back to the healthy release when npm fails, then tries again on the next run', () => {
    expect(deploy('v2', { NPM_FAILS: '1' })).toBe(1);
    expect(running()).toBe('v1');
    expect(deploy('v2')).toBe(0);
    expect(running()).toBe('v2');
  });

  it('never lets a half-finished deploy replace the healthy copy', () => {
    // npm fails on a bad release, then the same release fails its health check on the retry.
    expect(deploy('bad', { NPM_FAILS: '1' })).toBe(1);
    expect(deploy('bad')).toBe(1);
    expect(running()).toBe('v1');
    // The server is cut off after the new files went in: the app folder holds the bad release.
    put(join(app, 'dist/server/index.js'), 'bad3');
    put(join(home, 'deploy/work-production/unfinished'), 'bad3');
    expect(deploy('bad3')).toBe(1);
    expect(running()).toBe('v1');
  });
});
