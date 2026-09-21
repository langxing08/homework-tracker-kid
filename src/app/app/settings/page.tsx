'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ParentShell, PageTitle } from '@/components/parent-shell';
import { loadPlan, savePlan, type Plan } from '@/lib/progress';

const CHILD_STORAGE_KEY = 'homework-tracker:child-profile:v1';
const EMOJI = ['🌟', '🐳', '🚀', '🌈', '🦊', '🐨'];

export default function Settings() {
  const [nickname, setNickname] = useState('My Child');
  const [avatar, setAvatar] = useState('🌟');
  const [saved, setSaved] = useState(false);
  const [plan, setPlan] = useState<Plan>('plus');

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CHILD_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.nickname) setNickname(parsed.nickname);
        if (parsed.avatar) setAvatar(parsed.avatar);
      }
    } catch { /* keep defaults */ }
    setPlan(loadPlan());
  }, []);

  function pickPlan(next: Plan) { setPlan(next); savePlan(next); }

  function saveProfile() {
    try {
      window.localStorage.setItem(CHILD_STORAGE_KEY, JSON.stringify({ nickname: nickname.trim() || 'My Child', avatar }));
    } catch { /* storage unavailable; keep in-memory */ }
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <ParentShell>
      <PageTitle kicker="Parent controls">Settings</PageTitle>
      <div className="dashboard-grid">
        <section className="app-card">
          <h2>Child profile</h2>
          <p className="muted">{nickname} · {avatar}</p>
          <form className="app-form" onSubmit={(e) => { e.preventDefault(); saveProfile(); }}>
            <div className="field">
              <label htmlFor="nickname">Child nickname</label>
              <input id="nickname" value={nickname} maxLength={30}
                     onChange={(e) => setNickname(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="avatar">Avatar emoji</label>
              <select id="avatar" value={avatar} onChange={(e) => setAvatar(e.target.value)}>
                {EMOJI.map((e) => <option key={e} value={e}>{e}</option>)}
              </select>
            </div>
            <button className="btn btn-primary" type="submit">Save profile</button>
            {saved && <p className="muted" role="status">Profile saved.</p>}
          </form>
        </section>
        <section className="app-card">
          <h2>Child access</h2>
          <p className="muted">The child entry is created and controlled by the parent. Real access link and PIN will be supplied by the server.</p>
          <div className="state">Access credentials are not included in mock data.</div>
        </section>
        <section className="app-card">
          <h2>Subscription</h2>
          <p className="muted" style={{ marginTop: 8 }}>Demo plan (controls Progress history range):</p>
          <div className="stack-actions" role="radiogroup" aria-label="Demo plan">
            {(['free', 'basic', 'plus'] as Plan[]).map((p2) => (
              <button key={p2} type="button" role="radio" aria-checked={plan === p2}
                className={`btn ${plan === p2 ? 'btn-primary' : ''}`}
                onClick={() => pickPlan(p2)}
                style={{ textTransform: 'capitalize' }}>
                {p2} — {p2 === 'free' ? '7 days history' : p2 === 'basic' ? '4 weeks' : 'full history'}
              </button>
            ))}
          </div>
          <p className="muted">Free trial status, plan choice, and PayPal billing.</p>
          <Link className="btn btn-outline" href="/app/subscription">Manage subscription</Link>
        </section>
      </div>
    </ParentShell>
  );
}
