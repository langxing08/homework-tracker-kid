'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ACTIVE_CHILD_EVENT, ensureFamilyStore, readFamily, setActiveChild } from '@/lib/children';

/** Header pill: switches the active child. Real switch — all pages follow via ACTIVE_CHILD_EVENT. */
export function ChildSwitcher() {
  const [list, setList] = useState<{ id: string; nickname: string; avatar: string }[]>([]);
  const [active, setActive] = useState<{ id: string; nickname: string; avatar: string } | null>(null);
  const [open, setOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    function load() {
      const store = readFamily(window.localStorage) ?? ensureFamilyStore(window.localStorage);
      if (!store) return;
      setList(store.list);
      setActive(store.list.find((c) => c.id === store.activeId) ?? store.list[0]);
    }
    load();
    window.addEventListener(ACTIVE_CHILD_EVENT, load);
    window.addEventListener('storage', load);
    return () => {
      window.removeEventListener(ACTIVE_CHILD_EVENT, load);
      window.removeEventListener('storage', load);
    };
  }, []);

  // single-child families have nothing to switch — hide the pill entirely
  if (!active || list.length < 2) return null;

  function pick(id: string) {
    setActiveChild(window.localStorage, id);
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
