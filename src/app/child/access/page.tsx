'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { childByToken } from '@/lib/children';

/**
 * Child PIN entry page. Route: /child?token=… (from the parent-copied link).
 * POSTs to /api/child/[workspace_token]/verify-pin; on success the child
 * session cookie is set and the child picks (or auto-lands on) their space.
 */
export default function ChildAccessPage() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [workspaceName, setWorkspaceName] = useState<string | null>(null);

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get('token');
    setToken(t);
    if (t) {
      // probe the link so we can show a friendly family name
      fetch(`/api/child/${encodeURIComponent(t)}/verify-pin`, { method: 'GET' }).then(async (r) => {
        if (r.ok) { const d = (await r.json()) as { familyName?: string }; setWorkspaceName(d.familyName ?? 'your family'); }
      }).catch(() => { /* probe failure is non-fatal */ });
    }
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!token || pin.length !== 4) { setError('Enter your 4-digit PIN.'); return; }
    setBusy(true); setError('');
    try {
      const res = await fetch(`/api/child/${encodeURIComponent(token)}/verify-pin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error === 'locked' ? 'Too many tries. Wait 10 minutes.' : (data.error === 'invalid_pin' ? 'Wrong PIN. Try again.' : 'Something went wrong.'));
        return;
      }
      // redirect into the child space — cookie already set
      router.replace('/child/tasks');
    } catch {
      setError('Network error. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="kid-layout">
      <div className="kid-card">
        <p className="kid-brand">⭐ Homework Tracker</p>
        <h1>Enter your PIN</h1>
        {workspaceName && <p className="kid-sub">for {workspaceName}</p>}
        <form onSubmit={(e) => void submit(e)} className="pin-form">
          <input
            className="pin-input"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]*"
            maxLength={4}
            placeholder="••••"
            aria-label="4-digit PIN"
            value={pin}
            onChange={(e) => { setPin(e.target.value.replace(/\D/g, '').slice(0, 4)); setError(''); }}
            autoFocus
          />
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="btn btn-primary pin-submit" type="submit" disabled={busy || pin.length !== 4}>
            {busy ? 'Checking…' : 'Go'}
          </button>
        </form>
      </div>
    </main>
  );
}
