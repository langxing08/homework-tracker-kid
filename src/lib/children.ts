import { child2Tasks, demoStars2, initialTasks, demoStars, demoRedemptions } from './mock-data';
import type { Task } from './tasks';
import type { Plan } from './plan';

export type Child = { id: string; nickname: string; avatar: string; pin: string };
export type FamilyStore = { list: Child[]; activeId: string };

type Store = Pick<globalThis.Storage, 'getItem' | 'setItem' | 'removeItem'>;

export const CHILDREN_STORAGE_KEY = 'homework-tracker:children:v1';
// Bump this whenever the demo dataset changes: browsers holding an older seed
// (or stale legacy data) get the fresh demo family on next open.
const DEMO_SEED_KEY = 'homework-tracker:demo-seed';
const DEMO_SEED_VERSION = '2';
export const ACTIVE_CHILD_EVENT = 'ht:active-child';
export const CHILD_EMOJI = ['🌟', '🐳', '🚀', '🌈', '🦊', '🐨'];

/** Per-plan child limits (Free 1 / Basic 2 / Plus 5 — matches pricing). */
export const CHILD_LIMITS: Record<Plan, number> = { free: 1, basic: 2, plus: 5 };

// ---- per-child storage keys -------------------------------------------------
export const TASKS_KEY = 'homework-tracker:tasks:v2';
export const STARS_KEY = 'homework-tracker:stars:v1';
export const REMINDER_KEY = 'homework-tracker:reminders:v1';
export const REDEEM_KEY = 'homework-tracker:redemptions:v1';

function scoped(base: string, childId: string) { return `${base}:${childId}`; }
export const tasksKey = (id: string) => scoped(TASKS_KEY, id);
export const starsKey = (id: string) => scoped(STARS_KEY, id);
export const reminderKey = (id: string) => scoped(REMINDER_KEY, id);
export const redeemKey = (id: string) => scoped(REDEEM_KEY, id);

function readJSON<T>(storage: Store, key: string): T | null {
  try { const raw = storage.getItem(key); return raw ? JSON.parse(raw) as T : null; } catch { return null; }
}
function writeJSON(storage: Store, key: string, value: unknown) {
  try { storage.setItem(key, JSON.stringify(value)); } catch { /* session-only */ }
}
function move(storage: Store, from: string, to: string) {
  const raw = storage.getItem(from);
  if (raw != null) { try { storage.setItem(to, raw); } catch { /* ignore */ } }
}

export function readFamily(storage: Store): FamilyStore | null {
  const store = readJSON<FamilyStore>(storage, CHILDREN_STORAGE_KEY);
  if (!store || !Array.isArray(store.list) || store.list.length === 0) return null;
  if (!store.list.some((c) => c.id === store.activeId)) store.activeId = store.list[0].id;
  return store;
}

export function writeFamily(storage: Store, store: FamilyStore) {
  writeJSON(storage, CHILDEN_KEY_FIX(store), store);
}
// serialize against the real key (helper keeps writeFamily readable)
function CHILDEN_KEY_FIX(_store: FamilyStore) { return CHILDREN_STORAGE_KEY; }

function seedDemoTasks(storage: Store, childId: string, tasks: Task[]) {
  writeJSON(storage, tasksKey(childId), tasks);
}

/**
 * Idempotent family bootstrap.
 *  - First open ever: seed the demo family (2 children, lived-in data).
 *  - Legacy single-child data (pre multi-child builds): adopt it as child 1.
 */
function seedDemoFamily(storage: Store): FamilyStore {
  const c1: Child = { id: 'c1', nickname: 'My Child', avatar: '🌟', pin: '246810' };
  const c2: Child = { id: 'c2', nickname: 'My Child 2', avatar: '🐳', pin: '135790' };
  seedDemoTasks(storage, 'c1', initialTasks);
  writeJSON(storage, starsKey('c1'), demoStars());
  writeJSON(storage, redeemKey('c1'), demoRedemptions());
  seedDemoTasks(storage, 'c2', child2Tasks());
  writeJSON(storage, starsKey('c2'), demoStars2());
  const store: FamilyStore = { list: [c1, c2], activeId: 'c1' };
  writeFamily(storage, store);
  writeJSON(storage, DEMO_SEED_KEY, DEMO_SEED_VERSION);
  return store;
}

export function ensureFamilyStore(storage: Store): FamilyStore {
  const existing = readFamily(storage);
  if (existing) {
    // Old demo seed (or stale pre-multi-child leftovers): reseed the demo family.
    if (readJSON<string>(storage, DEMO_SEED_KEY) !== DEMO_SEED_VERSION) return seedDemoFamily(storage);
    return existing;
  }

  const legacyTasks = storage.getItem(TASKS_KEY);
  if (legacyTasks != null) {
    // ---- migration: existing user, one child ----
    const profile = readJSON<{ nickname?: string; avatar?: string }>(storage, 'homework-tracker:child-profile:v1');
    const child: Child = { id: 'c1', nickname: profile?.nickname?.trim() || 'My Child', avatar: profile?.avatar || '🌟', pin: '246810' };
    move(storage, TASKS_KEY, tasksKey('c1'));
    move(storage, STARS_KEY, starsKey('c1'));
    move(storage, REMINDER_KEY, reminderKey('c1'));
    move(storage, REDEEM_KEY, redeemKey('c1'));
    const store: FamilyStore = { list: [child], activeId: 'c1' };
    writeFamily(storage, store);
    return store;
  }

  // ---- first open: demo family ----
  return seedDemoFamily(storage);
}

export function activeChild(storage: Store): Child {
  const store = ensureFamilyStore(storage);
  return store.list.find((c) => c.id === store.activeId) ?? store.list[0];
}

/** Switch the active child and notify open pages (custom event). */
export function setActiveChild(storage: Store, id: string) {
  const store = readFamily(storage);
  if (!store || !store.list.some((c) => c.id === id)) return;
  store.activeId = id;
  writeFamily(storage, store);
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(ACTIVE_CHILD_EVENT));
}

function randomPin(existing: string[]) {
  for (let i = 0; i < 50; i += 1) {
    const pin = String(Math.floor(100000 + Math.random() * 900000));
    if (!existing.includes(pin)) return pin;
  }
  return String(Math.floor(100000 + Math.random() * 900000));
}

/** Add a child (respecting the plan limit). Returns the child, or null at limit. */
export function addChild(storage: Store, plan: Plan, nickname: string, avatar: string, activate = true): Child | null {
  const store = readFamily(storage) ?? ensureFamilyStore(storage);
  if (store.list.length >= CHILD_LIMITS[plan]) return null;
  const n = store.list.length + 1;
  let id = `c${n}`;
  while (store.list.some((c) => c.id === id)) id = `${id}x`;
  const child: Child = { id, nickname: nickname.trim().slice(0, 30) || `My Child ${n}`, avatar, pin: randomPin(store.list.map((c) => c.pin)) };
  store.list.push(child);
  if (activate) store.activeId = id;
  writeFamily(storage, store);
  writeJSON(storage, tasksKey(id), []); // new child starts empty — a real fresh start
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(ACTIVE_CHILD_EVENT));
  return child;
}

/** Edit nickname/avatar of one child. */
export function updateChild(storage: Store, id: string, patch: Partial<Pick<Child, 'nickname' | 'avatar'>>) {
  const store = readFamily(storage);
  if (!store) return;
  store.list = store.list.map((c) => c.id === id
    ? { ...c, nickname: patch.nickname?.trim().slice(0, 30) || c.nickname, avatar: patch.avatar || c.avatar }
    : c);
  writeFamily(storage, store);
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(ACTIVE_CHILD_EVENT));
}

/** Remove a child and all their data (tasks/stars/points). Last child cannot be removed. */
export function removeChild(storage: Store, id: string): boolean {
  const store = readFamily(storage);
  if (!store || store.list.length <= 1) return false;
  const idx = store.list.findIndex((c) => c.id === id);
  if (idx < 0) return false;
  store.list.splice(idx, 1);
  if (store.activeId === id) store.activeId = store.list[0].id;
  writeFamily(storage, store);
  for (const key of [tasksKey(id), starsKey(id), reminderKey(id), redeemKey(id)]) {
    try { storage.removeItem(key); } catch { /* ignore */ }
  }
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(ACTIVE_CHILD_EVENT));
  return true;
}

/** Find a child by access token ('demo' = the active child). */
export function childByToken(storage: Store, token: string): Child | null {
  const store = ensureFamilyStore(storage);
  if (token === 'demo') return store.list.find((c) => c.id === store.activeId) ?? store.list[0];
  return store.list.find((c) => c.id === token) ?? null;
}
