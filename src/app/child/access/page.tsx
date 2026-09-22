'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Child PIN entry page. Route: /child/access?token=… (from the parent-copied link).
 * POSTs to /api/child/[workspace_token]/verify-pin; on success the child
 * session cookie is set and the child lands on their task list.
 */
export default function ChildAccessPage() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get('token');
    setToken(t);
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!token) { setError('This link is missing its code. Ask your parent for a fresh link.'); return; }
    if (pin.length !== 6) { setError('Enter all 6 digits of your PIN.'); return; }
    setBusy(true);
    try {
      const res = await fetch(`/api/child/${encodeURIComponent(token)}/verify-pin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; attemptsLeft?: number };
      if (!res.ok) {
        if (data.error === 'locked') {
          setError('Too many tries. Wait 10 minutes, then ask your parent if you forgot your PIN.');
        } else if (data.error === 'wrong_pin' && typeof data.attemptsLeft === 'number') {
          setError(`That PIN isn't right. ${data.attemptsLeft} ${data.attemptsLeft === 1 ? 'try' : 'tries'} left.`);
        } else if (data.error === 'wrong_pin') {
          setError("That PIN isn't right. Try again.");
        } else if (data.error === 'invalid_token') {
          setError('This link is old or invalid. Ask your parent for a fresh link.');
        } else {
          setError('Something went wrong. Try again.');
        }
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
        <form onSubmit={(e) => void submit(e)} className="pin-form">
          <input
            className="pin-input"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]*"
            maxLength={6}
            placeholder="••••••"
            aria-label="6-digit PIN"
            value={pin}
            onChange={(e) => { setPin(e.target.value.replace(/\D/g, '').slice(0, 6)); setError(''); }}
            autoFocus
          />
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="btn btn-primary pin-submit" type="submit" disabled={busy || pin.length !== 6}>
            {busy ? 'Checking…' : 'Go'}
          </button>
        </form>
      </div>
    </main>
  );
}
