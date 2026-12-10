import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';

/**
 * Site event ingest route (owner-accounts.md "Events", migration 0010).
 *
 * The client helper (src/lib/site-events.ts) posts to the public URL
 * /api/_site/events. Underscore-prefixed folders are private in the App
 * Router and generate no route, so next.config.ts rewrites that URL to
 * this routable handler with a beforeFiles rewrite; the public URL and
 * the client helper stay unchanged.
 *
 * Contract:
 * - valid event  -> 202 {"ok":true} and one row in D1 shipsite_events
 * - invalid body -> 400, nothing stored
 * - purchase, refund, checkout_started, checkout_completed are refused
 *   with 400: only Worker-side code (checkout route, payment webhook)
 *   writes them, so a page-reported payment is never stored.
 */

/** id: 'evt_' + 16 lowercase hex characters (migration 0010 CHECK). */
const EVENT_ID_PATTERN = /^evt_[0-9a-f]{16}$/;
/** name: ^[a-z][a-z0-9_]{1,39}$ (owner-accounts.md "Events"). */
const EVENT_NAME_PATTERN = /^[a-z][a-z0-9_]{1,39}$/;
/** Written only by Worker code; the browser-facing route refuses them. */
const WORKER_ONLY_EVENT_NAMES = new Set([
  'purchase',
  'refund',
  'checkout_started',
  'checkout_completed',
]);

const MAX_PATH_LENGTH = 512;
/** Soft per-visitor rate limit, keyed on the QA visit header when present. */
const RATE_LIMIT_HEADER = 'x-shipsite-qa-visit';
const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT_PER_WINDOW = 120;

/** In-memory, best-effort limiter (per isolate). */
const recentWritesByVisitor = new Map<string, number[]>();

function rateLimited(visitorKey: string): boolean {
  const now = Date.now();
  const hits = (recentWritesByVisitor.get(visitorKey) ?? []).filter(
    (at) => now - at < RATE_WINDOW_MS,
  );
  hits.push(now);
  recentWritesByVisitor.set(visitorKey, hits);
  if (recentWritesByVisitor.size > 1_000) {
    for (const [key, at] of recentWritesByVisitor) {
      if (at.every((t) => now - t >= RATE_WINDOW_MS)) recentWritesByVisitor.delete(key);
    }
  }
  return hits.length > RATE_LIMIT_PER_WINDOW;
}

function badRequest(error: string): NextResponse {
  return NextResponse.json({ ok: false, error }, { status: 400 });
}

export async function POST(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return badRequest('invalid_json');
  }
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return badRequest('invalid_body');
  }

  const event = body as Record<string, unknown>;
  const { id, name, path, props, occurred_at: occurredAt } = event;

  if (typeof id !== 'string' || !EVENT_ID_PATTERN.test(id)) return badRequest('invalid_id');
  if (typeof name !== 'string' || !EVENT_NAME_PATTERN.test(name)) return badRequest('invalid_name');
  if (WORKER_ONLY_EVENT_NAMES.has(name)) return badRequest('worker_only_event_name');
  if (
    typeof path !== 'string' ||
    path.length === 0 ||
    path.length > MAX_PATH_LENGTH ||
    !path.startsWith('/')
  ) {
    return badRequest('invalid_path');
  }
  const hasProps = props !== undefined && props !== null;
  if (hasProps && (typeof props !== 'object' || Array.isArray(props))) {
    return badRequest('invalid_props');
  }

  let occurredIso: string;
  if (occurredAt === undefined || occurredAt === null) {
    // The Worker's ISO time when the page did not send one.
    occurredIso = new Date().toISOString();
  } else if (typeof occurredAt !== 'string' || Number.isNaN(Date.parse(occurredAt))) {
    return badRequest('invalid_occurred_at');
  } else {
    occurredIso = occurredAt;
  }

  // Soft rate limit per visitor before touching D1; only validated events
  // count, so invalid-input checks always see the plain 400.
  const visitorKey = request.headers.get(RATE_LIMIT_HEADER);
  if (visitorKey && rateLimited(visitorKey)) {
    return NextResponse.json({ ok: false, error: 'rate_limited' }, { status: 429 });
  }

  const db = await getDb();
  if (!db) {
    return NextResponse.json({ ok: false, error: 'db_unavailable' }, { status: 500 });
  }
  try {
    await db
      .prepare(
        'INSERT INTO shipsite_events (id, name, path, props, occurred_at) VALUES (?, ?, ?, ?, ?)',
      )
      .bind(id, name, path, hasProps ? JSON.stringify(props) : null, occurredIso)
      .run();
  } catch {
    return NextResponse.json({ ok: false, error: 'write_failed' }, { status: 500 });
  }

  return NextResponse.json({ ok: true }, { status: 202 });
}
