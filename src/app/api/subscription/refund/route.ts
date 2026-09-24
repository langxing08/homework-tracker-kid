import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { getWorkspaceContext } from '@/lib/server/workspace-context';
import { quoteRefund, executeRefund, money } from '@/lib/server/refund';
import { paypalConfigured } from '@/lib/server/paypal';

/**
 * GET  /api/subscription/refund — eligibility + amount preview (design/08 §4.6)
 * POST /api/subscription/refund — execute: refund sale, cancel sub, downgrade now.
 */
export async function GET(req: NextRequest) {
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });
  const ctx = await getWorkspaceContext(req.headers.get('cookie'));
  if (!ctx) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (!paypalConfigured()) return NextResponse.json({ error: 'paypal_not_configured' }, { status: 503 });

  const q = await quoteRefund(db, ctx.workspaceId);
  if (!q.eligible) return NextResponse.json({ eligible: false, reason: q.reason });
  return NextResponse.json({
    eligible: true,
    refundAmount: money(q.refundAmount),
    paid: money(q.paid),
    daysUsed: q.daysUsed,
  });
}

export async function POST(req: NextRequest) {
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });
  const ctx = await getWorkspaceContext(req.headers.get('cookie'));
  if (!ctx) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (!paypalConfigured()) return NextResponse.json({ error: 'paypal_not_configured' }, { status: 503 });

  const r = await executeRefund(db, ctx.workspaceId);
  if (!r.ok) {
    const status = r.error === 'already_refunded' ? 409 : r.error === 'paypal_error' ? 502 : 409;
    return NextResponse.json({ error: r.error }, { status });
  }
  return NextResponse.json({ ok: true, refundAmount: money(r.refundAmount) });
}
