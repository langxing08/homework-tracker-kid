import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { getWorkspaceContext } from '@/lib/server/workspace-context';
import { giveStar } from '@/lib/server/points';

/** POST /api/children/[id]/give-star — one star per child per PT day, requires all-done-today. */
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });
  const ctx = await getWorkspaceContext(req.headers.get('cookie'));
  if (!ctx) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (ctx.readOnly) return NextResponse.json({ error: 'read_only' }, { status: 403 });

  const { id } = await params;
  const result = await giveStar(db, ctx.workspaceId, ctx.timezone, id);
  if (!result.ok) {
    const status = result.error === 'child_not_found' ? 404 : result.error === 'invalid_input' ? 400 : 409;
    return NextResponse.json({ error: result.error }, { status });
  }
  return NextResponse.json({ starDate: result.starDate, ledgerEntry: { kind: 'star', points: 2 } });
}
