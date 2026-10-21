'use client';

import { useEffect, useState } from 'react';
import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { consentState } from './consent-banner';

/**
 * Loads optional analytics after explicit consent, per the Cookie Policy:
 *  - GA4: public + parent pages (/, /login, /signup, /app/*) — never /child.
 *  - Plausible: cookieless aggregate page-view stats, same scope as GA4 — never /child.
 *  - Microsoft Clarity: parent pages only (/app/*) — never public, never /child.
 * IDs/URLs come from NEXT_PUBLIC_GA4_ID / NEXT_PUBLIC_PLAUSIBLE_* /
 * NEXT_PUBLIC_CLARITY_ID (build-time env). When the env vars are unset
 * (e.g. before the IDs exist), nothing loads.
 */

// Public IDs (visible in the client bundle by design — not secrets)
const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID ?? 'G-VCP3SSZTPK';
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID ?? 'ypvizpzor6';
const PLAUSIBLE_SCRIPT = process.env.NEXT_PUBLIC_PLAUSIBLE_SCRIPT_URL ?? 'https://plausible.shipsolo.io/js/script.js';
const PLAUSIBLE_DOMAIN = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN ?? 'homework-kid.online';

declare global {
  interface Window {
    dataLayer?: unknown[][];
  }
}

function loadGa4(id: string) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(['js', new Date()]);
  window.dataLayer.push(['config', id, { anonymize_ip: true }]);
}

export default function OptionalAnalytics() {
  const pathname = usePathname();
  const [consent, setConsentState] = useState<'granted' | 'denied' | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => setConsentState(consentState());
    sync(); setReady(true);
    window.addEventListener('ht:consent-changed', sync);
    return () => window.removeEventListener('ht:consent-changed', sync);
  }, []);

  if (!ready || consent !== 'granted') return null;
  if (pathname?.startsWith('/child')) return null;

  const isParentArea = pathname?.startsWith('/app');

  return (
    <>
      {GA4_ID && (
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`} strategy="afterInteractive" onLoad={() => loadGa4(GA4_ID)} />
      )}
      {PLAUSIBLE_SCRIPT && (
        <Script defer data-domain={PLAUSIBLE_DOMAIN} src={PLAUSIBLE_SCRIPT} strategy="afterInteractive" />
      )}
      {CLARITY_ID && isParentArea && (
        <Script id="clarity-init" strategy="afterInteractive">{`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/${CLARITY_ID}";y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CLARITY_ID}");`}</Script>
      )}
    </>
  );
}
