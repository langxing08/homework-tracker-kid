import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { getWorkspaceContext } from '@/lib/server/workspace-context';
import { redeemPoints } from '@/lib/server/points';

/** POST /api/children/[id]/redeem — negative ledger row, validates against full balance. */
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });
  const ctx = await getWorkspaceContext(req.headers.get('cookie'));
  if (!ctx) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (ctx.readOnly) return NextResponse.json({ error: 'read_only' }, { status: 403 });

  const { id } = await params;
  const body = (await req.json().catch(() => null)) as { points?: number; note?: string } | null;
  if (!body || typeof body.points !== 'number') {
    return NextResponse.json({ error: 'invalid_input' }, { status: 400 });
  }

  const result = await redeemPoints(db, ctx.workspaceId, ctx.timezone, id, body.points, body.note);
  if (!result.ok) {
    const status =
      result.error === 'child_not_found' ? 404 :
      result.error === 'invalid_input' ? 400 : 409;
    const extra = result.error === 'insufficient_balance'
      ? { balance: await (await import('@/lib/server/points')).getBalance(db, ctx.workspaceId, id).catch(() => null) }
      : undefined;
    return NextResponse.json({ error: result.error, ...extra }, { status });
  }
  return NextResponse.json({ balance: result.balance, entry: result.entry });
}
