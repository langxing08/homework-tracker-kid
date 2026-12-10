'use client';

import { useEffect } from 'react';
import { analyticsTags } from '@/lib/site-config';

/**
 * The owner's analytics tags, loaded on the production build only
 * (NEXT_PUBLIC_BUILD_ENV=production) — never on a preview.
 *
 * Renders nothing: this one component appends every vendor script from
 * lib/site-config.json (analyticsTags) to <head> in a single effect. Each
 * vendor loads only when its key is present in the config, so an id change
 * needs no code change and no analytics id lives in source or env vars.
 * The vendor hosts are allowed in the production CSP (public/_headers).
 */

type ClarityFn = ((...args: unknown[]) => void) & { q?: unknown[] };

const isProductionBuild = process.env.NEXT_PUBLIC_BUILD_ENV === 'production';

export default function OptionalAnalytics() {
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
    if (analyticsTags.ga4) {
      const dataLayer = (w.dataLayer = w.dataLayer || []);
      w.gtag = function () {
        dataLayer.push(arguments);
      };
      w.gtag('js', new Date());
      w.gtag('config', analyticsTags.ga4);
      appendScript({ src: `https://www.googletagmanager.com/gtag/js?id=${analyticsTags.ga4}` });
    }

    // Microsoft Clarity: the clarity stub, then the tag script.
    if (analyticsTags.clarity) {
      w.clarity =
        w.clarity ||
        function () {
          const c = w.clarity as ClarityFn;
          (c.q = c.q || []).push(arguments);
        };
      appendScript({ src: `https://www.clarity.ms/tag/${analyticsTags.clarity}` });
    }

    // Google Tag Manager: gtm.start on the dataLayer, then gtm.js.
    if (analyticsTags.gtm) {
      const dataLayer = (w.dataLayer = w.dataLayer || []);
      dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      appendScript({ src: `https://www.googletagmanager.com/gtm.js?id=${analyticsTags.gtm}` });
    }

    // Cloudflare Web Analytics: the beacon script with its token attribute.
    if (analyticsTags.cloudflare) {
      appendScript({
        src: 'https://static.cloudflareinsights.com/beacon.min.js',
        'data-cf-beacon': JSON.stringify({ token: analyticsTags.cloudflare }),
      });
    }

    // Plausible: src and domain both come from the config, never code.
    if (analyticsTags.plausible) {
      appendScript({
        src: analyticsTags.plausible.src,
        'data-domain': analyticsTags.plausible.domain,
      });
    }
  }, []);

  return null;
}
