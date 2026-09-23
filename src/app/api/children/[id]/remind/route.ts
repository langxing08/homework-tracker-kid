import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { getWorkspaceContext } from '@/lib/server/workspace-context';
import { sendReminder } from '@/lib/server/reminders';

/** POST /api/children/[id]/remind — parent sends a reminder (10 min cooldown). */
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });
  const ctx = await getWorkspaceContext(req.headers.get('cookie'));
  if (!ctx) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (ctx.readOnly) return NextResponse.json({ error: 'read_only' }, { status: 403 });

  const { id } = await params;
  const result = await sendReminder(db, ctx.workspaceId, id);
  if (!result.ok) {
    if (result.error === 'child_not_found') return NextResponse.json({ error: result.error }, { status: 404 });
    return NextResponse.json(
      { error: result.error, retryAfterSec: result.retryAfterSec },
      { status: 429, headers: { 'Retry-After': String(result.retryAfterSec ?? 600) } },
    );
  }
  return NextResponse.json(result);
}
