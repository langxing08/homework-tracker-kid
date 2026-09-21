'use client';

import { useEffect, useMemo, useState } from 'react';
import { ParentShell } from '@/components/parent-shell';
import { ChildSwitcher } from '@/components/child-switcher';
import { useTasks } from '@/lib/use-tasks';
import {
  earnLedger, flatLedger, ledgerKindLabel, loadRedemptions, saveRedemptions,
  loadStarsSafe, type LedgerEntry,
} from '@/lib/points-ledger';
import { fmtDayLabel } from '@/lib/progress';

const KIND_ICON: Record<string, string> = {
  task: '✓',
  star: '❀',
  streak: '🔥',
  weekly: '🏆',
  redeem: '🎁',
};

export default function Points() {
  const { tasks, ready } = useTasks();
  const [redemptions, setRedemptions] = useState<LedgerEntry[]>([]);
  const [stars, setStars] = useState<Record<string, string>>({});
  const [dialogOpen, setDialogOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  useEffect(() => {
    setRedemptions(loadRedemptions(window.localStorage));
    setStars(loadStarsSafe());
  }, []);

  const earn = useMemo(() => earnLedger(tasks, stars, today), [tasks, stars, today]);
  const { rows, balance } = useMemo(() => flatLedger(earn, redemptions), [earn, redemptions]);

  function confirmRedeem() {
    const n = Number(amount);
    if (!Number.isInteger(n) || n <= 0) { setError('Enter a whole number of 1 or more.'); return; }
    if (n > balance) { setError(`Not enough points. Balance is ${balance}.`); return; }
    const entry: LedgerEntry = {
      id: `redeem-${Date.now()}`,
      date: today,
      kind: 'redeem',
      points: -n,
      note: note.trim().slice(0, 100),
    };
    const next = [...redemptions, entry];
    setRedemptions(next);
    saveRedemptions(window.localStorage, next);
    setDialogOpen(false);
    setAmount(''); setNote(''); setError('');
  }

  return (
    <ParentShell>
      <div className="pg-head">
        <div>
          <p className="kicker">Parent view</p>
          <h1 className="page-title">Points</h1>
        </div>
        <ChildSwitcher />
      </div>

      <section className="app-card points-balance-card">
        <div>
          <h2>Current balance</h2>
          <strong className="points-balance">{ready ? balance : '—'} pts</strong>
        </div>
        <button className="btn btn-primary" type="button" onClick={() => setDialogOpen(true)}>Redeem points</button>
      </section>

      <section className="app-card">
        <h2>History</h2>
        {rows.length === 0 ? <div className="state">No point activity yet.</div> : rows.map((e) => (
          <div className="task-row" key={e.id}>
            <div className="task-meta">
              <strong><span className="pts-icon" aria-hidden="true">{KIND_ICON[e.kind]}</span> {ledgerKindLabel(e.kind)}</strong>
              <small>{e.date === today ? 'Today' : fmtDayLabel(e.date)}{e.note ? ` · ${e.note}` : ''}</small>
            </div>
            <strong className={e.points > 0 ? 'pts-earn' : 'pts-spend'}>{e.points > 0 ? `+${e.points}` : e.points}</strong>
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
