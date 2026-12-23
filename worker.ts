/**
 * Custom worker entry (OpenNext "custom worker" pattern, design/10 D2).
 * Re-uses the generated fetch handler and adds a scheduled() handler for the
 * Sunday cron triggers (wrangler.jsonc: 22:00 & 23:00 UTC Sundays; the route
 * itself checks for Sunday 15:00 PT — DST-safe).
 */

// @ts-ignore `.open-next/worker.js` is generated at build time
import handler from './.open-next/worker.js';

interface ScheduledEnv {
  CRON_SECRET?: string;
  APP_ORIGIN?: string;
}

// ---------------------------------------------------------------------------
// Site event ingest — POST /api/_site/events (owner-accounts.md "Events").
//
// Answered by this Worker directly, ahead of the OpenNext assets routing:
// the underscore-prefixed public URL never becomes a routable Next.js route
// under production assets serving, so the kit's POSTs must not depend on
// the App Router rewrite in next.config.ts. The existing /api/site-events
// handler (src/app/api/site-events/route.ts) keeps working unchanged for
// its own URL; this worker route answers the public one the kit posts to.
//
// Contract (mirrors the /api/site-events handler, plus entrance and
// privacy filtering):
// - valid event                        -> 202 {"ok":true}, one D1 row
// - refused body (bad id/name/path …)  -> 400, nothing stored
// - worker-only event names            -> 400, nothing stored (only
//   Worker-side code writes purchase, refund, checkout_started,
//   checkout_completed, checkout_error, checkout_expired, payment_failed,
//   so a page-reported payment is never stored)
// - DNT / Sec-GPC / withheld consent   -> 202, nothing stored
// - x-shipsite-probe / x-shipsite-qa-visit -> props.probe = 1, stored but
//   never counted as a visit (entrance is forced off probe rows)
//
// Stored props keep only short plain scalars under short lowercase keys:
// campaign labels (utm_source/utm_medium/utm_campaign) and the Shipsite
// placement code (utm_content) on entrances only, plus the kit's tags
// (entrance, referrer hostname, site_version_id, probe, retry, funnel
// tags, tool-job scalars). The query string is stripped from the stored
// path and only those four parameters survive, as props; sid/attempt_id
// and every identifier-shaped value are dropped. No raw URL, query string
// or user identifier is ever persisted.
// ---------------------------------------------------------------------------

const SITE_EVENTS_PATHNAME = '/api/_site/events';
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
  'checkout_error',
  'checkout_expired',
  'payment_failed',
]);
/** Short plain token: codes, hostnames, campaign labels — never a URL,
 * email or anything with separators (:/@?&=, whitespace). */
const SAFE_TOKEN_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_.+-]{0,63}$/;
/** props keys are short lowercase snake_case tags. */
const PROP_KEY_PATTERN = /^[a-z][a-z0-9_]{0,39}$/;
/** Never persisted: visit/attempt identifiers and anything identity-shaped. */
const STRIPPED_PROP_KEYS = new Set([
  'sid',
  'attempt_id',
  'id',
  'sfr',
  'ref',
  'landing',
  'email',
  'ip',
  'ip_address',
  'user_id',
  'userid',
  'visitor_id',
  'url',
  'href',
]);
/** The only query parameters that survive, and only on an entrance. */
const UTM_PROP_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];
const MAX_PATH_LENGTH = 512;
const MAX_PROPS_KEYS = 16;
const MAX_BODY_BYTES = 16_384;
/** Soft per-visitor rate limit, keyed on the QA visit header when present. */
const RATE_LIMIT_HEADER = 'x-shipsite-qa-visit';
const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT_PER_WINDOW = 120;

/** In-memory, best-effort limiter (per isolate), as on /api/site-events. */
const recentIngestWrites = new Map<string, number[]>();

function ingestRateLimited(visitorKey: string): boolean {
  const now = Date.now();
  const hits = (recentIngestWrites.get(visitorKey) ?? []).filter(
    (at) => now - at < RATE_WINDOW_MS,
  );
  hits.push(now);
  recentIngestWrites.set(visitorKey, hits);
  if (recentIngestWrites.size > 1_000) {
    for (const [key, at] of recentIngestWrites) {
      if (at.every((t) => now - t >= RATE_WINDOW_MS)) recentIngestWrites.delete(key);
    }
  }
  return hits.length > RATE_LIMIT_PER_WINDOW;
}

function isD1Binding(value: unknown): value is D1Database {
  return (
    value !== null &&
    typeof value === 'object' &&
    typeof (value as D1Database).prepare === 'function' &&
    typeof (value as D1Database).batch === 'function'
  );
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function safeToken(value: unknown): string | null {
  return typeof value === 'string' && SAFE_TOKEN_PATTERN.test(value) ? value : null;
}

/** id: 'evt_' + 16 hex characters, generated when the kit omits it. */
function newIngestEventId(): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  let id = 'evt_';
  for (const byte of bytes) id += byte.toString(16).padStart(2, '0');
  return id;
}

function ingestResponse(payload: Record<string, unknown>, status: number): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

/**
 * Keep only short plain scalars under short lowercase keys; drop every
 * identifier-shaped key and every value that is not a safe token (URLs,
 * emails, free text, nested objects). Boolean and number tags (entrance,
 * probe, retry, durations, the plan's own tool-job numbers) survive.
 */
function sanitizeIngestProps(raw: unknown): Record<string, string | number | boolean> {
  const props: Record<string, string | number | boolean> = {};
  if (!isPlainRecord(raw)) return props;
  for (const [key, value] of Object.entries(raw)) {
    if (Object.keys(props).length >= MAX_PROPS_KEYS) break;
    if (!PROP_KEY_PATTERN.test(key) || STRIPPED_PROP_KEYS.has(key)) continue;
    if (typeof value === 'boolean') {
      props[key] = value;
    } else if (typeof value === 'number' && Number.isFinite(value) && Math.abs(value) < 1e15) {
      props[key] = value;
    } else {
      const token = safeToken(value);
      if (token !== null) props[key] = token;
    }
  }
  return props;
}

async function handleSiteEventPost(
  request: Request,
  env: Record<string, unknown>,
): Promise<Response> {
  // Privacy first: DNT / Sec-GPC mean the visit is never stored, whatever
  // the body says. The headers are browser-supplied, so no page state is
  // trusted for this decision.
  const dnt = (request.headers.get('dnt') ?? '').trim();
  const gpc = (request.headers.get('sec-gpc') ?? '').trim();
  if (dnt === '1' || gpc === '1') {
    return ingestResponse({ ok: true, stored: false, reason: 'privacy_signal' }, 202);
  }
  // Withheld consent, when the kit states it explicitly.
  const consentHeader = (request.headers.get('x-shipsite-consent') ?? '').trim().toLowerCase();
  if (consentHeader === 'denied' || consentHeader === 'false' || consentHeader === '0') {
    return ingestResponse({ ok: true, stored: false, reason: 'consent_withheld' }, 202);
  }

  const contentLength = Number(request.headers.get('content-length') ?? '0');
  if (contentLength > MAX_BODY_BYTES) {
    return ingestResponse({ ok: false, error: 'payload_too_large' }, 413);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return ingestResponse({ ok: false, error: 'invalid_json' }, 400);
  }
  if (!isPlainRecord(body)) return ingestResponse({ ok: false, error: 'invalid_body' }, 400);

  const { id, name, path, props: rawProps, occurred_at: occurredAt } = body;
  if (typeof name !== 'string' || !EVENT_NAME_PATTERN.test(name)) {
    return ingestResponse({ ok: false, error: 'invalid_name' }, 400);
  }
  if (WORKER_ONLY_EVENT_NAMES.has(name)) {
    // A browser can send anything, and a payment the page reported is no
    // payment: only Worker-side code writes these (owner-accounts.md).
    return ingestResponse({ ok: false, error: 'worker_only_event_name' }, 400);
  }
  if (body.consent === false) {
    return ingestResponse({ ok: true, stored: false, reason: 'consent_withheld' }, 202);
  }

  let eventId: string;
  if (id === undefined || id === null) {
    eventId = newIngestEventId(); // the kit's lighter {name, path, props, sid} shape
  } else if (typeof id === 'string' && EVENT_ID_PATTERN.test(id)) {
    eventId = id;
  } else {
    return ingestResponse({ ok: false, error: 'invalid_id' }, 400);
  }

  // The query string is never stored: strip it from the path and keep only
  // the four validated campaign/placement labels, as props, on entrances.
  if (
    typeof path !== 'string' ||
    path.length === 0 ||
    path.length > MAX_PATH_LENGTH ||
    !path.startsWith('/')
  ) {
    return ingestResponse({ ok: false, error: 'invalid_path' }, 400);
  }
  const queryIndex = path.indexOf('?');
  const storedPath = queryIndex === -1 ? path : path.slice(0, queryIndex);
  const search = queryIndex === -1 ? '' : path.slice(queryIndex + 1);
  if (storedPath.length === 0) return ingestResponse({ ok: false, error: 'invalid_path' }, 400);

  if (rawProps !== undefined && rawProps !== null && !isPlainRecord(rawProps)) {
    return ingestResponse({ ok: false, error: 'invalid_props' }, 400);
  }
  // sid (empty in aggregate mode) is accepted per the kit's shape and never
  // persisted; attempt_id is dropped by the props filter itself.
  const props = sanitizeIngestProps(rawProps);

  // probe: x-shipsite-probe / x-shipsite-qa-visit mark Shipsite's own
  // checks and browser automation; flagged rows are stored with probe: 1
  // and never count as visits.
  const isProbe =
    request.headers.get('x-shipsite-probe') !== null ||
    request.headers.get(RATE_LIMIT_HEADER) !== null ||
    props.probe === 1 ||
    props.probe === true;
  if (isProbe) props.probe = 1;
  else delete props.probe;

  const isPageView = name === 'page_view';
  // entrance: only the kit's fresh external/direct landing flag on a
  // page_view opens a visit; reload, back/forward and internal navigation
  // carry no flag and are stored with entrance:false. Probe rows never do.
  const entrance = isPageView && props.entrance === true && !isProbe;
  if (isPageView) props.entrance = entrance;
  else delete props.entrance;

  if (entrance) {
    // Where the visit came from: the referrer hostname and the validated
    // utm labels only — each only when there is one (the kit may already
    // carry validated values in props; both shapes land here).
    if (search !== '') {
      const params = new URLSearchParams(search);
      for (const key of UTM_PROP_KEYS) {
        if (key in props) continue;
        const value = params.get(key);
        if (value === null) continue;
        const token = safeToken(value);
        if (token !== null) props[key] = token;
      }
    }
  } else {
    // Non-entrances carry no attribution at all.
    delete props.referrer;
    delete props.returning;
    for (const key of UTM_PROP_KEYS) delete props[key];
  }
  // site_version_id survives this filtering only as a short plain token
  // (sanitizeIngestProps dropped anything longer or URL/identity-shaped).

  let occurredIso: string;
  if (occurredAt === undefined || occurredAt === null) {
    occurredIso = new Date().toISOString(); // the Worker's ISO time
  } else if (typeof occurredAt === 'string' && !Number.isNaN(Date.parse(occurredAt))) {
    occurredIso = occurredAt;
  } else {
    return ingestResponse({ ok: false, error: 'invalid_occurred_at' }, 400);
  }

  // Soft rate limit per visitor before touching D1; only validated events
  // count, so invalid-input checks always see the plain 400.
  const visitorKey = request.headers.get(RATE_LIMIT_HEADER);
  if (visitorKey && ingestRateLimited(visitorKey)) {
    return ingestResponse({ ok: false, error: 'rate_limited' }, 429);
  }

  const db = isD1Binding(env.DB) ? env.DB : null;
  if (!db) return ingestResponse({ ok: false, error: 'db_unavailable' }, 500);

  const propsJson = Object.keys(props).length > 0 ? JSON.stringify(props) : null;
  try {
    await db
      .prepare(
        'INSERT INTO shipsite_events (id, name, path, props, occurred_at) VALUES (?, ?, ?, ?, ?)',
      )
      .bind(eventId, name, storedPath, propsJson, occurredIso)
      .run();
  } catch {
    return ingestResponse({ ok: false, error: 'write_failed' }, 500);
  }

  return ingestResponse({ ok: true }, 202);
}

// Canonical host for SEO: the apex. Production-only canonicalization: only
// the known production alias host (www) 301s to apex so search engines
// index a single host. Every other host — *.workers.dev (staging QA) and
// any Shipsite change-preview alias on any domain — is exempt and serves
// its own pages directly, so a preview version never bounces off its own
// origin to production (change_preview_redirect).
const CANONICAL_ORIGIN = 'https://homework-kid.online';
const APEX_HOST = 'homework-kid.online';

export default {
  fetch: (request: Request, env: Record<string, unknown>, ctx: ExecutionContext) => {
    // Host canonicalization (path + query preserved). Workers routes bypass
    // Page Rules, so the redirect must live here.
    const url = new URL(request.url);
    // Site event ingest (owner-accounts.md "Events") is answered by this
    // Worker itself, ahead of OpenNext assets routing and of any host
    // canonicalization: the underscore-prefixed URL generates no routable
    // Next.js route under production assets serving, so the kit's POSTs
    // must not depend on the App Router rewrite. Every host (apex, staging
    // *.workers.dev, change previews) is served right here; the existing
    // /api/site-events handler keeps working unchanged via the handler.
    if (url.pathname === SITE_EVENTS_PATHNAME && request.method === 'POST') {
      return handleSiteEventPost(request, env);
    }
    // The apex and every *.workers.dev host (staging QA + Shipsite chg-*
    // change previews) serve their own pages: no redirect.
    if (url.hostname === APEX_HOST || url.hostname.endsWith('.workers.dev')) {
      return handler.fetch(request, env, ctx);
    }
    // Production-only canonical 301: exactly www -> apex. Wildcard subdomain
    // matching here is what sent the uploaded change-preview alias off its
    // own origin to production; a preview must always serve its own pages.
    // HTTPS only: as before, plain-HTTP requests are never redirected by the
    // worker, and every non-www host falls through to the handler.
    if (url.protocol === 'https:' && url.hostname === 'www.homework-kid.online') {
      return Response.redirect(`${CANONICAL_ORIGIN}${url.pathname}${url.search}`, 301);
    }
    return handler.fetch(request, env, ctx);
  },

  async scheduled(controller: { cron?: string }, env: ScheduledEnv, ctx: { waitUntil: (p: Promise<unknown>) => void }) {
    console.log(`[cron ${controller.cron ?? ''}] scheduled handler entered`);
    const secret = env.CRON_SECRET;
    if (!secret) { console.log('[cron] no CRON_SECRET — aborting'); return; }
    const origin = env.APP_ORIGIN ?? 'https://homework-kid.online';
    // Sunday 15:00 PT copy-week; every day: cycle-switch reconciliation (design/14)
    const jobs = [
      ['copy-week', `${origin}/api/internal/copy-week-cron`],
      ['switch-reconcile', `${origin}/api/internal/switch-reconcile`],
    ] as const;
    ctx.waitUntil(
      Promise.all(
        jobs.map(async ([job, url]) => {
          const t0 = Date.now();
          try {
            const res = await handler.fetch(new Request(url, { headers: { authorization: `Bearer ${secret}` } }), env as unknown as Record<string, unknown>, ctx as unknown as ExecutionContext);
            const body = await res.text().catch(() => '');
            console.log(`[cron ${controller.cron ?? ''}] ${job} status=${res.status} ${body}`);
            return [job, `status=${res.status} ${body.slice(0, 500)}`, Date.now() - t0] as const;
          } catch (e) {
            console.log(`[cron ${controller.cron ?? ''}] ${job} ERROR ${String(e)}`);
            return [job, `ERROR ${String(e).slice(0, 500)}`, Date.now() - t0] as const;
          }
        }),
      ).then(async (results) => {
        // persist an audit row per job (money-related crons must be verifiable)
        try {
          const db = (env as { DB?: D1Database }).DB ?? null;
          if (db) {
            const now = new Date().toISOString();
            for (const [job, outcome, ms] of results) {
              await db
                .prepare('INSERT INTO cron_run (job, ran_at, outcome, duration_ms) VALUES (?1, ?2, ?3, ?4)')
                .bind(job, now, outcome, ms)
                .run()
                .catch(() => {});
            }
          }
        } catch { /* logging must never break the cron */ }
      }),
    );
  },
} as ExportedHandler<ScheduledEnv>;
