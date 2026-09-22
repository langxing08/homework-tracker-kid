/**
 * Child (kid device) session service: verify per-child PIN against the
 * workspace entry link token, lock after 5 failures for 10 minutes,
 * issue a hashed session token in an HttpOnly cookie.
 */

import { randomToken, sha256Hex, timingSafeEqual } from './auth';
import { decryptString } from './crypto';

const CHILD_SESSION_COOKIE = 'ht_child_session';
export const CHILD_SESSION_TTL_DAYS = 30;
export const PIN_MAX_ATTEMPTS = 5;
export const PIN_LOCK_MINUTES = 10;

interface WorkspaceByTokenRow {
  id: string;
  timezone: string;
  deleted_at: string | null;
  child_access_token_encrypted: string | null;
}

export interface ChildProfile {
  id: string;
  nickname: string;
  avatar: string;
}

export interface ChildSessionInfo {
  sessionId: string;
  workspaceId: string;
  child: ChildProfile;
}

async function getSessionSecret(): Promise<string | null> {
  const { getCloudflareContext } = await import('@opennextjs/cloudflare');
  try {
    const { env } = await getCloudflareContext({ async: true });
    return (env as unknown as { SESSION_SECRET?: string }).SESSION_SECRET ?? null;
  } catch {
    return null;
  }
}

/** Find the workspace by entry-link token (hash lookup). */
async function workspaceByToken(db: D1Database, token: string): Promise<WorkspaceByTokenRow | null> {
  const hash = await sha256Hex(token);
  const row = await db
    .prepare(
      `SELECT id, timezone, deleted_at, child_access_token_encrypted
       FROM parent_workspace WHERE child_access_token_hash = ?1`,
    )
    .bind(hash)
    .first<WorkspaceByTokenRow>();
  if (!row || row.deleted_at) return null;
  return row;
}

export type VerifyPinError = 'invalid_token' | 'no_children' | 'wrong_pin' | 'locked';

export type VerifyPinResult =
  | { ok: true; workspaceId: string; child: ChildProfile }
  | { ok: false; error: VerifyPinError; attemptsLeft?: number; lockedUntil?: string };

/**
 * Verify a 6-digit PIN against every child in the workspace reached by the
 * entry token. Whichever child's PIN matches defines the session identity
 * (handoff deviation #7: PIN = identity, no child switcher on the child side).
 */
export async function verifyPin(
  db: D1Database,
  token: string,
  pin: string,
): Promise<VerifyPinResult> {
  if (!/^\d{6}$/.test(pin)) return { ok: false, error: 'wrong_pin' };
  const secret = await getSessionSecret();
  if (!secret) return { ok: false, error: 'invalid_token' };

  const ws = await workspaceByToken(db, token);
  if (!ws) return { ok: false, error: 'invalid_token' };

  const { results } = await db
    .prepare(
      `SELECT id, nickname, avatar_emoji, pin_encrypted, pin_failed_attempts, pin_locked_until
       FROM child WHERE parent_workspace_id = ?1 AND deleted_at IS NULL ORDER BY created_at ASC`,
    )
    .bind(ws.id)
    .all<{
      id: string; nickname: string; avatar_emoji: string;
      pin_encrypted: string | null; pin_failed_attempts: number; pin_locked_until: string | null;
    }>();
  const children = results ?? [];
  if (children.length === 0) return { ok: false, error: 'no_children' };

  const now = Date.now();
  for (const child of children) {
    if (!child.pin_encrypted) continue;
    // global lock if any child PIN row is locked (per-workspace lockout, PRD 11.2)
    if (child.pin_locked_until && Date.parse(child.pin_locked_until) > now) {
      return { ok: false, error: 'locked' };
    }
    const expected = await decryptString(child.pin_encrypted, secret);
    if (expected && timingSafeEqual(expected, pin)) {
      // success resets failure counters on the whole workspace
      await db
        .prepare(
          `UPDATE child SET pin_failed_attempts = 0, pin_locked_until = NULL
           WHERE parent_workspace_id = ?1`,
        )
        .bind(ws.id)
        .run();
      return { ok: true, workspaceId: ws.id, child: { id: child.id, nickname: child.nickname, avatar: child.avatar_emoji } };
    }
  }

  // wrong pin: bump counter on every child row (shared counter, first row read for state)
  const first = children[0];
  const attempts = (first.pin_failed_attempts ?? 0) + 1;
  const locked = attempts >= PIN_MAX_ATTEMPTS;
  const lockUntil = locked ? new Date(now + PIN_LOCK_MINUTES * 60_000).toISOString() : null;
  await db
    .prepare(
      `UPDATE child SET pin_failed_attempts = ?1, pin_locked_until = ?2
       WHERE parent_workspace_id = ?3`,
    )
    .bind(attempts, lockUntil, ws.id)
    .run();
  if (locked) return { ok: false, error: 'locked', lockedUntil: lockUntil ?? undefined };
  return { ok: false, error: 'wrong_pin', attemptsLeft: PIN_MAX_ATTEMPTS - attempts };
}

export async function createChildSession(
  db: D1Database,
  workspaceId: string,
  childId: string,
): Promise<{ token: string; expiresAt: string }> {
  const token = randomToken(32);
  const tokenHash = await sha256Hex(token);
  const expiresAt = new Date(Date.now() + CHILD_SESSION_TTL_DAYS * 86400_000).toISOString();
  await db
    .prepare(
      `INSERT INTO child_session (id, parent_workspace_id, selected_child_id, session_token_hash, created_at, expires_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6)`,
    )
    .bind(crypto.randomUUID(), workspaceId, childId, tokenHash, new Date().toISOString(), expiresAt)
    .run();
  return { token, expiresAt };
}

export async function getChildSession(db: D1Database, cookieHeader: string | null): Promise<ChildSessionInfo | null> {
  if (!cookieHeader) return null;
  const { parseCookies } = await import('./auth');
  const raw = parseCookies(cookieHeader).get(CHILD_SESSION_COOKIE);
  if (!raw) return null;
  const hash = await sha256Hex(raw);
  const row = await db
    .prepare(
      `SELECT s.id AS session_id, s.expires_at, s.revoked_at, c.id AS child_id, c.nickname, c.avatar_emoji,
              c.deleted_at AS child_deleted, w.id AS workspace_id, w.deleted_at AS ws_deleted
       FROM child_session s
       JOIN child c ON c.id = s.selected_child_id
       JOIN parent_workspace w ON w.id = s.parent_workspace_id
       WHERE s.session_token_hash = ?1`,
    )
    .bind(hash)
    .first<{
      session_id: string; expires_at: string; revoked_at: string | null;
      child_id: string; nickname: string; avatar_emoji: string;
      child_deleted: string | null; workspace_id: string; ws_deleted: string | null;
    }>();
  if (!row) return null;
  if (row.revoked_at || row.child_deleted || row.ws_deleted) return null;
  if (Date.parse(row.expires_at) <= Date.now()) return null;
  return {
    sessionId: row.session_id,
    workspaceId: row.workspace_id,
    child: { id: row.child_id, nickname: row.nickname, avatar: row.avatar_emoji },
  };
}

export async function revokeChildSession(db: D1Database, cookieHeader: string | null): Promise<void> {
  if (!cookieHeader) return;
  const { parseCookies } = await import('./auth');
  const raw = parseCookies(cookieHeader).get(CHILD_SESSION_COOKIE);
  if (!raw) return;
  const hash = await sha256Hex(raw);
  await db.prepare(`UPDATE child_session SET revoked_at = ?1 WHERE session_token_hash = ?2`)
    .bind(new Date().toISOString(), hash)
    .run();
}

export function childSessionCookie(token: string, secure: boolean): string {
  const parts = [`${CHILD_SESSION_COOKIE}=${token}`, 'Path=/', 'HttpOnly', 'SameSite=Lax', `Max-Age=${CHILD_SESSION_TTL_DAYS * 86400}`];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

export function clearChildSessionCookie(secure: boolean): string {
  const parts = [`${CHILD_SESSION_COOKIE}=`, 'Path=/', 'HttpOnly', 'SameSite=Lax', 'Max-Age=0'];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}
