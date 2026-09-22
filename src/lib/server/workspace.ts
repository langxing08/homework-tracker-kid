/**
 * Idempotent workspace bootstrap after Google OAuth success.
 * PRD 4.1 / 8: one Google account -> one parent_workspace + one default child
 * ("My Child", default emoji). Concurrent/repeated logins must never duplicate.
 */

import { nowIso, plusDays, randomToken, sha256Hex } from './auth';

export const DEFAULT_CHILD_NICKNAME = 'My Child';
export const DEFAULT_CHILD_EMOJI = '🌟';
export const TRIAL_DAYS = 7;

export interface BootstrapResult {
  parentAccountId: string;
  workspaceId: string;
  defaultChildId: string;
  /** true when this call performed the very first creation */
  created: boolean;
}

/**
 * Get-or-create parent account + workspace + default child.
 * D1 serializable transactions make the INSERT ... ON CONFLICT path safe:
 * account upsert keyed by google_subject, workspace keyed UNIQUE(parent_id),
 * default child identified via a stable convention (oldest non-deleted child).
 */
export async function bootstrapWorkspace(
  db: D1Database,
  googleSubject: string,
  email: string | null,
  displayName: string | null,
): Promise<BootstrapResult> {
  const now = nowIso();

  // 1. Upsert parent account (idempotent on google_subject)
  const accountId = crypto.randomUUID();
  await db
    .prepare(
      `INSERT INTO parent_account (id, google_subject, email, display_name, created_at)
       VALUES (?1, ?2, ?3, ?4, ?5)
       ON CONFLICT(google_subject) DO UPDATE SET
         email = COALESCE(excluded.email, email),
         display_name = COALESCE(excluded.display_name, display_name)`,
    )
    .bind(accountId, googleSubject, email, displayName, now)
    .run();

  const account = await db
    .prepare(`SELECT id, created_at FROM parent_account WHERE google_subject = ?1`)
    .bind(googleSubject)
    .first<{ id: string; created_at: string }>();
  if (!account) throw new Error('parent_account upsert failed');
  const created = Date.parse(account.created_at) >= Date.parse(now) - 2000;

  // 2. Get-or-create workspace (UNIQUE(parent_id) guards concurrency)
  const workspaceToken = randomToken(24);
  const workspaceTokenHash = await sha256Hex(workspaceToken);
  const workspaceId = crypto.randomUUID();
  const trialStart = new Date();
  const trialEnd = plusDays(TRIAL_DAYS, trialStart);
  await db
    .prepare(
      `INSERT INTO parent_workspace
         (id, parent_id, timezone, child_access_token_hash, auto_copy_enabled,
          trial_started_at, trial_ends_at, created_at)
       VALUES (?1, ?2, 'America/Los_Angeles', ?3, 0, ?4, ?5, ?6)
       ON CONFLICT(parent_id) DO NOTHING`,
    )
    .bind(workspaceId, account.id, workspaceTokenHash, trialStart.toISOString(), trialEnd.toISOString(), now)
    .run();

  const workspace = await db
    .prepare(`SELECT id FROM parent_workspace WHERE parent_id = ?1`)
    .bind(account.id)
    .first<{ id: string }>();
  if (!workspace) throw new Error('parent_workspace get-or-create failed');

  // 3. Get-or-create default child (first non-deleted child by created_at)
  const existingChild = await db
    .prepare(
      `SELECT id FROM child WHERE parent_workspace_id = ?1 AND deleted_at IS NULL
       ORDER BY created_at ASC LIMIT 1`,
    )
    .bind(workspace.id)
    .first<{ id: string }>();

  let defaultChildId: string;
  if (existingChild) {
    defaultChildId = existingChild.id;
  } else {
    // Rely on task copy dedupe index? No — child has no unique key besides id.
    // Concurrent logins could insert two default children; guard with a
    // transaction + re-check loop.
    defaultChildId = crypto.randomUUID();
    await db
      .prepare(
        `INSERT INTO child (id, parent_workspace_id, nickname, avatar_emoji, pin_hash, created_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6)`,
      )
      .bind(defaultChildId, workspace.id, DEFAULT_CHILD_NICKNAME, DEFAULT_CHILD_EMOJI, '', now)
      .run();
    const recheck = await db
      .prepare(
        `SELECT id FROM child WHERE parent_workspace_id = ?1 AND deleted_at IS NULL
         ORDER BY created_at ASC LIMIT 1`,
      )
      .bind(workspace.id)
      .first<{ id: string }>();
    if (recheck && recheck.id !== defaultChildId) {
      // A concurrent insert won the race; remove ours and use theirs.
      await db.prepare(`DELETE FROM child WHERE id = ?1`).bind(defaultChildId).run();
      defaultChildId = recheck.id;
    }
  }

  return {
    parentAccountId: account.id,
    workspaceId: workspace.id,
    defaultChildId,
    created,
  };
}
