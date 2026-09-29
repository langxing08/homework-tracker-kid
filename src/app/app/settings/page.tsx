'use client';

const SUPPORT_EMAIL = 'support@homework-kid.online';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ParentShell } from '@/components/parent-shell';
import { CHILD_EMOJI, useWorkspace, type Child } from '@/lib/children';
import { fetchEntryUrl, regenerateEntryUrl, regeneratePin, fetchSubscription, cancelSubscriptionApi, resubscribeApi, refundQuoteApi, refundExecuteApi, type SubscriptionInfo, type RefundQuoteInfo } from '@/lib/api-client';

type DialogState =
  | { mode: 'closed' }
  | { mode: 'edit'; child: Child }
  | { mode: 'add' }
  | { mode: 'delete'; child: Child }
  | { mode: 'limit' }
  | { mode: 'cancel-sub' }
  | { mode: 'refund' };

export default function Settings() {
  const { children: list, active, addChild, editChild, removeChild, loading, refresh } = useWorkspace();
  const [copied, setCopied] = useState(false);
  const [dialog, setDialog] = useState<DialogState>({ mode: 'closed' });
  const [resubBusy, setResubBusy] = useState(false);
  const [resubError, setResubError] = useState(false);

  async function resubscribe() {
    if (resubBusy) return;
    setResubBusy(true); setResubError(false);
    try {
      const r = await resubscribeApi();
      if ('approveUrl' in r && r.approveUrl) { window.location.href = r.approveUrl; return; }
      setResubError(true); setResubBusy(false);
    } catch { setResubError(true); setResubBusy(false); }
  }
  const [nickname, setNickname] = useState('');
  const [avatar, setAvatar] = useState('🌟');
  const [formError, setFormError] = useState<React.ReactNode>('');
  const [entryUrl, setEntryUrl] = useState('');
  const [pinBusy, setPinBusy] = useState<string | null>(null);
  const [sub, setSub] = useState<SubscriptionInfo | null>(null);
  const [cancelBusy, setCancelBusy] = useState(false);
  const [cancelError, setCancelError] = useState('');
  const [refundQuote, setRefundQuote] = useState<RefundQuoteInfo | null>(null);
  const [refundBusy, setRefundBusy] = useState(false);
  const [refundError, setRefundError] = useState('');
  const [refunded, setRefunded] = useState<string | null>(null);

  async function confirmRefund() {
    setRefundBusy(true); setRefundError('');
    try {
      const r = await refundExecuteApi();
      if (!('ok' in r)) throw new Error(r.error);
      setRefunded(r.refundAmount);
      const fresh = await fetchSubscription();
      setSub(fresh);
    } catch {
      setRefundError('Could not process the refund right now. Please try again or email support.');
    } finally { setRefundBusy(false); }
  }

  async function confirmCancelAutoRenew() {
    setCancelBusy(true); setCancelError('');
    try {
      await cancelSubscriptionApi();
      const fresh = await fetchSubscription();
      setSub(fresh);
      setDialog({ mode: 'closed' });
    } catch {
      setCancelError('Could not cancel right now. Please try again, or manage it in your PayPal account.');
    } finally { setCancelBusy(false); }
  }

  useEffect(() => {
    void fetchEntryUrl().then((r) => setEntryUrl(r.entryUrl ?? '')).catch(() => setEntryUrl(''));
    void fetchSubscription().then(setSub).catch(() => setSub(null));
  }, []);

  // refund eligibility only matters for a fresh paid subscription (design/08 §4)
  useEffect(() => {
    if (sub && sub.tier !== 'free' && sub.status !== 'trialing' && sub.status !== 'cancel_at_period_end' && sub.status !== 'expired') {
      void refundQuoteApi().then(setRefundQuote).catch(() => setRefundQuote(null));
    } else {
      setRefundQuote(null);
    }
  }, [sub?.tier, sub?.status]);

  useEffect(() => { if (!copied) return; const t = setTimeout(() => setCopied(false), 1500); return () => clearTimeout(t); }, [copied]);

  const limit = sub?.tier === 'plus' ? 5 : sub?.tier === 'basic' ? 2 : 1; // free=1, basic=2, plus=5 (server enforces)
  const atLimit = list.length >= limit;

  function openEdit(child: Child) {
    setNickname(child.nickname);
    setAvatar(child.avatar);
    setFormError('');
    setDialog({ mode: 'edit', child });
  }

  function openAdd() {
    if (atLimit) { setDialog({ mode: 'limit' }); return; }
    if (sub?.readOnly) { setDialog({ mode: 'limit' }); return; }
    setNickname('');
    setAvatar(CHILD_EMOJI.includes('🐳') ? '🐳' : CHILD_EMOJI[0]);
    setFormError('');
    setDialog({ mode: 'add' });
  }

  async function saveDialog() {
    const name = nickname.trim();
    if (!name) { setFormError('Give your child a nickname.'); return; }
    if (dialog.mode === 'edit') {
      await editChild(dialog.child.id, { nickname: name, avatar });
    } else if (dialog.mode === 'add') {
      const child = await addChild(name, avatar);
      if (!child) {
        setFormError(
          sub?.tier === 'plus'
            ? <>All {limit} child slots are in use — need more? Email {SUPPORT_EMAIL}.</>
            : <>Upgrade — <Link href="/#pricing">Plus supports up to 5 children →</Link></>
        );
        return;
      }
    }
    setDialog({ mode: 'closed' });
  }

  function askDelete(id: string) {
    const child = list.find((c) => c.id === id);
    if (child) setDialog({ mode: 'delete', child });
  }

  async function confirmDelete() {
    if (dialog.mode === 'delete' && dialog.child) await removeChild(dialog.child.id);
    setDialog({ mode: 'closed' });
  }

  async function newPin(id: string) {
    setPinBusy(id);
    try {
      const { pin } = await regeneratePin(id);
      // update in place — no reload, other children's PINs untouched
      await refresh();
      window.dispatchEvent(new Event('ht:active-child'));
    } catch { /* ignore */ }
    setPinBusy(null);
  }

  async function newLink() {
    try {
      const { entryUrl } = await regenerateEntryUrl();
      setEntryUrl(entryUrl);
    } catch { /* ignore */ }
  }

  function copyLink() {
    const url = entryUrl || 'https://homework-kid.online/child';
    navigator.clipboard?.writeText(url).then(() => setCopied(true)).catch(() => { /* clipboard unavailable — no false "Copied" */ });
  }

  useEffect(() => {
    if (dialog.mode === 'closed') return;
    function onKey(e: KeyboardEvent) { if (e.key === 'Escape') setDialog({ mode: 'closed' }); }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dialog.mode]);

  function fmtDate(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

const planRow = useMemo(() => (
    <div className="set-plan-row">
      <span className="set-plan-label">Current plan:</span>
      <strong className="set-plan-name">
        {sub ? (sub.tier === 'plus' ? 'Plus' : sub.tier === 'basic' ? 'Basic' : 'Free') : '…'}{sub?.plan === 'monthly' ? ' (monthly)' : sub?.plan === 'annual' ? ' (yearly)' : ''}
      </strong>
      {sub?.tier !== 'plus' && <Link className="set-upgrade-btn" href="/#pricing">Upgrade</Link>}
    </div>
  ), [sub]);

  return (
    <ParentShell>
      {/* ---------- CHILDREN ---------- */}
      <section className="app-card set-card" aria-label="Children">
        <h2>Children</h2>
        <ul className="set-child-list">
          {list.map((c) => (
            <li key={c.id} className="set-child-item">
              <span className="set-child-avatar" aria-hidden="true">{c.avatar}</span>
              <span className="set-child-name">{c.nickname}</span>
              <div className="set-row-actions">
                <button type="button" className="set-text-btn" onClick={() => openEdit(c)}>Edit</button>
                {list.length > 1 && (
                  <button type="button" className="set-text-btn set-delete" onClick={() => askDelete(c.id)}>Delete</button>
                )}
              </div>
            </li>
          ))}
        </ul>
        <div className="set-add-row">
          <button type="button" className="set-add-btn" onClick={openAdd}>+ Add child</button>
        </div>

      </section>

      {/* ---------- CHILD SIGN-IN ---------- */}
      <section className="app-card set-card" aria-label="Child sign-in">
        <h2>Child sign-in</h2>
        <p className="set-sub">Copy the link to your child’s device. Each child signs in with their own PIN.</p>
        <div className="set-link-row">
          <input className="set-link-input" readOnly value={entryUrl || 'Generating…'} aria-label="Family sign-in link" onFocus={(e) => e.currentTarget.select()} />
          <button type="button" className={`set-copy-btn ${copied ? 'is-done' : ''}`} onClick={copyLink}>{copied ? 'Copied ✓' : 'Copy link'}</button>
          <button type="button" className="set-copy-btn" onClick={() => void newLink()}>New link</button>
        </div>
        <ul className="set-pin-list">
          {list.map((c) => (
            <li key={c.id} className="set-pin-row">
              <span className="set-pin-avatar" aria-hidden="true">{c.avatar}</span>
              <span className="set-pin-name">{c.nickname}</span>
              <span className="set-pin-label">PIN</span>
              <strong className="set-pin-num">{c.pin || '—'}</strong>
              <button type="button" className="set-text-btn" disabled={pinBusy === c.id} onClick={() => void newPin(c.id)}>
                {pinBusy === c.id ? '…' : 'New PIN'}
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- SUBSCRIPTION ---------- */}
      <section className="app-card set-card" aria-label="Subscription">
        <h2>Subscription</h2>
        {sub && (sub.tier === 'free' || sub.status === 'trialing') ? (
          <>
            {planRow}
            {sub.trialEndsAt && (
              <p className="set-sub-note">
                Free trial ends {fmtDate(sub.trialEndsAt)}.
              </p>
            )}
          </>
        ) : sub?.status === 'cancel_at_period_end' ? (
          <>
            {planRow}
            <p className="set-sub-note">Expires {fmtDate(sub.currentPeriodEnd)} — no further charges.</p>
            <button type="button" className="set-resubscribe-btn" onClick={() => void resubscribe()} disabled={resubBusy}>{resubBusy ? 'Resubscribing…' : 'Resubscribe →'}</button>
            {resubError && <p className="set-sub-note">Something went wrong. Please try again.</p>}
          </>
        ) : refundQuote?.eligible ? (
          <>
            {planRow}
            {sub?.currentPeriodEnd && (
              <p className="set-sub-note">Auto-renews on {fmtDate(sub.currentPeriodEnd)}.</p>
            )}
            {refunded ? (
              <p className="set-sub-note">Refund of ${refunded} issued. Your account is now on the free plan.</p>
            ) : (
              <button type="button" className="set-autorenew-link" onClick={() => setDialog({ mode: 'refund' })}>
                Request a refund
              </button>
            )}
          </>
        ) : (
          <>
            {planRow}
            {sub?.currentPeriodEnd && (
              <p className="set-sub-note">Auto-renews on {fmtDate(sub.currentPeriodEnd)}.</p>
            )}
            <button type="button" className="set-autorenew-link" onClick={() => setDialog({ mode: 'cancel-sub' })}>
              Turn off auto-renew
            </button>
          </>
        )}
      </section>

      {/* ---------- EDIT / ADD / DELETE DIALOG ---------- */}
      {dialog.mode !== 'closed' && (
        <div className="redeem-dialog" role="dialog" aria-modal="true"
             aria-labelledby="child-dialog-title"
             onClick={(e) => { if (e.target === e.currentTarget) setDialog({ mode: 'closed' }); }}>
          <div className="redeem-dialog-card">
            {dialog.mode === 'delete' ? (
              <>
                <h2 id="child-dialog-title">Delete {dialog.child.nickname}?</h2>
                <p className="set-delete-warn">All of {dialog.child.nickname}’s tasks, progress and points will be deleted. This can’t be undone.</p>
                <div className="redeem-dialog-actions">
                  <button className="btn btn-outline" type="button" autoFocus onClick={() => setDialog({ mode: 'closed' })}>Cancel</button>
                  <button className="btn btn-danger" type="button" onClick={() => void confirmDelete()}>Delete</button>
                </div>
              </>
            ) : dialog.mode === 'cancel-sub' ? (
              <>
                <h2 id="child-dialog-title">Turn off auto-renew?</h2>
                <p className="set-delete-warn" style={{ fontSize: 14 }}>
                  If you turn it off, kids stop earning points and rewards, streaks pause — and no new tasks can be added after {fmtDate(sub?.currentPeriodEnd)}. Do you still want to turn it off?
                </p>
                {cancelError && <p className="form-error" role="alert">{cancelError}</p>}
                <div className="redeem-dialog-actions">
                  <button className="btn btn-outline" type="button" onClick={() => void confirmCancelAutoRenew()} disabled={cancelBusy}>
                    Turn off
                  </button>
                  <button className="btn btn-primary" type="button" autoFocus onClick={() => setDialog({ mode: 'closed' })}>
                    Keep it on
                  </button>
                </div>
              </>
            ) : dialog.mode === 'refund' ? (
              <>
                <h2 id="child-dialog-title">Request a refund</h2>
                <p className="set-delete-warn" style={{ fontSize: 14 }}>
                  You paid ${refundQuote?.paid ?? '—'} {refundQuote?.daysUsed ? `and used ${refundQuote.daysUsed} day${refundQuote.daysUsed === 1 ? '' : 's'}` : 'today'}.
                  Refund: <strong>${refundQuote?.refundAmount ?? '—'}</strong> back to your original payment method.<br />
                  Your subscription ends immediately — the app becomes read-only. This one-time refund is available within 7 days of your first payment.
                </p>
                {refundError && <p className="form-error" role="alert">{refundError}</p>}
                <div className="redeem-dialog-actions">
                  <button className="btn btn-outline" type="button" onClick={() => void confirmRefund()} disabled={refundBusy}>
                    {refundBusy ? 'Refunding…' : 'Confirm refund'}
                  </button>
                  <button className="btn btn-primary" type="button" autoFocus onClick={() => setDialog({ mode: 'closed' })}>
                    Keep my plan
                  </button>
                </div>
              </>
            ) : dialog.mode === 'limit' ? (
              <>
                <h2 id="child-dialog-title">{sub?.readOnly ? 'Subscription expired' : 'Child slots full'}</h2>
                <p className="set-delete-warn">
                  {sub?.readOnly
                    ? <>Your free trial or subscription has ended. Subscribe to keep adding children.</>
                    : sub?.tier === 'plus'
                    ? <>All 5 child slots are in use. Need more? Email {SUPPORT_EMAIL} and we&apos;ll find a solution for your family.</>
                    : <>All {limit} child {limit === 1 ? 'slot is' : 'slots are'} in use on {sub?.tier === 'basic' ? 'Basic' : 'Free'}. Upgrade — Plus supports up to 5 children.</>}
                </p>
                <div className="redeem-dialog-actions">
                  <button className="btn btn-outline" type="button" autoFocus onClick={() => setDialog({ mode: 'closed' })}>Close</button>
                  {(sub?.readOnly || sub?.tier !== 'plus') && <Link className="btn btn-primary" href="/#pricing" onClick={() => setDialog({ mode: 'closed' })}>{sub?.readOnly ? 'Subscribe →' : 'Upgrade →'}</Link>}
                </div>
              </>
            ) : (
            <>
            <h2 id="child-dialog-title">{dialog.mode === 'edit' ? 'Edit child' : 'Add child'}</h2>
            <div className="field">
              <label htmlFor="dialog-nickname">Nickname</label>
              <input id="dialog-nickname" value={nickname} maxLength={30} autoFocus
                     onChange={(e) => { setNickname(e.target.value); setFormError(''); }} />
            </div>
            <div className="field">
              <label>Avatar</label>
              <div className="set-emoji-row" role="radiogroup" aria-label="Child avatar">
                {CHILD_EMOJI.map((e) => (
                  <button key={e} type="button" role="radio" aria-checked={avatar === e}
                          className={`set-emoji ${avatar === e ? 'is-on' : ''}`} onClick={() => setAvatar(e)}>
                    {e}
                  </button>
                ))}
              </div>
            </div>
            {formError && <p className="form-error" role="alert">{formError}</p>}
            <div className="redeem-dialog-actions">
              <button className="btn btn-outline" type="button" onClick={() => setDialog({ mode: 'closed' })}>Cancel</button>
              <button className="btn btn-primary" type="button" onClick={() => void saveDialog()}>{dialog.mode === 'edit' ? 'Save' : 'Add child'}</button>
            </div>
            </>
            )}
          </div>
        </div>
      )}
    </ParentShell>
  );
}
