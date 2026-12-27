# Runbook

## Addresses

- Live: https://www.meetoluwaseyi.com (the plain meetoluwaseyi.com redirects there permanently)
- Staging: https://staging.meetoluwaseyi.com (password-protected)
- Admin: /fixoluwaseyi on either

## Where things are

- Code: github.com/shykeys-data/meetoluwaseyi (`dev` = staging, version tags = production)
- Host: genuss.ng control panel → Setup Node.js App (one app per environment)
- Database: MySQL on the same host
- Backups: `backups/` in the app folder (every table, encrypted, 14 days) and the private Telegram chat
  (site content only, sent when it changes)
- Deploy log: `~/logs/deploy-<env>.log` on the host

## First launch of an environment

1. Control panel → MySQL Management: create a database and user (let the panel generate the password).
2. Control panel → Setup Node.js App: the app's environment variables need `DATABASE_URL`,
   `SESSION_SECRET` (48+ random characters), `IP_HASH_SALT` (24+), `ADMIN_EMAIL`, `ADMIN_INITIAL_PASSWORD`
   (14+), and on staging `STAGING_PASSWORD` (12+). Save, then Run NPM Install once.
3. On start the app applies migrations, loads the launch content into an empty database, and creates the
   admin. Sign in at /fixoluwaseyi with the email and initial password: it shows a 2FA key for your
   authenticator app and asks for one code. After that, delete `ADMIN_INITIAL_PASSWORD`.

## Deploy

Every change reaches `dev` through a pull request, squash-merged on GitHub. GitHub signs the merge
commit, so every commit on `dev` shows **Verified**; a ruleset on `dev` rejects unsigned pushes.

1. Push the change to a `work/<topic>` branch and open a pull request into `dev`. CI runs the full
   checks on it; nothing is published.
2. When CI is green, **Squash and merge**.
3. The merge to `dev` → CI → `deploy/staging` → the server pulls within 5 minutes.

Production: once staging looks right, publish a GitHub release with a new tag (`v1.2.0`) targeting
`dev`. CI publishes `deploy/production` and the live server pulls it within 5 minutes.

## Roll back

- Automatic if `/readyz` fails after a deploy, or if installing packages fails. `/readyz` needs the database,
  a valid saved profile and a home page that renders.
- `deploy/pull.sh` runs from `~/deploy` on the server, which fetches the newest copy before each run.
- Manual: re-run the CI "publish" job for an older tag, or tag the last good commit with a new version.

## Restore the database

The app backs itself up once a day; the admin dashboard shows the last good run.

1. Pick a file: `backups/full-YYYY-MM-DD.bak`, or `site-content-….json.gz` from the Telegram chat.
2. Try it on **staging** first: `node dist/jobs/cli.js restore <file>`, then look at the site. A full backup opens
   only with the `SESSION_SECRET` it was made with.
3. Production: the same command with `--force`. It replaces the tables in the file, all or nothing.

These commands need a shell, which the current host doesn't offer; the VPS does. If the server is lost, the
Telegram file brings the content back, `ADMIN_INITIAL_PASSWORD` creates a new admin, and past messages are in
the alert emails. `npm test` runs a restore drill on every change; do one by hand on staging every month.

## Rotate a leaked key

1. Create a new key at the provider (Resend, Meta, Cloudflare, Cloudinary).
2. Update it in the Node.js app's environment variables, then restart the app.
3. Revoke the old key. For SESSION_SECRET: changing it signs everyone out and needs the admin 2FA
   re-enrolled (`node dist/jobs/cli.js create-admin`). Older full backups then need the old value to open.

## Check alerts work

- An error on the site sends one Telegram message at once, then at most one every 30 minutes.
- Stop the staging app → UptimeRobot should alert within 5 minutes.
- Send a test message on staging → email and WhatsApp arrive; a failed alert shows in the admin inbox.

## Useful commands (from the app's virtual environment)

```
node dist/jobs/cli.js check          # config is valid
node dist/jobs/cli.js migrate        # apply database changes (also runs on every start)
node dist/jobs/cli.js create-admin   # create or reset the admin (prints the 2FA secret once)
node dist/jobs/cli.js backup         # save a full backup now
node dist/jobs/cli.js daily          # delete messages older than 24 months, sync GitHub
```
