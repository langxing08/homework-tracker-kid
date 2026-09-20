'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ParentShell, PageTitle } from '@/components/parent-shell';

const CHILD_STORAGE_KEY = 'homework-tracker:child-profile:v1';
const EMOJI = ['🌟', '🐳', '🚀', '🌈', '🦊', '🐨'];

export default function Settings() {
  const [nickname, setNickname] = useState('My Child');
  const [avatar, setAvatar] = useState('🌟');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CHILD_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.nickname) setNickname(parsed.nickname);
        if (parsed.avatar) setAvatar(parsed.avatar);
      }
    } catch { /* keep defaults */ }
  }, []);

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
          <p className="muted">Free trial status, plan choice, and PayPal billing.</p>
          <Link className="btn btn-outline" href="/app/subscription">Manage subscription</Link>
        </section>
      </div>
    </ParentShell>
  );
}
