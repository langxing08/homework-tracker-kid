import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { getWorkspaceContext } from '@/lib/server/workspace-context';
import { deleteChild, updateChild, regeneratePin, type ChildInput } from '@/lib/server/children';

async function sessionSecret(): Promise<string | null> {
  const { getCloudflareContext } = await import('@opennextjs/cloudflare');
  try {
    const { env } = await getCloudflareContext({ async: true });
    return (env as unknown as { SESSION_SECRET?: string }).SESSION_SECRET ?? null;
  } catch {
    return null;
  }
}

type Params = { params: Promise<{ id: string }> };

/** PATCH /api/children/:id — edit nickname/avatar. */
export async function PATCH(req: NextRequest, { params }: Params) {
  const { id } = await params;
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });
  const ctx = await getWorkspaceContext(req.headers.get('cookie'));
  if (!ctx) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (ctx.readOnly) return NextResponse.json({ error: 'read_only' }, { status: 403 });

  const body = (await req.json().catch(() => null)) as Partial<ChildInput> & { action?: string } | null;
  if (!body) return NextResponse.json({ error: 'invalid_input' }, { status: 400 });

  if (body.action === 'regenerate-pin') {
    const secret = await sessionSecret();
    if (!secret) return NextResponse.json({ error: 'not_configured' }, { status: 500 });
    const result = await regeneratePin(db, ctx.workspaceId, id, secret);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 404 });
    return NextResponse.json({ pin: result.pin });
  }

  const result = await updateChild(db, ctx.workspaceId, id, {
    nickname: body.nickname,
    avatar: body.avatar,
  });
  if (!result.ok) {
    const status = result.error === 'not_found' ? 404 : 400;
    return NextResponse.json({ error: result.error }, { status });
  }
  return NextResponse.json({ ok: true });
}

/** DELETE /api/children/:id — permanently delete child and their data. */
export async function DELETE(req: NextRequest, { params }: Params) {
  const { id } = await params;
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });
  const ctx = await getWorkspaceContext(req.headers.get('cookie'));
  if (!ctx) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (ctx.readOnly) return NextResponse.json({ error: 'read_only' }, { status: 403 });

  const result = await deleteChild(db, ctx.workspaceId, id);
  if (!result.ok) {
    const status = result.error === 'last_child' ? 403 : 404;
    return NextResponse.json({ error: result.error }, { status });
  }
  return NextResponse.json({ ok: true });
}
