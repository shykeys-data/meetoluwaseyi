import type { Logger } from './log.ts';

/** At most one alert in this time, so a bad hour is one message and not hundreds. */
export const QUIET_MS = 30 * 60_000;

/**
 * Wraps the logger so that errors also reach a person. The first error sends an alert at once; later ones are
 * counted and mentioned in the next alert. The text has the event name, path and request id only: never what a
 * visitor typed. A failed alert is logged as a warning, so alerts can't set each other off.
 */
export function withErrorAlerts(
  log: Logger,
  send: (text: string) => Promise<void>,
  site: string,
  now: () => number = Date.now,
): Logger {
  let last = -Infinity;
  let held = 0;
  return {
    ...log,
    error(msg, data) {
      log.error(msg, data);
      if (now() - last < QUIET_MS) {
        held++;
        return;
      }
      last = now();
      const d = (data ?? {}) as { path?: string; id?: string; name?: string };
      const lines = [
        `Problem on ${site}`,
        '',
        msg,
        ...(d.name ? [`What: ${d.name}`] : []),
        ...(d.path ? [`Page: ${String(d.path).slice(0, 200)}`] : []),
        ...(d.id ? [`Log id: ${String(d.id).slice(0, 64)}`] : []),
        ...(held ? ['', `${held} more since the last alert.`] : []),
        '',
        'Next alert in 30 minutes at the earliest. Details are in the app log.',
      ];
      held = 0;
      void send(lines.join('\n')).catch((err) => log.warn('error alert not sent', { err }));
    },
  };
}
