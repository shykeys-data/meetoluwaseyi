import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import type { Ctx } from './context.ts';
import { fetchWithTimeout } from './context.ts';
import { ContactInputSchema, INTENTS, type ContactInput } from '../../shared/schemas.ts';
import { badRequest, HttpError, notFound, parse, tooMany } from '../lib/http.ts';
import { hashIp } from '../lib/crypto.ts';
import { notifyNewMessage } from './notify.ts';

export interface MessageRow {
  id: number;
  name: string;
  email: string;
  intent: (typeof INTENTS)[number];
  body: string;
  source: 'form' | 'chat';
  status: 'new' | 'replied' | 'archived';
  notifyEmail: string;
  notifyWhatsapp: string;
  notifyTelegram: string;
  notifyError: string | null;
  createdAt: string;
}

const LIMITS = { perDay: 20 } as const;

/**
 * Cloudflare Turnstile check. Until TURNSTILE_SECRET is set it is skipped (the honeypot and rate limits
 * still apply) and the server logs a warning at start-up, so the form never silently breaks.
 */
export async function verifyTurnstile(ctx: Ctx, token: string | undefined, ip: string): Promise<boolean> {
  const secret = ctx.config.TURNSTILE_SECRET;
  if (!secret) return true;
  if (!token) return false;
  try {
    const res = await fetchWithTimeout(
      ctx,
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      { method: 'POST', body: new URLSearchParams({ secret, response: token, remoteip: ip }) },
      8000,
    );
    if (res.status >= 500) throw new Error(`Turnstile ${res.status}`);
    const body = (await res.json()) as { success?: boolean };
    return body.success === true;
  } catch (err) {
    // Cloudflare's checker is down, not the visitor's fault. Let the message in: the hidden field and the
    // rate limits still stop most spam, and a lost client costs more than a spam message.
    ctx.log.warn('turnstile not answering, message accepted without it', { err });
    return true;
  }
}

export type ContactResult = { id: number } | { ignored: true };

/**
 * validate → honeypot → Turnstile → daily limit → save → reply.
 * Alerts (email + WhatsApp) run after the reply, so the visitor never waits on them,
 * and every alert result is written back to the message so nothing fails silently.
 */
export async function submitContact(ctx: Ctx, raw: unknown, ip: string): Promise<ContactResult> {
  // Honeypot first: bots get a normal-looking success and nothing is stored or sent.
  if (
    raw &&
    typeof raw === 'object' &&
    'website' in raw &&
    String((raw as { website: unknown }).website ?? '') !== ''
  ) {
    ctx.log.info('contact honeypot tripped');
    return { ignored: true };
  }
  const input: ContactInput = parse(ContactInputSchema, raw);
  if (!(await verifyTurnstile(ctx, input.turnstileToken, ip))) {
    throw new HttpError(400, 'captcha_failed', 'We couldn’t confirm you’re human. Please try again.');
  }
  const ipHash = hashIp(ip, ctx.config.IP_HASH_SALT);
  const [count] = await ctx.db.execute<RowDataPacket[]>(
    'SELECT COUNT(*) AS n FROM messages WHERE ip_hash = ? AND created_at > (UTC_TIMESTAMP() - INTERVAL 1 DAY)',
    [ipHash],
  );
  if (Number(count[0]?.n ?? 0) >= LIMITS.perDay) throw tooMany();

  const [res] = await ctx.db.execute<ResultSetHeader>(
    `INSERT INTO messages (name, email, intent, body, source, ip_hash, notify_email, notify_whatsapp, notify_telegram)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      input.name,
      input.email,
      input.intent,
      input.message,
      input.source,
      ipHash,
      ctx.config.RESEND_API_KEY ? 'pending' : 'off',
      ctx.config.WHATSAPP_TOKEN ? 'pending' : 'off',
      ctx.config.TELEGRAM_BOT_TOKEN && ctx.config.TELEGRAM_CHAT_ID ? 'pending' : 'off',
    ],
  );
  const id = res.insertId;
  ctx.log.info('contact message saved', { id, intent: input.intent, source: input.source });

  // Fire and forget; failures are recorded on the message by notifyNewMessage itself.
  void notifyNewMessage(ctx, { id, ...input }).catch((err) => ctx.log.error('notify crashed', { id, err }));
  return { id };
}

function toRow(r: RowDataPacket): MessageRow {
  return {
    id: Number(r.id),
    name: String(r.name),
    email: String(r.email),
    intent: r.intent,
    body: String(r.body),
    source: r.source,
    status: r.status,
    notifyEmail: String(r.notify_email),
    notifyWhatsapp: String(r.notify_whatsapp),
    notifyTelegram: String(r.notify_telegram ?? 'off'),
    notifyError: r.notify_error ? String(r.notify_error) : null,
    createdAt: new Date(r.created_at as string).toISOString(),
  };
}

const MESSAGE_COLS =
  'id, name, email, intent, body, source, status, notify_email, notify_whatsapp, notify_telegram, notify_error, created_at';

export interface MessagePage {
  rows: MessageRow[];
  /** Pass as `before` to get the next (older) page; null when there are no more. */
  next: number | null;
}

/**
 * Newest first, one page at a time (keyset pagination on id, which grows with created_at).
 * Uses the primary key, or messages_by_status (status, id) when filtering by status.
 */
export async function listMessages(
  ctx: Ctx,
  opts: { status?: string; intent?: string; limit?: number; before?: number } = {},
): Promise<MessagePage> {
  const where: string[] = [];
  const params: (string | number)[] = [];
  if (opts.status && ['new', 'replied', 'archived'].includes(opts.status)) {
    where.push('status = ?');
    params.push(opts.status);
  }
  if (opts.intent && (INTENTS as readonly string[]).includes(opts.intent)) {
    where.push('intent = ?');
    params.push(opts.intent);
  }
  if (opts.before && Number.isInteger(opts.before) && opts.before > 0) {
    where.push('id < ?');
    params.push(opts.before);
  }
  // A whole number between 1 and 1000, so it is safe to place in the SQL (mysql2 can't bind LIMIT in execute).
  const limit = Math.min(Math.max(Math.trunc(opts.limit ?? 50), 1), 1000);
  const [rows] = await ctx.db.execute<RowDataPacket[]>(
    `SELECT ${MESSAGE_COLS} FROM messages ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY id DESC LIMIT ${limit + 1}`,
    params,
  );
  const more = rows.length > limit;
  const page = (more ? rows.slice(0, limit) : rows).map(toRow);
  return { rows: page, next: more ? page[page.length - 1]!.id : null };
}

export async function setMessageStatus(ctx: Ctx, id: number, status: string): Promise<void> {
  if (!['new', 'replied', 'archived'].includes(status))
    throw badRequest('Unknown status.', { status: 'Unknown status.' });
  const [res] = await ctx.db.execute<ResultSetHeader>('UPDATE messages SET status = ? WHERE id = ?', [
    status,
    id,
  ]);
  if (res.affectedRows === 0) throw notFound('That message doesn’t exist.');
}

export async function countNewMessages(ctx: Ctx): Promise<number> {
  const [rows] = await ctx.db.execute<RowDataPacket[]>(
    "SELECT COUNT(*) AS n FROM messages WHERE status = 'new'",
  );
  return Number(rows[0]?.n ?? 0);
}

/** CSV export; cells that start with = + - @ are prefixed so spreadsheets don't run them as formulas. */
export function toCsv(rows: MessageRow[]): string {
  const cell = (v: string) => {
    const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
    return `"${safe.replace(/"/g, '""')}"`;
  };
  const head = ['id', 'date', 'name', 'email', 'intent', 'status', 'message'];
  const lines = rows.map((r) =>
    [String(r.id), r.createdAt, r.name, r.email, r.intent, r.status, r.body].map(cell).join(','),
  );
  return [head.join(','), ...lines].join('\r\n') + '\r\n';
}

/** Retention: messages are deleted automatically after 24 months (privacy page promise). */
export async function purgeOldMessages(ctx: Ctx): Promise<number> {
  const [res] = await ctx.db.execute<ResultSetHeader>(
    'DELETE FROM messages WHERE created_at < (UTC_TIMESTAMP() - INTERVAL 24 MONTH)',
  );
  return res.affectedRows;
}

/**
 * Sends alerts that never went out because the site restarted at the wrong moment. A message is picked up once:
 * the UPDATE claims it, so two copies of the app can't both send it. Five minutes is longer than a normal alert
 * can take with its retries, so one still being sent is left alone.
 */
export async function resendPendingAlerts(ctx: Ctx): Promise<number> {
  const waiting = `(notify_email = 'pending' OR notify_whatsapp = 'pending' OR notify_telegram = 'pending')
     AND notify_error IS NULL
     AND created_at BETWEEN NOW() - INTERVAL 7 DAY AND NOW() - INTERVAL 5 MINUTE`;
  const [rows] = await ctx.db.execute<RowDataPacket[]>(
    `SELECT id, name, email, intent, body, source FROM messages WHERE ${waiting} ORDER BY id LIMIT 20`,
  );
  let sent = 0;
  for (const r of rows) {
    const id = Number(r.id);
    const [claim] = await ctx.db.execute<ResultSetHeader>(
      `UPDATE messages SET notify_error = 'resending after a restart' WHERE id = ? AND ${waiting}`,
      [id],
    );
    if (claim.affectedRows !== 1) continue;
    await notifyNewMessage(ctx, {
      id,
      name: String(r.name),
      email: String(r.email),
      intent: r.intent as ContactInput['intent'],
      message: String(r.body),
      source: r.source as ContactInput['source'],
    });
    sent++;
  }
  if (sent) ctx.log.info('alerts resent after a restart', { count: sent });
  return sent;
}
