'use client';

/**
 * Workspace data hook: children + active child selection, backed by the API.
 * Replaces the localStorage family store (demo seeding removed per handoff §3).
 */

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  ApiError, createChild, deleteChild, ensurePins, fetchChildren, fetchMe, updateChild,
  type ApiChild,
} from './api-client';

export type Child = { id: string; nickname: string; avatar: string; pin: string };

export const ACTIVE_CHILD_EVENT = 'ht:active-child';
export const CHILD_EMOJI = ['🌟', '🐳', '🚀', '🌈', '🦊', '🐨'];
const ACTIVE_KEY = 'homework-tracker:active-child:v1';

interface WorkspaceState {
  loading: boolean;
  authenticated: boolean | null;
  children: Child[];
  active: Child | null;
  setActive: (id: string) => void;
  addChild: (nickname: string, avatar: string) => Promise<Child | null>;
  editChild: (id: string, patch: { nickname?: string; avatar?: string }) => Promise<boolean>;
  removeChild: (id: string) => Promise<boolean>;
  refresh: () => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceState | null>(null);

export function WorkspaceProvider({ children: _children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [list, setList] = useState<Child[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const me = await fetchMe();
      setAuthenticated(me.authenticated);
      if (!me.authenticated) { setList([]); setActiveId(null); return; }
      const { children } = await fetchChildren();
      // one-time bootstrap: only when a child has no PIN yet (Phase 1 backfill)
      if (children.some((c) => !c.pin)) await ensurePins().catch(() => null);
      const fresh = children.some((c) => !c.pin) ? await fetchChildren() : { children };
      const mapped: Child[] = fresh.children.map((c) => ({ id: c.id, nickname: c.nickname, avatar: c.avatar, pin: c.pin }));
      setList(mapped);
      setActiveId((prev) => {
        const stored = typeof window !== 'undefined' ? window.localStorage.getItem(ACTIVE_KEY) : null;
        const pick = mapped.find((c) => c.id === (prev ?? stored))?.id ?? mapped[0]?.id ?? null;
        return pick;
      });
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) setAuthenticated(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const setActive = useCallback((id: string) => {
    setActiveId(id);
    try { window.localStorage.setItem(ACTIVE_KEY, id); } catch { /* ignore */ }
    window.dispatchEvent(new Event(ACTIVE_CHILD_EVENT));
  }, []);

  const addChild = useCallback(async (nickname: string, avatar: string) => {
    try {
      const { child } = await createChild(nickname, avatar);
      const mapped: Child = { id: child.id, nickname: child.nickname, avatar: child.avatar, pin: child.pin };
      setList((prev) => [...prev, mapped]);
      return mapped;
    } catch { return null; }
  }, []);

  const editChild = useCallback(async (id: string, patch: { nickname?: string; avatar?: string }) => {
    try {
      await updateChild(id, patch);
      setList((prev) => prev.map((c) => c.id === id ? { ...c, ...patch, pin: c.pin } : c));
      window.dispatchEvent(new Event(ACTIVE_CHILD_EVENT));
      return true;
    } catch { return false; }
  }, []);

  const removeChild = useCallback(async (id: string) => {
    try {
      await deleteChild(id);
      setList((prev) => prev.filter((c) => c.id !== id));
      setActiveId((prev) => prev === id ? null : prev);
      window.dispatchEvent(new Event(ACTIVE_CHILD_EVENT));
      return true;
    } catch { return false; }
  }, []);

  const active = list.find((c) => c.id === activeId) ?? list[0] ?? null;

  return (
    <WorkspaceContext.Provider value={{ loading, authenticated, children: list, active, setActive, addChild, editChild, removeChild, refresh: load }}>
      {_children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace(): WorkspaceState {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be used inside WorkspaceProvider');
  return ctx;
}

/** Legacy shim: components still importing from children.ts keep working. */
export function childLimitReached(plan: 'free' | 'basic' | 'plus', count: number) {
  const limits = { free: 1, basic: 2, plus: 5 } as const;
  return count >= limits[plan];
}

// ---- legacy localStorage shims (stars / reminders / redemptions remain local until Phase 3) ----

interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const FAMILY_KEY = 'homework-tracker:family:v1';

function legacyFamily(storage: StorageLike): { children: { id: string; nickname: string; avatar: string }[] } {
  try {
    return JSON.parse(storage.getItem(FAMILY_KEY) ?? '') ?? { children: [] };
  } catch {
    return { children: [] };
  }
}

export function activeChild(storage: StorageLike): { id: string; nickname: string; avatar: string } {
  const fam = legacyFamily(storage);
  const id = storage.getItem(ACTIVE_KEY) ?? fam.children[0]?.id ?? '';
  return fam.children.find((c) => c.id === id) ?? fam.children[0] ?? { id: '', nickname: '', avatar: '' };
}

export function childByToken(storage: StorageLike, _token: string): { id: string; nickname: string; avatar: string } | null {
  void _token;
  return activeChild(storage);
}

export const redeemKey = (childId: string) => `homework-tracker:redeem:${childId}:v1`;
export const starsKey = (childId: string) => `homework-tracker:stars:${childId}:v1`;
export const reminderKey = (childId: string) => `homework-tracker:reminder:${childId}:v1`;
