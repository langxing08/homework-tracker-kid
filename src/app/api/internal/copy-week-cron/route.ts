import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';

/**
 * GET /api/internal/copy-week-cron — Sunday 15:00 PT auto copy.
 * Auth: Bearer CRON_SECRET (called from the scheduled() wrapper via self-reference).
 * Returns 404 for anything without a valid secret (existence hidden).
 */

const TZ = 'America/Los_Angeles';

function ptParts(now: Date): { dow: number; hour: number } {
  const fmt = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short', hour: 'numeric', hour12: false });
  const parts = Object.fromEntries(fmt.formatToParts(now).map((p) => [p.type, p.value]));
  const dowMap: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  return { dow: dowMap[parts.weekday ?? ''] ?? -1, hour: Number(parts.hour) % 24 };
}

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get('authorization') ?? '';
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 });
  }

  const { dow, hour } = ptParts(new Date());
  if (dow !== 0 || hour !== 15) {
    return NextResponse.json({ skipped: true, reason: 'not_sunday_15pt' });
  }

  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });

  const started = Date.now();
  const { workspaceToday, weekStartOfLike } = await import('@/lib/server/copy-shared');
  const { copyWeekForWorkspace } = await import('@/lib/server/copy-week');

  // auto_copy_enabled workspaces with active plan (trial or subscription); free is skipped (D4)
  const { results } = await db
    .prepare(
      `SELECT w.id AS ws, w.trial_ends_at, s.tier AS sub_tier, s.status AS sub_status
       FROM parent_workspace w
       LEFT JOIN subscription s ON s.parent_workspace_id = w.id
         AND s.status IN ('active', 'cancel_at_period_end')
       WHERE w.auto_copy_enabled = 1 AND w.deleted_at IS NULL`,
    )
    .all<{ ws: string; trial_ends_at: string; sub_tier: string | null; sub_status: string | null }>();

  const today = workspaceToday(TZ);
  const weekStart = weekStartOfLike(today);
  let workspaces = 0;
  const totals = { copied: 0, skippedDuplicates: 0, skippedLimit: 0 };
  const errors: string[] = [];

  for (const row of results ?? []) {
    const plan =
      row.sub_status !== null && (row.sub_tier === 'basic' || row.sub_tier === 'plus')
        ? row.sub_tier
        : Date.parse(row.trial_ends_at) > Date.now() ? 'basic' : 'free';
    if (plan === 'free') continue; // read-only workspace: no auto copy (D4)
    workspaces += 1;
    try {
      const r = await copyWeekForWorkspace(db, row.ws, weekStart, plan as 'basic' | 'plus');
      totals.copied += r.copied;
      totals.skippedDuplicates += r.skippedDuplicates;
      totals.skippedLimit += r.skippedLimit;
    } catch (e) {
      errors.push(row.ws);
    }
  }

  return NextResponse.json({ workspaces, ...totals, errors, durationMs: Date.now() - started });
}
