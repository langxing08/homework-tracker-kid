'use client';

import { useEffect, useState } from 'react';

const CHILD_STORAGE_KEY = 'homework-tracker:child-profile:v1';

/** Global child selector pill (demo: single child). Shown next to page titles. */
export function ChildSwitcher() {
  const [nickname, setNickname] = useState('My Child');
  const [avatar, setAvatar] = useState('🌟');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CHILD_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.nickname) setNickname(parsed.nickname);
        if (parsed.avatar) setAvatar(parsed.avatar);
      }
    } catch { /* defaults */ }
    function onStorage(e: StorageEvent) {
      if (e.key !== CHILD_STORAGE_KEY || !e.newValue) return;
      try {
        const parsed = JSON.parse(e.newValue);
        if (parsed.nickname) setNickname(parsed.nickname);
        if (parsed.avatar) setAvatar(parsed.avatar);
      } catch { /* ignore */ }
    }
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return (
    <div className="pg-child-switcher">
      <button type="button" className="pg-child-pill" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="pg-child-avatar" aria-hidden="true">{avatar}</span>
        <span className="pg-child-name">{nickname}</span>
        <span className="pg-child-caret" aria-hidden="true">▾</span>
      </button>
      {open && (
        <ul className="pg-child-menu" role="listbox" aria-label="Children">
          <li role="option" aria-selected="true">{avatar} {nickname}</li>
          <li role="option" className="pg-child-add">＋ Add child <small className="muted">(soon)</small></li>
        </ul>
      )}
    </div>
  );
}
