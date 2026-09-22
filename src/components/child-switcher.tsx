'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ACTIVE_CHILD_EVENT, useWorkspace } from '@/lib/children';

/** Header pill: switches the active child. Real switch — all pages follow via ACTIVE_CHILD_EVENT. */
export function ChildSwitcher() {
  const { children: list, active, setActive, authenticated, loading } = useWorkspace();
  const [open, setOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    function onChange() { router.refresh(); }
    window.addEventListener(ACTIVE_CHILD_EVENT, onChange);
    return () => window.removeEventListener(ACTIVE_CHILD_EVENT, onChange);
  }, [router]);

  if (loading) return null;
  if (authenticated === false) return null;
  // single-child families have nothing to switch — hide the pill entirely
  if (!active || list.length < 2) return null;

  function pick(id: string) {
    setActive(id);
    setOpen(false);
    router.refresh();
  }

  return (
    <div className="pg-head pg-head-switch-only">
      <div className="pg-child-switcher">
      <button type="button" className="pg-child-pill" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="pg-child-avatar" aria-hidden="true">{active.avatar}</span>
        <span className="pg-child-name">{active.nickname}</span>
        <span className="pg-child-caret" aria-hidden="true">▾</span>
      </button>
      {open && (
        <>
          <button type="button" className="pg-child-backdrop" aria-label="Close" onClick={() => setOpen(false)} />
          <ul className="pg-child-menu" role="listbox" aria-label="Children">
            {list.map((c) => (
              <li key={c.id} role="option" aria-selected={c.id === active.id}>
                <button type="button" className={c.id === active.id ? 'is-active' : ''} onClick={() => pick(c.id)}>
                  <span aria-hidden="true">{c.avatar}</span> {c.nickname}
                </button>
              </li>
            ))}
            <li className="pg-child-manage"><a href="/app/settings">Manage children →</a></li>
          </ul>
        </>
      )}
      </div>
    </div>
  );
}
