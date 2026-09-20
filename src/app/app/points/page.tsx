'use client';

import { useEffect, useMemo, useState } from 'react';
import { ParentShell, PageTitle } from '@/components/parent-shell';
import { useTasks } from '@/lib/use-tasks';
import { taskCounts } from '@/lib/tasks';
import {
  loadLedger, saveLedger, taskLedger, ledgerKindLabel,
  type LedgerEntry,
} from '@/lib/points-ledger';

export default function Points() {
  const { tasks, ready } = useTasks();
  const [redemptions, setRedemptions] = useState<LedgerEntry[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => { setRedemptions(loadLedger(window.localStorage)); }, []);

  const earned = taskCounts(tasks).points;
  const redeemed = redemptions.reduce((sum, e) => sum + Math.abs(e.points), 0);
  const balance = Math.max(0, earned - redeemed);
  const fullLedger = useMemo(
    () => [...taskLedger(tasks), ...redemptions].sort((a, b) => (a.date < b.date ? 1 : -1)),
    [tasks, redemptions],
  );

  function confirmRedeem() {
    const n = Number(amount);
    if (!Number.isInteger(n) || n <= 0) { setError('Enter a whole number of 1 or more.'); return; }
    if (n > balance) { setError(`Not enough points. Balance is ${balance}.`); return; }
    const entry: LedgerEntry = {
      id: `redeem-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      kind: 'redeem',
      points: -n,
      note: note.trim().slice(0, 100),
    };
    const next = [...redemptions, entry];
    setRedemptions(next);
    saveLedger(window.localStorage, next);
    setDialogOpen(false);
    setAmount(''); setNote(''); setError('');
  }

  return (
    <ParentShell>
      <PageTitle kicker="Parent view">Points</PageTitle>
      <section className="app-card points-balance-card">
        <div>
          <h2>Current balance</h2>
          <strong className="points-balance">{ready ? balance : '—'} pts</strong>
          <p className="muted">Earned {earned} · Redeemed {redeemed}</p>
        </div>
        <button className="btn btn-primary" type="button" onClick={() => setDialogOpen(true)}>Redeem points</button>
      </section>
      <section className="app-card">
        <h2>History</h2>
        {fullLedger.length === 0 ? <div className="state">No point activity yet.</div> : fullLedger.map((e) => (
          <div className="task-row" key={e.id}>
            <div className="task-meta">
              <strong>{ledgerKindLabel(e.kind)}</strong>
              <small>{e.date}{e.note ? ` · ${e.note}` : ''}</small>
            </div>
            <strong>{e.points > 0 ? `+${e.points}` : e.points}</strong>
          </div>
        ))}
      </section>

      {dialogOpen && (
        <div className="redeem-dialog" role="dialog" aria-modal="true" aria-labelledby="redeem-title"
             onClick={(e) => { if (e.target === e.currentTarget) setDialogOpen(false); }}>
          <div className="redeem-dialog-card">
            <h2 id="redeem-title">Redeem points</h2>
            <p className="muted">This deducts points from the balance. Redemption cannot be undone.</p>
            <div className="field">
              <label htmlFor="amount">Points to redeem</label>
              <input id="amount" type="number" min="1" inputMode="numeric"
                     value={amount} onChange={(e) => { setAmount(e.target.value); setError(''); }} />
            </div>
            <div className="field">
              <label htmlFor="note">Note (optional)</label>
              <textarea id="note" maxLength={100} rows={3} value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Describe the reward" />
            </div>
            <div className="state">
              Before balance {balance} · After balance {Math.max(0, balance - (Number(amount) || 0))}
            </div>
            {error && <p className="form-error" role="alert">{error}</p>}
            <div className="redeem-dialog-actions">
              <button className="btn btn-outline" type="button" onClick={() => setDialogOpen(false)}>Cancel</button>
              <button className="btn btn-primary" type="button" onClick={confirmRedeem}>Confirm</button>
            </div>
          </div>
        </div>
      )}
    </ParentShell>
  );
}
