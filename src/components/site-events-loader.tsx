'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { trackPageView, trackSiteEvent } from '@/lib/site-events';

/**
 * Mounts the site's own measurement (owner-accounts.md "Events") on every
 * page. Everything is reported through the single trackSiteEvent helper:
 *  - page_view fires when a path is actually viewed (first view and each
 *    client-side navigation), one event per path — never per render.
 *  - the plan's key events fire at the moment each happens: trigger
 *    elements declare their event names in a data-analytics-tags attribute
 *    (space-separated), and the delegated capture-phase click/submit
 *    listeners below read that analyticsTags configuration and report the
 *    tags when the user acts — never on page load.
 * First-party and cookieless (name/path/props only, no PII), so unlike the
 * consent-gated third-party analytics this loads unconditionally.
 */

// Module-level guard so StrictMode remounts don't duplicate a page_view.
let lastPageViewPath: string | null = null;

export default function SiteEventsLoader() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname === lastPageViewPath) return;
    lastPageViewPath = pathname;
    trackPageView();
  }, [pathname]);

  useEffect(() => {
    const reportTags = (el: HTMLElement | null) => {
      if (!el) return;
      const tags = (el.dataset.analyticsTags ?? '').split(/[\s,]+/).filter(Boolean);
      for (const tag of tags) trackSiteEvent(tag);
    };
    const closestTagged = (e: Event): HTMLElement | null => {
      const target = e.target instanceof Element ? e.target : null;
      return target?.closest<HTMLElement>('[data-analytics-tags]') ?? null;
    };
    const onClick = (e: MouseEvent) => reportTags(closestTagged(e));
    const onSubmit = (e: Event) => reportTags(closestTagged(e));
    // Capture phase: report even if app handlers stop propagation.
    document.addEventListener('click', onClick, true);
    document.addEventListener('submit', onSubmit, true);
    return () => {
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('submit', onSubmit, true);
    };
  }, []);

  return null;
}
