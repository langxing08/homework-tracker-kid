import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';

/**
 * Site event ingest (owner-accounts.md "Events"). Public beacon endpoint:
 * accepts one event {id, name, path, props, occurred_at} from the client
 * helper (src/lib/site-events.ts) and persists it in D1 (shipsite_events,
 * migration 0010). First-party and cookieless, so like any analytics
 * collector it takes no auth; only non-sensitive name/path/props are kept.
 */

const EVENT_ID_RE = /^evt_[0-9a-f]{16}$/;
const MAX_NAME = 64;
const MAX_PATH = 512;
const MAX_PROPS = 2048;

interface SiteEventBody {
  id?: unknown;
  name?: unknown;
  path?: unknown;
  props?: unknown;
  occurred_at?: unknown;
}

function invalid() {
  return NextResponse.json({ error: 'invalid_input' }, { status: 400 });
}

export async function POST(req: NextRequest) {
  const db = await getDb();
  if (!db) return NextResponse.json({ error: 'db_unavailable' }, { status: 500 });

  const body = (await req.json().catch(() => null)) as SiteEventBody | null;
  if (!body || typeof body !== 'object') return invalid();

  const { id, name, path, props, occurred_at } = body;
  if (typeof id !== 'string' || !EVENT_ID_RE.test(id)) return invalid();
  if (typeof name !== 'string' || name.length === 0 || name.length > MAX_NAME) return invalid();
  if (typeof path !== 'string' || !path.startsWith('/') || path.length > MAX_PATH) return invalid();
  if (typeof occurred_at !== 'string' || Number.isNaN(Date.parse(occurred_at))) return invalid();

  let propsJson: string | null = null;
  if (props !== undefined && props !== null) {
    if (typeof props !== 'object' || Array.isArray(props)) return invalid();
    propsJson = JSON.stringify(props);
    if (propsJson.length > MAX_PROPS) return invalid();
  }

  try {
    await db
      .prepare('INSERT INTO shipsite_events (id, name, path, props, occurred_at) VALUES (?1, ?2, ?3, ?4, ?5)')
      .bind(id, name, path, propsJson, occurred_at)
      .run();
  } catch {
    return NextResponse.json({ error: 'insert_failed' }, { status: 500 });
  }
  return NextResponse.json({ ok: true }, { status: 202 });
}
