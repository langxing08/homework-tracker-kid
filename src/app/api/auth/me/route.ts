import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { getParentAccount } from '@/lib/server/auth';


/**
 * GET /api/auth/me — current parent session (null when logged out).
 * Used by the frontend to gate /app pages once data layers move to the API.
 */
export async function GET(req: NextRequest) {
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });

  const account = await getParentAccount(db, req.headers.get('cookie'));
  if (!account) return NextResponse.json({ authenticated: false, account: null });

  const workspace = await db
    .prepare(
      `SELECT id, timezone, trial_started_at, trial_ends_at, deleted_at
       FROM parent_workspace WHERE parent_id = ?1`,
    )
    .bind(account.id)
    .first();
  if (!workspace || workspace.deleted_at) {
    return NextResponse.json({ authenticated: false, account: null });
  }

  return NextResponse.json({
    authenticated: true,
    account: {
      email: account.email,
      displayName: account.display_name,
    },
    workspace: {
      id: workspace.id,
      timezone: workspace.timezone,
      trialStartedAt: workspace.trial_started_at,
      trialEndsAt: workspace.trial_ends_at,
    },
  });
}
