'use client';

const SUPPORT_EMAIL = 'support@homework-kid.online';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ParentShell } from '@/components/parent-shell';
import { CHILD_EMOJI, useWorkspace, type Child } from '@/lib/children';
import { fetchEntryUrl, regenerateEntryUrl, regeneratePin, fetchSubscription, cancelSubscriptionApi, type SubscriptionInfo } from '@/lib/api-client';

type DialogState =
  | { mode: 'closed' }
  | { mode: 'edit'; child: Child }
  | { mode: 'add' }
  | { mode: 'delete'; child: Child }
  | { mode: 'limit' }
  | { mode: 'cancel-sub' };

export default function Settings() {
  const { children: list, active, addChild, editChild, removeChild, loading, refresh } = useWorkspace();
  const [copied, setCopied] = useState(false);
  const [dialog, setDialog] = useState<DialogState>({ mode: 'closed' });
  const [nickname, setNickname] = useState('');
  const [avatar, setAvatar] = useState('🌟');
  const [formError, setFormError] = useState<React.ReactNode>('');
  const [entryUrl, setEntryUrl] = useState('');
  const [pinBusy, setPinBusy] = useState<string | null>(null);
  const [sub, setSub] = useState<SubscriptionInfo | null>(null);
  const [cancelBusy, setCancelBusy] = useState(false);
  const [cancelError, setCancelError] = useState('');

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
    navigator.clipboard?.writeText(url).catch(() => { /* clipboard unavailable */ });
    setCopied(true);
  }

  useEffect(() => {
    if (dialog.mode === 'closed') return;
    function onKey(e: KeyboardEvent) { if (e.key === 'Escape') setDialog({ mode: 'closed' }); }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dialog.mode]);

  const planRow = useMemo(() => (
    <div className="set-plan-row">
      <span className="set-plan-label">Current plan:</span>
      <strong className="set-plan-name">
        {sub ? (sub.tier === 'plus' ? 'Plus' : sub.tier === 'basic' ? 'Basic' : 'Free') : '…'}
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
        {sub && sub.tier === 'free' ? (
          <>
            {planRow}
            <p className="muted" style={{ marginTop: 8, fontSize: 14 }}>
              Free trial{sub.trialEndsAt ? ` ends ${sub.trialEndsAt.slice(0, 10)}` : ''}. Subscribe to keep the app running after the trial.
            </p>
          </>
        ) : (
          <>
            {planRow}
            <div className="set-sub-meta" style={{ marginTop: 8, fontSize: 14, display: 'grid', gap: 4 }}>
              <span>
                {sub?.plan === 'annual' ? 'Billed annually' : 'Billed monthly'}
                {sub?.periodStart ? ` · Subscribed since ${sub.periodStart.slice(0, 10)}` : ''}
              </span>
              <span>
                {sub?.status === 'cancel_at_period_end'
                  ? `Expires ${sub?.currentPeriodEnd?.slice(0, 10) ?? ''} — no further charges`
                  : `Next charge ${sub?.currentPeriodEnd?.slice(0, 10) ?? ''}`}
              </span>
            </div>
            <div className="set-autorenew-row" style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 14 }}>
              <button
                type="button"
                role="switch"
                aria-checked={sub?.status !== 'cancel_at_period_end'}
                disabled={sub?.status === 'expired' || sub?.status === 'cancel_at_period_end'}
                onClick={() => setDialog({ mode: 'cancel-sub' })}
                style={{
                  width: 44, height: 24, borderRadius: 12, border: 'none', cursor: 'pointer', position: 'relative',
                  background: sub?.status === 'cancel_at_period_end' ? '#cccccc' : 'var(--hearth-primary, #e85d75)',
                  transition: 'background .2s',
                }}
              >
                <span style={{
                  position: 'absolute', top: 2, left: sub?.status === 'cancel_at_period_end' ? 2 : 22,
                  width: 20, height: 20, borderRadius: '50%', background: '#fff', transition: 'left .2s',
                }} />
              </button>
              <span style={{ fontSize: 14 }}>Automatic renewal {sub?.status === 'cancel_at_period_end' ? 'off' : 'on'}</span>
            </div>
            {sub?.status === 'cancel_at_period_end' && (
              <p className="muted" style={{ marginTop: 8, fontSize: 13 }}>
                To subscribe again, choose a plan after it ends.
              </p>
            )}
            {Array.isArray(sub?.history) && sub.history.length > 0 && (
              <div className="set-sub-history" style={{ marginTop: 16 }}>
                <h3 style={{ fontSize: 14, marginBottom: 6 }}>History</h3>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 6 }}>
                  {sub.history.map((h) => (
                    <li key={h.id} className="muted" style={{ fontSize: 13, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <span>{h.createdAt.slice(0, 10)}</span>
                      <span>
                        {h.tier === 'plus' ? 'Plus' : 'Basic'}{h.plan ? ` (${h.plan})` : ''}
                        {' — '}{h.note}
                        {h.periodEnd ? ` · until ${h.periodEnd.slice(0, 10)}` : ''}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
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
                <h2 id="child-dialog-title">Turn off automatic renewal?</h2>
                <p className="set-delete-warn">
                  Your plan stays active until {(sub?.currentPeriodEnd ?? '').slice(0, 10)} — no service interruption. After that date you will not be charged again, and the app becomes read-only until you subscribe again.
                </p>
                {cancelError && <p className="form-error" role="alert">{cancelError}</p>}
                <div className="redeem-dialog-actions">
                  <button className="btn btn-outline" type="button" onClick={() => void confirmCancelAutoRenew()} disabled={cancelBusy}>
                    Cancel auto-renew
                  </button>
                  <button className="btn btn-primary" type="button" autoFocus onClick={() => setDialog({ mode: 'closed' })}>
                    {cancelBusy ? 'Turning off…' : 'Keep auto-renewing'}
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
