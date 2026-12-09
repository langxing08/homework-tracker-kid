'use client';

/**
 * The single client helper for the site's event record (owner-accounts.md
 * "Events"). Every recorded event — page_view and the plan's key events —
 * goes through trackSiteEvent, which posts one event to
 * POST /api/_site/events; that route persists it in D1 (shipsite_events).
 * id is 'evt_' + 16 hex chars, path comes from the current location, and
 * occurred_at is the moment of the call. Fire-and-forget: measurement must
 * never delay or break the page, so failures are swallowed.
 */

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
    // keepalive lets a page_view survive unload-adjacent navigations.
    void fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* measurement must never break the page */
  }
}

export function trackPageView(): void {
  trackSiteEvent('page_view');
}
