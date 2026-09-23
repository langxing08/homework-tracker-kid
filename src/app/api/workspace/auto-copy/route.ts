import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { getWorkspaceContext } from '@/lib/server/workspace-context';

/** PATCH /api/workspace/auto-copy — toggle auto_copy_enabled (stops future copies only). */
export async function PATCH(req: NextRequest) {
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });
  const ctx = await getWorkspaceContext(req.headers.get('cookie'));
  if (!ctx) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (ctx.readOnly) return NextResponse.json({ error: 'read_only' }, { status: 403 });

  const body = (await req.json().catch(() => null)) as { enabled?: boolean } | null;
  if (!body || typeof body.enabled !== 'boolean') {
    return NextResponse.json({ error: 'invalid_input' }, { status: 400 });
  }

  await db
    .prepare(`UPDATE parent_workspace SET auto_copy_enabled = ?1 WHERE id = ?2`)
    .bind(body.enabled ? 1 : 0, ctx.workspaceId)
    .run();

  return NextResponse.json({ autoCopyEnabled: body.enabled });
}
