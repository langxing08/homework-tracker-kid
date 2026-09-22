/**
 * Children service: CRUD scoped to the caller's workspace, plan limits,
 * per-child encrypted PIN management (owner decision: AES-GCM w/ SESSION_SECRET).
 */

import { randomPin } from './crypto';
import { CHILD_LIMITS, type Plan } from './workspace-context';

export interface ChildRow {
  id: string;
  parent_workspace_id: string;
  nickname: string;
  avatar_emoji: string;
  pin_encrypted: string | null;
  pin_failed_attempts: number;
  pin_locked_until: string | null;
  created_at: string;
  deleted_at: string | null;
}

export interface ChildDto {
  id: string;
  nickname: string;
  avatar: string;
  pin: string; // decrypted for parent display
  createdAt: string;
}

export async function listChildren(db: D1Database, workspaceId: string, secret: string): Promise<ChildDto[]> {
  const { decryptString } = await import('./crypto');
  const { results } = await db
    .prepare(
      `SELECT id, nickname, avatar_emoji, pin_encrypted, created_at FROM child
       WHERE parent_workspace_id = ?1 AND deleted_at IS NULL ORDER BY created_at ASC`,
    )
    .bind(workspaceId)
    .all<ChildRow>();
  const out: ChildDto[] = [];
  for (const row of results ?? []) {
    const pin = row.pin_encrypted ? await decryptString(row.pin_encrypted, secret) : null;
    out.push({
      id: row.id,
      nickname: row.nickname,
      avatar: row.avatar_emoji,
      pin: pin ?? '',
      createdAt: row.created_at,
    });
  }
  return out;
}

export async function countChildren(db: D1Database, workspaceId: string): Promise<number> {
  const row = await db
    .prepare(`SELECT COUNT(*) AS n FROM child WHERE parent_workspace_id = ?1 AND deleted_at IS NULL`)
    .bind(workspaceId)
    .first<{ n: number }>();
  return row?.n ?? 0;
}

export interface ChildInput {
  nickname: string;
  avatar: string;
}

export type ChildOpError = 'invalid_input' | 'limit_reached' | 'not_found' | 'last_child';

export async function createChild(
  db: D1Database,
  workspaceId: string,
  plan: Plan,
  input: ChildInput,
  secret: string,
): Promise<{ ok: true; child: ChildDto } | { ok: false; error: ChildOpError }> {
  const nickname = input.nickname.trim().slice(0, 30);
  const avatar = input.avatar;
  if (!nickname) return { ok: false, error: 'invalid_input' };
  if ((await countChildren(db, workspaceId)) >= CHILD_LIMITS[plan]) {
    return { ok: false, error: 'limit_reached' };
  }
  const { encryptString } = await import('./crypto');
  const id = crypto.randomUUID();
  const pin = randomPin();
  const pinEncrypted = await encryptString(pin, secret);
  await db
    .prepare(
      `INSERT INTO child (id, parent_workspace_id, nickname, avatar_emoji, pin_encrypted, created_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6)`,
    )
    .bind(id, workspaceId, nickname, avatar, pinEncrypted, new Date().toISOString())
    .run();
  return { ok: true, child: { id, nickname, avatar, pin, createdAt: new Date().toISOString() } };
}

export async function updateChild(
  db: D1Database,
  workspaceId: string,
  childId: string,
  patch: Partial<ChildInput>,
): Promise<{ ok: true } | { ok: false; error: ChildOpError }> {
  const nickname = patch.nickname?.trim().slice(0, 30);
  if (patch.nickname !== undefined && !nickname) return { ok: false, error: 'invalid_input' };
  const sets: string[] = [];
  const values: unknown[] = [];
  if (nickname) { sets.push('nickname = ?'); values.push(nickname); }
  if (patch.avatar) { sets.push('avatar_emoji = ?'); values.push(patch.avatar); }
  if (sets.length === 0) return { ok: false, error: 'invalid_input' };
  values.push(childId, workspaceId);
  const res = await db
    .prepare(`UPDATE child SET ${sets.join(', ')} WHERE id = ? AND parent_workspace_id = ? AND deleted_at IS NULL`)
    .bind(...values)
    .run();
  return res.meta.changes > 0 ? { ok: true } : { ok: false, error: 'not_found' };
}

/** Hard delete child + tasks + ledger + stars + sessions (PRD 11.4). */
export async function deleteChild(
  db: D1Database,
  workspaceId: string,
  childId: string,
): Promise<{ ok: true } | { ok: false; error: ChildOpError }> {
  if ((await countChildren(db, workspaceId)) <= 1) return { ok: false, error: 'last_child' };
  const existing = await db
    .prepare(`SELECT id FROM child WHERE id = ?1 AND parent_workspace_id = ?2 AND deleted_at IS NULL`)
    .bind(childId, workspaceId)
    .first();
  if (!existing) return { ok: false, error: 'not_found' };
  await db.batch([
    db.prepare(`DELETE FROM point_ledger WHERE child_id = ?1`).bind(childId),
    db.prepare(`DELETE FROM star_record WHERE child_id = ?1`).bind(childId),
    db.prepare(`DELETE FROM reminder WHERE child_id = ?1`).bind(childId),
    db.prepare(`DELETE FROM child_session WHERE selected_child_id = ?1`).bind(childId),
    db.prepare(`DELETE FROM task WHERE child_id = ?1`).bind(childId),
    db.prepare(`DELETE FROM child WHERE id = ?1`).bind(childId),
  ]);
  return { ok: true };
}

/** Regenerate the PIN for one child; invalidates the old PIN immediately. */
export async function regeneratePin(
  db: D1Database,
  workspaceId: string,
  childId: string,
  secret: string,
): Promise<{ ok: true; pin: string } | { ok: false; error: ChildOpError }> {
  const existing = await db
    .prepare(`SELECT id FROM child WHERE id = ?1 AND parent_workspace_id = ?2 AND deleted_at IS NULL`)
    .bind(childId, workspaceId)
    .first();
  if (!existing) return { ok: false, error: 'not_found' };
  const { encryptString } = await import('./crypto');
  const pin = randomPin();
  const pinEncrypted = await encryptString(pin, secret);
  await db
    .prepare(`UPDATE child SET pin_encrypted = ?1, pin_failed_attempts = 0, pin_locked_until = NULL WHERE id = ?2`)
    .bind(pinEncrypted, childId)
    .run();
  return { ok: true, pin };
}
