'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ParentShell } from '@/components/parent-shell';
import { loadPlan, type Plan } from '@/lib/plan';
import {
  ACTIVE_CHILD_EVENT, CHILD_EMOJI, CHILD_LIMITS, addChild, ensureFamilyStore, readFamily,
  removeChild, setActiveChild, updateChild, type Child,
} from '@/lib/children';

const PLAN_PRICE: Record<Plan, string> = { free: 'Free', basic: '$99/year', plus: '$199/year' };

type DialogState =
  | { mode: 'closed' }
  | { mode: 'edit'; child: Child }
  | { mode: 'add' };

export default function Settings() {
  const [list, setList] = useState<Child[]>([]);
  const [active, setActive] = useState<Child | null>(null);
  const [plan, setPlan] = useState<Plan>('plus');
  const [copied, setCopied] = useState(false);
  const [dialog, setDialog] = useState<DialogState>({ mode: 'closed' });
  const [nickname, setNickname] = useState('');
  const [avatar, setAvatar] = useState('🌟');
  const [formError, setFormError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [entryUrl, setEntryUrl] = useState('');
  const confirmTimer = useRef<number | null>(null);

  useEffect(() => {
    setPlan(loadPlan());
    setEntryUrl(`${window.location.origin}/child`);
    ensureFamilyStore(window.localStorage);
    function load() {
      const store = readFamily(window.localStorage);
      if (!store) return;
      setList(store.list);
      setActive(store.list.find((c) => c.id === store.activeId) ?? store.list[0]);
    }
    load();
    window.addEventListener(ACTIVE_CHILD_EVENT, load);
    return () => window.removeEventListener(ACTIVE_CHILD_EVENT, load);
  }, []);

  useEffect(() => { if (!copied) return; const t = setTimeout(() => setCopied(false), 1500); return () => clearTimeout(t); }, [copied]);
  useEffect(() => { if (!confirmDeleteId) return; const t = setTimeout(() => setConfirmDeleteId(null), 3000); return () => clearTimeout(t); }, [confirmDeleteId]);

  const limit = CHILD_LIMITS[plan];
  const atLimit = list.length >= limit;

  function openEdit(child: Child) {
    setNickname(child.nickname);
    setAvatar(child.avatar);
    setFormError('');
    setDialog({ mode: 'edit', child });
  }

  function openAdd() {
    setNickname('');
    setAvatar(CHILD_EMOJI.includes('🐳') ? '🐳' : CHILD_EMOJI[0]);
    setFormError('');
    setDialog({ mode: 'add' });
  }

  function saveDialog() {
    const name = nickname.trim();
    if (!name) { setFormError('Give your child a nickname.'); return; }
    if (dialog.mode === 'edit') {
      updateChild(window.localStorage, dialog.child.id, { nickname: name, avatar });
    } else if (dialog.mode === 'add') {
      const child = addChild(window.localStorage, plan, name, avatar);
      if (!child) { setFormError(`Plan limit reached (${limit}).`); return; }
    }
    setDialog({ mode: 'closed' });
  }

  function askDelete(id: string) {
    if (confirmTimer.current) { window.clearTimeout(confirmTimer.current); confirmTimer.current = null; }
    if (confirmDeleteId === id) {
      removeChild(window.localStorage, id);
      setConfirmDeleteId(null);
      return;
    }
    setConfirmDeleteId(id);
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
      <span className="set-plan-label">Current plan</span>
      <strong className="set-plan-name">{plan === 'free' ? 'Free' : plan === 'basic' ? 'Basic' : 'Plus'}</strong>
      <span className="set-plan-price">{plan === 'free' ? '' : `· ${PLAN_PRICE[plan]}`}</span>
      {plan !== 'plus' && <Link className="set-upgrade-btn" href="/#pricing">Upgrade</Link>}
    </div>
  ), [plan]);

  return (
    <ParentShell>
      <div className="pg-head">
        <div>
          <p className="kicker">Parent settings</p>
          <h1 className="page-title">Settings</h1>
        </div>
      </div>

      {/* ---------- CHILDREN ---------- */}
      <section className="app-card set-card" aria-label="Children">
        <div className="set-card-head">
          <h2>Children</h2>
          <span className="set-count">{list.length} of {limit}</span>
        </div>
        <ul className="set-child-list">
          {list.map((c) => {
            const isCur = active?.id === c.id;
            return (
              <li key={c.id} className={`set-child-item ${isCur ? 'is-current' : ''}`}>
                <button type="button" className="set-child-row" aria-pressed={isCur} onClick={() => setActiveChild(window.localStorage, c.id)} title="Set as current">
                  <span className="set-child-avatar" aria-hidden="true">{c.avatar}</span>
                  <span className="set-child-name">{c.nickname}</span>
                  {isCur && <span className="set-current-tag">Current</span>}
                </button>
                <div className="set-row-actions">
                  <button type="button" className="set-icon-btn" aria-label={`Edit ${c.nickname}`} onClick={() => openEdit(c)}>✏️</button>
                  {list.length > 1 && (
                    <button type="button" className={`set-icon-btn set-delete ${confirmDeleteId === c.id ? 'is-confirm' : ''}`}
                            aria-label={confirmDeleteId === c.id ? `Confirm removing ${c.nickname}` : `Remove ${c.nickname}`}
                            onClick={() => askDelete(c.id)}>
                      {confirmDeleteId === c.id ? 'Delete?' : '🗑'}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        {confirmDeleteId && <p className="set-delete-hint">Removes tasks &amp; points</p>}
        {atLimit ? (
          <Link className="set-add-upgrade" href="/#pricing">Upgrade to add more →</Link>
        ) : (
          <button type="button" className="set-add-btn" onClick={openAdd}>+ Add child</button>
        )}
      </section>

      {/* ---------- CHILD SIGN-IN ---------- */}
      <section className="app-card set-card" aria-label="Child sign-in">
        <h2>Child sign-in</h2>
        <p className="set-sub">Share this link with your child to sign in on their device.</p>
        <p className="set-field-label">Child entry link</p>
        <div className="set-link-row">
          <input className="set-link-input" readOnly value={entryUrl || '…'} aria-label="Child entry link" onFocus={(e) => e.currentTarget.select()} />
          <button type="button" className={`set-copy-btn ${copied ? 'is-done' : ''}`} onClick={copyLink}>{copied ? 'Copied ✓' : 'Copy link'}</button>
        </div>
        <p className="set-field-label">Child PINs</p>
        <ul className="set-pin-list">
          {list.map((c) => (
            <li key={c.id} className="set-pin-row">
              <span className="set-pin-avatar" aria-hidden="true">{c.avatar}</span>
              <span className="set-pin-name">{c.nickname}</span>
              <span className="set-pin-label">PIN</span>
              <strong className="set-pin-num">{c.pin}</strong>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- SUBSCRIPTION ---------- */}
      <section className="app-card set-card" aria-label="Subscription">
        <h2>Subscription</h2>
        {planRow}
      </section>

      {/* ---------- EDIT / ADD DIALOG ---------- */}
      {dialog.mode !== 'closed' && (
        <div className="redeem-dialog" role="dialog" aria-modal="true"
             aria-labelledby="child-dialog-title"
             onClick={(e) => { if (e.target === e.currentTarget) setDialog({ mode: 'closed' }); }}>
          <div className="redeem-dialog-card">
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
              <button className="btn btn-primary" type="button" onClick={saveDialog}>{dialog.mode === 'edit' ? 'Save' : 'Add child'}</button>
            </div>
          </div>
        </div>
      )}
    </ParentShell>
  );
}
