import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { getWorkspaceContext } from '@/lib/server/workspace-context';
import { createChild, listChildren, type ChildInput } from '@/lib/server/children';

async function sessionSecret(): Promise<string | null> {
  const { getCloudflareContext } = await import('@opennextjs/cloudflare');
  try {
    const { env } = await getCloudflareContext({ async: true });
    return (env as unknown as { SESSION_SECRET?: string }).SESSION_SECRET ?? null;
  } catch {
    return null;
  }
}

export async function GET() {
  const db = await getDb();
  const ctx = await getWorkspaceContext(null);
  if (!db || !ctx) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const secret = await sessionSecret();
  if (!secret) return NextResponse.json({ error: 'not_configured' }, { status: 500 });
  // note: getWorkspaceContext(null) always yields null; use request cookie below
  return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
}

export async function POST(req: NextRequest) {
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });
  const ctx = await getWorkspaceContext(req.headers.get('cookie'));
  if (!ctx) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (ctx.readOnly) return NextResponse.json({ error: 'read_only' }, { status: 403 });
  const secret = await sessionSecret();
  if (!secret) return NextResponse.json({ error: 'not_configured' }, { status: 500 });

  const body = (await req.json().catch(() => null)) as ChildInput | null;
  if (!body?.nickname || !body?.avatar) return NextResponse.json({ error: 'invalid_input' }, { status: 400 });

  const result = await createChild(db, ctx.workspaceId, ctx.plan, { nickname: body.nickname, avatar: body.avatar }, secret);
  if (!result.ok) {
    const status = result.error === 'limit_reached' ? 403 : 400;
    return NextResponse.json({ error: result.error }, { status });
  }
  return NextResponse.json({ child: result.child }, { status: 201 });
}
