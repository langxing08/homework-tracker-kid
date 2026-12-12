'use client';

import { useEffect } from 'react';
import type { AnalyticsTags } from '@/lib/site-config';

/**
 * The owner's analytics tags, appended on the production build only
 * (NEXT_PUBLIC_BUILD_ENV=production) — never on a preview.
 *
 * Renders nothing: the root layout reads the tags from the site's settings
 * (D1 site_settings, falling back to lib/site-config.json) and passes them
 * in as props; this one component appends each configured vendor script to
 * <head> in a single effect. Each vendor loads only when its id is present,
 * so an id change needs no code change and no analytics id lives in source
 * or env vars. The vendor hosts are allowed in the production CSP
 * (public/_headers).
 */

type ClarityFn = ((...args: unknown[]) => void) & { q?: unknown[] };

const isProductionBuild = process.env.NEXT_PUBLIC_BUILD_ENV === 'production';

export default function AnalyticsLoader({ tags }: { tags: AnalyticsTags }) {
  useEffect(() => {
    if (!isProductionBuild) return;

    const w = window as Window & {
      dataLayer?: unknown[];
      gtag?: (...args: unknown[]) => void;
      clarity?: ClarityFn;
    };

    const appendScript = (attrs: Record<string, string>) => {
      const script = document.createElement('script');
      for (const [key, value] of Object.entries(attrs)) {
        script.setAttribute(key, value);
      }
      script.async = true;
      document.head.appendChild(script);
    };

    // GA4: the dataLayer/gtag shim is set up and the js/config commands are
    // queued (as `arguments` objects, NOT arrays — gtag.js silently ignores
    // plain arrays) synchronously BEFORE the gtag.js script element is
    // appended, so the queue is always ready when the library drains it.
    if (tags.ga4) {
      const dataLayer = (w.dataLayer = w.dataLayer || []);
      w.gtag = function () {
        dataLayer.push(arguments);
      };
      w.gtag('js', new Date());
      w.gtag('config', tags.ga4);
      appendScript({ src: `https://www.googletagmanager.com/gtag/js?id=${tags.ga4}` });
    }

    // Microsoft Clarity: the clarity stub, then the tag script.
    if (tags.clarity) {
      w.clarity =
        w.clarity ||
        function () {
          const c = w.clarity as ClarityFn;
          (c.q = c.q || []).push(arguments);
        };
      appendScript({ src: `https://www.clarity.ms/tag/${tags.clarity}` });
    }

    // Google Tag Manager: gtm.start on the dataLayer, then gtm.js.
    if (tags.gtm) {
      const dataLayer = (w.dataLayer = w.dataLayer || []);
      dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      appendScript({ src: `https://www.googletagmanager.com/gtm.js?id=${tags.gtm}` });
    }

    // Cloudflare Web Analytics: the beacon script with its token attribute.
    if (tags.cloudflare) {
      appendScript({
        src: 'https://static.cloudflareinsights.com/beacon.min.js',
        'data-cf-beacon': JSON.stringify({ token: tags.cloudflare }),
      });
    }

    // Plausible: src and domain both come from the config, never code.
    if (tags.plausible) {
      appendScript({
        src: tags.plausible.src,
        'data-domain': tags.plausible.domain,
      });
    }
  }, [tags]);

  return null;
}
