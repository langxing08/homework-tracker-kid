'use client';

import { useCallback, useEffect, useState } from 'react';
import { ParentShell } from '@/components/parent-shell';
import { ChildSwitcher } from '@/components/child-switcher';
import { useTasks } from '@/lib/use-tasks';
import { fetchPoints, redeemApi, type ApiLedgerEntry } from '@/lib/api-client';
import { fmtDayLabel } from '@/lib/progress';
import { ptToday } from '@/lib/tz';

const KIND_ICON: Record<string, string> = {
  task: '✓',
  star: '❀',
  streak: '🔥',
  weekly: '🏆',
  redeem: '🎁',
};

const KIND_LABEL: Record<string, string> = {
  task: 'Task completed',
  star: 'Star from parent',
  streak: '3-day streak bonus',
  weekly: 'Weekly all-done bonus',
  redeem: 'Redeemed by parent',
};

export default function Points() {
  const { ready, childId } = useTasks();
  const [rows, setRows] = useState<ApiLedgerEntry[]>([]);
  const [balance, setBalance] = useState<number | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const today = ptToday();

  const load = useCallback(async (cid: string) => {
    try {
      const d = await fetchPoints(cid);
      setRows(d.rows);
      setBalance(d.balance);
    } catch { /* keep last */ }
  }, []);

  useEffect(() => {
    if (childId) void load(childId);
  }, [childId, load]);

  async function confirmRedeem() {
    if (!childId) return;
    const n = Number(amount);
    if (!Number.isInteger(n) || n <= 0) { setError('Enter a whole number of 1 or more.'); return; }
    if (balance !== null && n > balance) { setError(`Not enough points. Balance is ${balance}.`); return; }
    setBusy(true);
    try {
      const d = await redeemApi(childId, n, note);
      setBalance(d.balance);
      setDialogOpen(false);
      setAmount(''); setNote(''); setError('');
      await load(childId);
    } catch (e) {
      const code = e instanceof Error ? e.message : '';
      if (code === 'read_only') { setError('Your subscription has ended — redeeming is paused. Subscribe to keep the rewards going.'); return; }
      setError(code === 'insufficient_balance' ? `Not enough points. Balance is ${balance}.` : 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <ParentShell>
      <ChildSwitcher />
      <div className="pg-body">

      <section className="app-card points-balance-card">
        <div>
          <h2>Current balance</h2>
          <strong className="points-balance">{ready && balance !== null ? balance : '—'} pts</strong>
        </div>
        <button className="btn btn-primary" type="button" onClick={() => setDialogOpen(true)}>Redeem points</button>
      </section>

      <section className="app-card">
        <h2>History</h2>
        {rows.length === 0 ? <div className="state">No point activity yet.</div> : rows.map((e) => (
          <div className="task-row" key={e.id}>
            <div className="task-meta">
              <strong><span className="pts-icon" aria-hidden="true">{KIND_ICON[e.kind]}</span> {KIND_LABEL[e.kind] ?? e.kind}</strong>
              <small>{e.date === today ? 'Today' : fmtDayLabel(e.date)}{e.note ? ` · ${e.note}` : ''}</small>
            </div>
            <strong className={e.points > 0 ? 'pts-earn' : 'pts-spend'}>{e.points > 0 ? `+${e.points}` : e.points}</strong>
          </div>
        ))}
      </section>
      </div>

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
            {amount && !error && (
              <p className="redeem-preview">New balance: {(balance ?? 0) - (Number(amount) || 0)} pts</p>
            )}
            {error && <p className="form-error" role="alert">{error}</p>}
            <div className="redeem-dialog-actions">
              <button className="btn btn-outline" type="button" onClick={() => setDialogOpen(false)}>Cancel</button>
              <button className="btn btn-primary" type="button" onClick={confirmRedeem} disabled={busy}>Confirm</button>
            </div>
          </div>
        </div>
      )}
    </ParentShell>
  );
}
