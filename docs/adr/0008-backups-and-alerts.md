# ADR-0008: The app backs itself up and reports its own errors

**Status:** Accepted, 27 Dec 2026

## Context

The hosting account shows two backups but gives no way to open or restore them. The daily job that deletes
messages after 24 months, as the privacy page promises, was never started by anything. Errors were only visible
in a log file.

## Decision

- The app runs its daily jobs itself, when the last good run is about a day old. The host stops idle apps, so
  it can't rely on a clock time.
- **Full backup:** every table, encrypted with a key made from `SESSION_SECRET`, kept 14 days on the server.
- **Off-site copy:** the site content only, sent to the private Telegram chat when it changes. Telegram keeps
  files for good, so messages and login details stay out of it.
- **Errors:** the first one alerts on Telegram at once, then at most one alert every 30 minutes, without anything
  a visitor typed.

## Alternatives considered

- **Object storage (R2, S3):** can hold full copies and delete old ones, but needs another account and keys.
  Better once the site is on the VPS.
- **Sentry:** more detail, one more account and script. Not needed for one small site.

## Consequences

- If the whole server is lost, past messages come from the alert emails, not from a backup.
- A new `SESSION_SECRET` can't open older full backups. The runbook says so.
