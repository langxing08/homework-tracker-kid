'use client';

import { useEffect, useState } from 'react';

/** Button for the Cookie Policy page: clears the stored consent choice so the
 *  banner reappears and the visitor can change their analytics decision. */
export default function ConsentReset() {
  const [done, setDone] = useState(false);
  const [exists, setExists] = useState(false);

  useEffect(() => {
    try { setExists(localStorage.getItem('ht:analytics-consent') !== null); } catch { /* ignore */ }
  }, []);

  function reset() {
    try { localStorage.removeItem('ht:analytics-consent'); } catch { /* ignore */ }
    window.dispatchEvent(new Event('ht:consent-changed'));
    setDone(true); setExists(false);
  }

  return (
    <span id="reset">
      {done ? 'Choice cleared — the consent banner will reappear on your next visit. ' : ''}
      {exists ? (
        <button type="button" className="consent-decline" onClick={reset} style={{ display: 'inline-flex' }}>Reset your analytics choice</button>
      ) : (
        <>No analytics choice is currently stored on this device. The consent banner will appear on your next visit.</>
      )}
    </span>
  );
}
