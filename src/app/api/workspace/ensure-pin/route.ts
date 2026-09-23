import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { getWorkspaceContext } from '@/lib/server/workspace-context';

async function sessionSecret(): Promise<string | null> {
  const { getCloudflareContext } = await import('@opennextjs/cloudflare');
  try {
    const { env } = await getCloudflareContext({ async: true });
    return (env as unknown as { SESSION_SECRET?: string }).SESSION_SECRET ?? null;
  } catch {
    return null;
  }
}

/**
 * POST /api/workspace/ensure-pin — backfill PINs for children that lack one
 * (e.g. the default child created during Phase 1, before PINs existed).
 * Idempotent: children that already have a PIN are left untouched.
 */
export async function POST(req: NextRequest) {
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });
  const ctx = await getWorkspaceContext(req.headers.get('cookie'));
  if (!ctx) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (ctx.readOnly) return NextResponse.json({ error: 'read_only' }, { status: 403 });
  const secret = await sessionSecret();
  if (!secret) return NextResponse.json({ error: 'not_configured' }, { status: 500 });

  const pinless = await db
    .prepare(
      `SELECT id FROM child WHERE parent_workspace_id = ?1 AND deleted_at IS NULL
       AND (pin_encrypted IS NULL OR pin_encrypted = '')`,
    )
    .bind(ctx.workspaceId)
    .all<{ id: string }>();
  let assigned = 0;
  if (pinless.results?.length) {
    const { encryptString, randomPin } = await import('@/lib/server/crypto');
    for (const row of pinless.results) {
      const pin = randomPin();
      const enc = await encryptString(pin, secret);
      await db.prepare(`UPDATE child SET pin_encrypted = ?1 WHERE id = ?2`).bind(enc, row.id).run();
      assigned += 1;
    }
  }
  return NextResponse.json({ ok: true, assigned });
}
