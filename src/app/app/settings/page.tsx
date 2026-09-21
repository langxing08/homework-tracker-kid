'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ParentShell } from '@/components/parent-shell';
import { loadPlan, type Plan } from '@/lib/plan';
import {
  ACTIVE_CHILD_EVENT, CHILD_EMOJI, CHILD_LIMITS, addChild, ensureFamilyStore, readFamily, setActiveChild, updateChild,
  type Child,
} from '@/lib/children';

const PLAN_PRICE: Record<Plan, string> = { free: 'Free', basic: '$99/year', plus: '$199/year' };

export default function Settings() {
  const [list, setList] = useState<Child[]>([]);
  const [active, setActive] = useState<Child | null>(null);
  const [plan, setPlan] = useState<Plan>('plus');
  const [nickname, setNickname] = useState('');
  const [avatar, setAvatar] = useState('🌟');
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [adding, setAdding] = useState(false);
  const [newNickname, setNewNickname] = useState('');
  const [newAvatar, setNewAvatar] = useState('🐳');
  const [addError, setAddError] = useState('');
  const [entryUrl, setEntryUrl] = useState('');

  useEffect(() => {
    setPlan(loadPlan());
    setEntryUrl(`${window.location.origin}/child`);
    ensureFamilyStore(window.localStorage);
    function load() {
      const store = readFamily(window.localStorage);
      if (!store) return;
      setList(store.list);
      const cur = store.list.find((c) => c.id === store.activeId) ?? store.list[0];
      setActive(cur);
      setNickname(cur.nickname);
      setAvatar(cur.avatar);
    }
    load();
    window.addEventListener(ACTIVE_CHILD_EVENT, load);
    return () => window.removeEventListener(ACTIVE_CHILD_EVENT, load);
  }, []);

  useEffect(() => { if (!saved) return; const t = setTimeout(() => setSaved(false), 1500); return () => clearTimeout(t); }, [saved]);
  useEffect(() => { if (!copied) return; const t = setTimeout(() => setCopied(false), 1500); return () => clearTimeout(t); }, [copied]);

  const limit = CHILD_LIMITS[plan];
  const atLimit = list.length >= limit;

  function saveProfile() {
    if (!active) return;
    updateChild(window.localStorage, active.id, { nickname, avatar });
    setSaved(true);
  }

  function pick(id: string) {
    setActiveChild(window.localStorage, id);
  }

  function copyLink() {
    const url = entryUrl || 'https://homework-kid.online/child';
    navigator.clipboard?.writeText(url).catch(() => { /* clipboard unavailable */ });
    setCopied(true);
  }

  function submitAdd() {
    const name = newNickname.trim();
    if (!name) { setAddError('Give your child a nickname.'); return; }
    const child = addChild(window.localStorage, plan, name, newAvatar);
    if (!child) { setAddError(`Plan limit reached (${limit}).`); return; }
    setAdding(false); setNewNickname(''); setAddError('');
  }

  const planRow = useMemo(() => {
    if (!active) return null;
    return (
      <div className="set-plan-row">
        <span className="set-plan-label">Current plan</span>
        <strong className="set-plan-name">{plan === 'free' ? 'Free' : plan === 'basic' ? 'Basic' : 'Plus'}</strong>
        <span className="set-plan-price">{PLAN_PRICE[plan] === 'Free' ? '' : `· ${PLAN_PRICE[plan]}`}</span>
        {plan !== 'plus' && <Link className="set-upgrade-btn" href="/#pricing">Upgrade</Link>}
      </div>
    );
  }, [plan, active]);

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
              <li key={c.id}>
                <button type="button" className={`set-child-row ${isCur ? 'is-current' : ''}`} aria-pressed={isCur} onClick={() => pick(c.id)}>
                  <span className="set-child-avatar" aria-hidden="true">{c.avatar}</span>
                  <span className="set-child-name">{c.nickname}</span>
                  {isCur && <span className="set-current-tag">Current</span>}
                </button>
              </li>
            );
          })}
        </ul>
        {atLimit ? (
          <Link className="set-add-upgrade" href="/#pricing">Upgrade to add more →</Link>
        ) : adding ? (
          <form className="set-add-form" onSubmit={(e) => { e.preventDefault(); submitAdd(); }}>
            <div className="field">
              <label htmlFor="new-nickname">Nickname</label>
              <input id="new-nickname" value={newNickname} maxLength={30} onChange={(e) => { setNewNickname(e.target.value); setAddError(''); }} placeholder="New child's nickname" />
            </div>
            <div className="field">
              <label>Avatar</label>
              <div className="set-emoji-row" role="radiogroup" aria-label="New child avatar">
                {CHILD_EMOJI.map((e) => (
                  <button key={e} type="button" role="radio" aria-checked={newAvatar === e}
                          className={`set-emoji ${newAvatar === e ? 'is-on' : ''}`} onClick={() => setNewAvatar(e)}>
                    {e}
                  </button>
                ))}
              </div>
            </div>
            {addError && <p className="form-error" role="alert">{addError}</p>}
            <div className="set-add-actions">
              <button type="button" className="btn btn-outline" onClick={() => { setAdding(false); setAddError(''); }}>Cancel</button>
              <button type="submit" className="btn btn-primary">Add child</button>
            </div>
          </form>
        ) : (
          <button type="button" className="set-add-btn" onClick={() => setAdding(true)}>+ Add child</button>
        )}

        <div className="set-divider" />
        <p className="set-field-label">Edit selected child</p>
        <div className="field">
          <label htmlFor="nickname">Nickname</label>
          <input id="nickname" value={nickname} maxLength={30} onChange={(e) => setNickname(e.target.value)} />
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
        <div className="set-save-row">
          <button type="button" className={`btn ${saved ? '' : 'btn-primary'}`} onClick={saveProfile}>{saved ? 'Saved ✓' : 'Save profile'}</button>
        </div>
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
    </ParentShell>
  );
}
