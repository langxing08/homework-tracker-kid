import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { getWorkspaceContext } from '@/lib/server/workspace-context';
import { getPointsLedger } from '@/lib/server/points';

/** GET /api/children/[id]/points — merged ledger rows (window-clipped) + full balance. */
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });
  const ctx = await getWorkspaceContext(req.headers.get('cookie'));
  if (!ctx) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const { id } = await params;
  const result = await getPointsLedger(db, ctx.workspaceId, ctx.timezone, ctx.plan, id);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.error === 'child_not_found' ? 404 : 400 });
  }
  return NextResponse.json({ childId: id, balance: result.balance, rows: result.rows });
}
