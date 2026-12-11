'use client';

/**
 * The single client helper for the site's event record (owner-accounts.md
 * "Events"). Every recorded event — page_view and the plan's key events —
 * goes through trackSiteEvent, which posts one event to
 * POST /api/_site/events; that route persists it in D1 (shipsite_events).
 * id is 'evt_' + 16 hex chars, path comes from the current location, and
 * occurred_at is the moment of the call. Fire-and-forget: measurement must
 * never delay or break the page, so failures are swallowed.
 * Every event is also mirrored to Clarity (owner-accounts.md "Events"):
 * clarity('event', name) then clarity('set', 'funnel_step', name), kept
 * literal so the calls are visible in the shipped scripts.
 */

/**
 * Microsoft Clarity's queued stub, as created by the analytics loader
 * (src/components/optional-analytics.tsx) on the production build. Declared
 * on the global Window here so the literal clarity('event', …) /
 * clarity('set', 'funnel_step', …) mirror calls type-check; at runtime the
 * optional chain no-ops wherever the Clarity tag was never loaded.
 */
type ClarityStub = ((...args: unknown[]) => void) & { q?: unknown[] };

declare global {
  interface Window {
    clarity?: ClarityStub;
  }
}

const ENDPOINT = '/api/_site/events';

function newEventId(): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  let id = 'evt_';
  for (const byte of bytes) id += byte.toString(16).padStart(2, '0');
  return id;
}

export function trackSiteEvent(name: string, props?: Record<string, unknown>): void {
  if (typeof window === 'undefined' || !name) return;
  const body = JSON.stringify({
    id: newEventId(),
    name: name.slice(0, 64),
    path: `${window.location.pathname}${window.location.search}`,
    props: props && Object.keys(props).length > 0 ? props : null,
    occurred_at: new Date().toISOString(),
  });
  try {
    // keepalive lets a page_view survive unload-adjacent navigations. The
    // response body must be cancelled (owner-accounts.md "Events"): a
    // keepalive fetch whose response is never read keeps the request
    // open, the page never goes network-idle again, and idle-waiting
    // tools (Lighthouse, QA) time out on every page. Failures stay
    // swallowed.
    void fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body,
      keepalive: true,
    })
      .then((response) => response.body?.cancel())
      .catch(() => {});
  } catch {
    /* measurement must never break the page */
  }

  // Mirror the event to Clarity (owner-accounts.md "Events"): literal
  // clarity('event', name) then clarity('set', 'funnel_step', name) so
  // Clarity Studio's recordings are filterable by step name (e.g.
  // task_start, checkout). The optional chain no-ops wherever the Clarity
  // tag is not loaded (preview builds); window.clarity is the ClarityStub
  // declared on the global Window at the top of this file.
  try {
    window.clarity?.('event', name);
    window.clarity?.('set', 'funnel_step', name);
  } catch {
    /* measurement must never break the page */
  }
}

export function trackPageView(): void {
  trackSiteEvent('page_view');
}
