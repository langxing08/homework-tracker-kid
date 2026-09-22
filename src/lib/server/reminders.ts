/**
 * Reminder service (design/11): parent sends, child polls + acks.
 * Cooldown 10 min enforced server-side; reminders expire after 1 hour.
 */

import { childInWorkspace } from './guard';

export const REMINDER_COOLDOWN_MS = 10 * 60 * 1000;
export const REMINDER_TTL_MS = 60 * 60 * 1000;
const TZ = 'America/Los_Angeles';

export type RemindOpError = 'child_not_found' | 'remind_cooldown';

export async function sendReminder(
  db: D1Database,
  workspaceId: string,
  childId: string,
): Promise<{ ok: true; reminderId: string; createdAt: string } | { ok: false; error: RemindOpError; retryAfterSec?: number }> {
  if (!(await childInWorkspace(db, workspaceId, childId))) return { ok: false, error: 'child_not_found' };

  const last = await db
    .prepare(
      `SELECT created_at FROM reminder WHERE child_id = ?1 ORDER BY created_at DESC LIMIT 1`,
    )
    .bind(childId)
    .first<{ created_at: string }>();

  const now = Date.now();
  if (last) {
    const since = now - Date.parse(last.created_at);
    if (since >= 0 && since < REMINDER_COOLDOWN_MS) {
      return { ok: false, error: 'remind_cooldown', retryAfterSec: Math.ceil((REMINDER_COOLDOWN_MS - since) / 1000) };
    }
  }

  const id = crypto.randomUUID();
  const createdAt = new Date(now).toISOString();
  const expiresAt = new Date(now + REMINDER_TTL_MS).toISOString();
  await db
    .prepare(
      `INSERT INTO reminder (id, parent_workspace_id, child_id, message, created_at, expires_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6)`,
    )
    .bind(id, workspaceId, childId, 'Time to do your homework', createdAt, expiresAt)
    .run();
  return { ok: true, reminderId: id, createdAt };
}

export interface ReminderDto {
  id: string;
  message: string;
  createdAt: string;
}

/** Pending (un-acked, un-expired) reminders for the child session, newest first. */
export async function pendingReminders(db: D1Database, childId: string): Promise<ReminderDto[]> {
  const { results } = await db
    .prepare(
      `SELECT id, message, created_at FROM reminder
       WHERE child_id = ?1 AND acked_at IS NULL AND expires_at > ?2
       ORDER BY created_at DESC LIMIT 10`,
    )
    .bind(childId, new Date().toISOString())
    .all<ReminderDto>();
  return results ?? [];
}

export async function ackReminder(db: D1Database, childId: string, reminderId: string): Promise<void> {
  // scoped to child; idempotent (no-op when already acked or not found)
  await db
    .prepare(
      `UPDATE reminder SET acked_at = ?1
       WHERE id = ?2 AND child_id = ?3 AND acked_at IS NULL`,
    )
    .bind(new Date().toISOString(), reminderId, childId)
    .run();
}
