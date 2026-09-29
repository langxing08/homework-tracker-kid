'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Consent gate for optional analytics (GA4 + Microsoft Clarity).
 *
 * Per the published Privacy/Cookie Policy:
 *  - Optional analytics are OFF by default and load only after consent.
 *  - The child area (/child) never loads any analytics — banner or scripts.
 *  - Plausible is cookieless and always on (no consent needed).
 *
 * Choice is stored in localStorage: 'ht:analytics-consent' = 'granted'|'denied'.
 * 'denied' hides the banner for good; the Cookie Policy page offers a reset.
 */

const KEY = 'ht:analytics-consent';

export function consentState(): 'granted' | 'denied' | null {
  if (typeof window === 'undefined') return null;
  try { return localStorage.getItem(KEY) as 'granted' | 'denied' | null; } catch { return null; }
}

function setConsent(v: 'granted' | 'denied') {
  try { localStorage.setItem(KEY, v); } catch { /* ignore */ }
  window.dispatchEvent(new Event('ht:consent-changed'));
}

export default function ConsentBanner() {
  const pathname = usePathname();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (pathname?.startsWith('/child')) return; // never in the child area
    setShow(consentState() === null);
    const onChange = () => setShow(false);
    window.addEventListener('ht:consent-changed', onChange);
    return () => window.removeEventListener('ht:consent-changed', onChange);
  }, [pathname]);

  if (!show) return null;

  return (
    <div className="consent-banner" role="dialog" aria-label="Analytics consent">
      <p>We use optional analytics to improve Homework Tracker. No analytics load until you accept.</p>
      <div className="consent-actions">
        <button type="button" className="consent-decline" onClick={() => setConsent('denied')}>Decline</button>
        <button type="button" className="consent-accept" onClick={() => setConsent('granted')}>Accept</button>
      </div>
    </div>
  );
}
