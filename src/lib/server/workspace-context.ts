/**
 * Workspace-scoped context for parent API routes: resolves the authenticated
 * parent account to their workspace and provides plan-level limits.
 * Trial period counts as Basic (max 2 children, 10 tasks/child/day) until
 * the PayPal subscription phase (Phase 5) replaces planOf().
 */

import { getDb } from './db';
import { getParentAccount, type ParentAccountRow } from './auth';

export type Plan = 'free' | 'basic' | 'plus';

export const CHILD_LIMITS: Record<Plan, number> = { free: 1, basic: 2, plus: 5 };
export const DAILY_TASK_LIMITS: Record<Plan, number> = { free: 10, basic: 10, plus: 30 };

export interface WorkspaceContext {
  account: ParentAccountRow;
  workspaceId: string;
  timezone: string;
  autoCopyEnabled: boolean;
  plan: Plan;
  trialEndsAt: string;
}

/**
 * Current plan derivation. Until subscriptions land (Phase 5):
 *  - trial active -> basic
 *  - trial expired, no subscription -> free (read-only enforcement comes later)
 */
export function planOf(trialEndsAt: string, subscriptionTier: string | null, subscriptionActive: boolean): Plan {
  if (subscriptionActive && (subscriptionTier === 'basic' || subscriptionTier === 'plus')) return subscriptionTier;
  return Date.parse(trialEndsAt) > Date.now() ? 'basic' : 'free';
}

export async function getWorkspaceContext(cookieHeader: string | null): Promise<WorkspaceContext | null> {
  const db = await getDb();
  if (!db) return null;
  const account = await getParentAccount(db, cookieHeader);
  if (!account) return null;

  const ws = await db
    .prepare(
      `SELECT w.id, w.timezone, w.auto_copy_enabled, w.trial_ends_at, w.deleted_at,
              s.tier AS sub_tier, s.status AS sub_status
       FROM parent_workspace w
       LEFT JOIN subscription s ON s.parent_workspace_id = w.id
         AND s.status IN ('active', 'cancel_at_period_end')
         AND (s.current_period_end IS NULL OR s.current_period_end > ?2)
       WHERE w.parent_id = ?1`,
    )
    .bind(account.id, new Date().toISOString())
    .first<{ id: string; timezone: string; auto_copy_enabled: number; trial_ends_at: string; deleted_at: string | null; sub_tier: string | null; sub_status: string | null }>();
  if (!ws || ws.deleted_at) return null;

  const plan = planOf(ws.trial_ends_at, ws.sub_tier, ws.sub_status !== null);
  return {
    account,
    workspaceId: ws.id,
    timezone: ws.timezone,
    autoCopyEnabled: ws.auto_copy_enabled === 1,
    plan,
    trialEndsAt: ws.trial_ends_at,
  };
}
