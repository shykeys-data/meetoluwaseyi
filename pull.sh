#!/bin/bash
# Pull-based deploy for the shared host (no SSH needed, no server secrets in GitHub).
# Run by a cron job every 5 minutes:
#   APP_DIR=$HOME/apps/staging VENV=$HOME/nodevenv/apps/staging/20/bin/activate \
#   HEALTH_URL=https://staging.meetoluwaseyi.com/readyz bash $HOME/deploy/pull.sh staging >> $HOME/deploy/staging.log 2>&1
#
# It downloads the latest built release from the public deploy/<env> branch, and only when the
# version changed: installs runtime packages, restarts the app (which applies database migrations
# itself on start), checks health, and rolls back to the last healthy release if anything fails.
# /readyz only answers 200 when the database works and the home page renders.
#
# The server's cron job fetches the newest copy of this file into $HOME/deploy before each run.
set -euo pipefail

ENVNAME="${1:?usage: pull.sh staging|production}"
REPO="shykeys-data/meetoluwaseyi"
# APP_DIR, VENV (the Node.js app's activate script) and HEALTH_URL come from the cron command,
# or from $HOME/deploy/<env>.conf if it exists. No secrets are needed here.
CONF="$HOME/deploy/$ENVNAME.conf"
# shellcheck source=/dev/null
[ -f "$CONF" ] && source "$CONF"
: "${APP_DIR:?}" "${VENV:?}" "${HEALTH_URL:?}"

LOCK="$HOME/deploy/.$ENVNAME.lock"
exec 9>"$LOCK"
flock -n 9 || exit 0

WORK="$HOME/deploy/work-$ENVNAME"
mkdir -p "$WORK"
cd "$WORK"

CUR="$(cat "$APP_DIR/VERSION" 2>/dev/null || echo none)"
# Ask for the version first: a few bytes, instead of downloading 10 MB every 5 minutes, which kept hitting the
# hosting account's disk limit. If GitHub doesn't answer, carry on and let the full download decide.
LATEST="$(curl -fsSL --max-time 20 "https://raw.githubusercontent.com/$REPO/deploy/$ENVNAME/VERSION" || true)"
if [ -n "$LATEST" ]; then
  if [ "$LATEST" = "$CUR" ]; then exit 0; fi
  if [ "$LATEST" = "$(cat "$WORK/failed" 2>/dev/null)" ]; then exit 0; fi
fi

curl -fsSL --max-time 60 -o release.tgz "https://codeload.github.com/$REPO/tar.gz/refs/heads/deploy/$ENVNAME"
rm -rf incoming && mkdir incoming && tar -xzf release.tgz -C incoming --strip-components=1
NEW="$(cat incoming/VERSION)"
[ "$NEW" = "$CUR" ] && exit 0
# A release that already failed and was rolled back is skipped until a newer one arrives.
[ "$NEW" = "$(cat "$WORK/failed" 2>/dev/null)" ] && exit 0

say() { echo "$(date -u +%FT%TZ) $*"; }

# The host's activate script reads variables that may be unset, so relax strict mode while loading it.
set +u
# shellcheck source=/dev/null
source "$VENV"
set -u

# The host links node_modules into the app's virtual environment, so install in place (no npm ci).
install_packages() { (cd "$APP_DIR" && npm install --omit=dev --no-audit --no-fund); }
restart() { mkdir -p "$APP_DIR/tmp" && touch "$APP_DIR/tmp/restart.txt"; }
healthy() {
  for _ in $(seq 1 20); do
    sleep 3
    if curl -fsS --max-time 5 "$HEALTH_URL" >/dev/null; then return 0; fi
  done
  return 1
}
# Puts a built dist folder in place in one step. Files that visitors' open pages still ask for (names contain
# a hash) are carried over from the release being replaced for 30 days, so those pages keep working.
put_dist() {
  rm -rf "$APP_DIR/dist.new" "$APP_DIR/dist.old"
  cp -a "$1" "$APP_DIR/dist.new"
  if [ -d "$APP_DIR/dist/client/assets" ] && [ -d "$APP_DIR/dist.new/client/assets" ]; then
    find "$APP_DIR/dist/client/assets" -maxdepth 1 -type f -mtime -30 \
      -exec cp -np -t "$APP_DIR/dist.new/client/assets" {} + 2>/dev/null || true
  fi
  if [ -d "$APP_DIR/dist" ]; then mv "$APP_DIR/dist" "$APP_DIR/dist.old"; fi
  mv "$APP_DIR/dist.new" "$APP_DIR/dist"
  rm -rf "$APP_DIR/dist.old"
}
roll_back() {
  if [ ! -d previous/dist ]; then
    say "no healthy release to roll back to"
    return 0
  fi
  say "rolling back to $(cat previous/VERSION 2>/dev/null || echo 'the last healthy release')"
  put_dist previous/dist
  for f in app.cjs package.json package-lock.json VERSION; do
    if [ -e "previous/$f" ]; then cp -a "previous/$f" "$APP_DIR/"; fi
  done
  install_packages || say "npm install failed during the rollback"
  restart
  rm -f unfinished
}

say "deploying $ENVNAME $CUR -> $NEW"

# "previous" is always the last release that passed its health check. The "unfinished" marker means an earlier
# deploy stopped half way: the app folder then holds a mix of releases, and must not replace that copy.
if [ ! -e unfinished ]; then
  rm -rf previous.new && mkdir previous.new
  for f in dist app.cjs package.json package-lock.json VERSION; do
    if [ -e "$APP_DIR/$f" ]; then cp -a "$APP_DIR/$f" previous.new/; fi
  done
  rm -rf previous && mv previous.new previous
fi
echo "$NEW" > unfinished

# Swap in the new files (node_modules is managed by the host's Node.js app and left alone).
# VERSION is written only after the health check passes, so a failed or interrupted deploy is retried.
put_dist incoming/dist
cp -a incoming/app.cjs incoming/package.json incoming/package-lock.json "$APP_DIR/"

if ! install_packages; then
  # Usually the network, not the release: go back to the healthy one and try again on the next run.
  say "npm install failed on $NEW"
  roll_back
  exit 1
fi
restart
if healthy; then
  echo "$NEW" > "$APP_DIR/VERSION"
  rm -f unfinished
  say "$ENVNAME is healthy on $NEW"
  exit 0
fi

say "health check failed on $NEW"
if [ -d previous/dist ]; then
  roll_back
  echo "$NEW" > failed
fi
exit 1
