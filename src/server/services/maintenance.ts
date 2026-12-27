import type { RowDataPacket } from 'mysql2';
import type { Ctx } from './context.ts';
import { getSetting, setSetting } from './content.ts';
import { purgeOldMessages } from './messages.ts';
import { dump, fingerprint, saveFullBackup, sendContentBackup } from './backup.ts';

const DAY = 86_400_000;

export interface MaintenanceState {
  at: string;
  purged: number;
  backup: boolean;
  offsite: 'sent' | 'unchanged' | 'off';
}

/**
 * The once-a-day jobs: delete messages older than 24 months (the privacy page promises this) and back up.
 * It runs inside the app, because nothing else on the host starts it. The app may be stopped when idle, so it
 * checks how long ago the last good run was instead of waiting for a clock time.
 */
export async function runMaintenance(ctx: Ctx, backupDir: string, now = Date.now()): Promise<boolean> {
  const last = await getSetting<MaintenanceState | null>(ctx.db, 'maintenance_last_ok', null);
  if (last && now - Date.parse(last.at) < DAY - 3_600_000) return false;

  // One copy of the app at a time: a named lock that MySQL drops by itself if the app dies half way.
  const conn = await ctx.db.getConnection();
  try {
    const [rows] = await conn.query<RowDataPacket[]>(
      "SELECT GET_LOCK(CONCAT(DATABASE(), ':maintenance'), 0) AS got",
    );
    if (Number(rows[0]?.got) !== 1) return false;
    try {
      const again = await getSetting<MaintenanceState | null>(ctx.db, 'maintenance_last_ok', null);
      if (again && now - Date.parse(again.at) < DAY - 3_600_000) return false;

      const purged = await purgeOldMessages(ctx);
      await saveFullBackup(ctx, backupDir, new Date(now));

      let offsite: MaintenanceState['offsite'] = 'off';
      if (ctx.config.isProd && ctx.config.TELEGRAM_BOT_TOKEN && ctx.config.TELEGRAM_CHAT_ID) {
        const content = await dump(ctx.db, 'content');
        const print = fingerprint(content);
        offsite = 'unchanged';
        const sent = await getSetting<{ print: string } | null>(ctx.db, 'backup_offsite_last', null);
        if (sent?.print !== print) {
          await sendContentBackup(ctx, content);
          await setSetting(ctx.db, 'backup_offsite_last', { print, at: new Date(now).toISOString() });
          offsite = 'sent';
        }
      }
      const state: MaintenanceState = { at: new Date(now).toISOString(), purged, backup: true, offsite };
      await setSetting(ctx.db, 'maintenance_last_ok', state);
      ctx.log.info('daily jobs done', { purged, offsite });
      return true;
    } finally {
      await conn.query("SELECT RELEASE_LOCK(CONCAT(DATABASE(), ':maintenance'))").catch(() => {});
    }
  } catch (err) {
    ctx.log.error('daily jobs failed', { err });
    return false;
  } finally {
    conn.release();
  }
}
