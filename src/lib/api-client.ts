'use client';

/**
 * Thin API client for the parent app. All parent endpoints rely on the
 * HttpOnly session cookie set by Google OAuth.
 */

import type { Task, TaskPriority, TaskType } from './tasks';

export interface ApiChild {
  id: string;
  nickname: string;
  avatar: string;
  pin: string;
  createdAt: string;
}

async function json<T>(res: Response): Promise<T> {
  const body = (await res.json().catch(() => ({}))) as T & { error?: string; retryAfterSec?: number };
  if (!res.ok) {
    const err = new ApiError(body.error ?? `http_${res.status}`, res.status) as ApiError & { retryAfterSec?: number };
    if (typeof body.retryAfterSec === 'number') err.retryAfterSec = body.retryAfterSec;
    throw err;
  }
  return body as T;
}

export class ApiError extends Error {
  constructor(public code: string, public status: number) {
    super(code);
  }
}

// ---- auth ----

export async function fetchMe() {
  return json<{ authenticated: boolean; account: { email: string | null; displayName?: string | null } | null }>(
    await fetch('/api/auth/me', { cache: 'no-store' }),
  );
}

export async function logout() {
  await fetch('/api/auth/logout', { method: 'POST' });
}

// ---- children ----

export async function fetchChildren() {
  return json<{ children: ApiChild[] }>(await fetch('/api/children/list', { cache: 'no-store' }));
}

export async function createChild(nickname: string, avatar: string) {
  return json<{ child: ApiChild }>(
    await fetch('/api/children', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nickname, avatar }),
    }),
  );
}

export async function updateChild(id: string, patch: { nickname?: string; avatar?: string }) {
  return json<{ ok: true }>(
    await fetch(`/api/children/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    }),
  );
}

export async function deleteChild(id: string) {
  return json<{ ok: true }>(await fetch(`/api/children/${id}`, { method: 'DELETE' }));
}

export async function regeneratePin(id: string) {
  return json<{ pin: string }>(
    await fetch(`/api/children/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'regenerate-pin' }),
    }),
  );
}

// ---- child access link ----

export async function fetchEntryUrl() {
  return json<{ entryUrl: string | null }>(await fetch('/api/child-access', { cache: 'no-store' }));
}

export async function regenerateEntryUrl() {
  return json<{ entryUrl: string }>(await fetch('/api/child-access', { method: 'POST' }));
}

export async function ensurePins() {
  return json<{ ok: true; assigned: number }>(await fetch('/api/workspace/ensure-pin', { method: 'POST' }));
}

// ---- tasks ----

export interface ApiTask extends Omit<Task, 'taskDate' | 'taskTime' | 'childId'> {
  id: string;
  childId: string;
  type: TaskType;
  subject: string;
  title: string;
  description?: string;
  taskDate: string;
  taskTime?: string;
  priority: TaskPriority;
  status: 'pending' | 'completed' | 'overdue';
  points: number;
}

export async function fetchTasks(childId?: string) {
  const qs = childId ? `?childId=${encodeURIComponent(childId)}` : '';
  return json<{ tasks: ApiTask[] }>(await fetch(`/api/tasks${qs}`, { cache: 'no-store' }));
}

export interface NewTaskPayload {
  childId: string;
  type: TaskType;
  subject: string;
  title: string;
  description?: string;
  taskDate: string;
  taskTime?: string;
  priority: TaskPriority;
}

export async function createTaskApi(payload: NewTaskPayload) {
  return json<{ task: ApiTask }>(
    await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  );
}

export async function updateTaskApi(id: string, patch: Partial<NewTaskPayload>) {
  return json<{ task: ApiTask }>(
    await fetch(`/api/tasks/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    }),
  );
}

export async function deleteTaskApi(id: string) {
  return json<{ ok: true }>(await fetch(`/api/tasks/${id}`, { method: 'DELETE' }));
}

// ---- progress & points (Phase 3) ----

export interface ApiDaySummary { date: string; total: number; completed: number; status: 'none' | 'partial' | 'done' | 'future' }
export interface ApiProgress {
  childId: string;
  week: { weekStart: string; days: ApiDaySummary[] };
  completed: number;
  total: number;
  streakDays: number;
  stars: Record<string, string>;
  historyWeeks: string[];
  canGiveStarToday: boolean;
  historyLimited: boolean;
}

export async function fetchProgress(childId: string, week?: string) {
  const qs = new URLSearchParams({ childId });
  if (week) qs.set('week', week);
  return json<ApiProgress>(await fetch(`/api/progress?${qs}`, { cache: 'no-store' }));
}

export async function giveStarApi(childId: string) {
  return json<{ starDate: string; ledgerEntry: { kind: string; points: number } }>(
    await fetch(`/api/children/${childId}/give-star`, { method: 'POST' }),
  );
}

export interface ApiLedgerEntry { id: string; date: string; kind: 'task' | 'star' | 'streak' | 'weekly' | 'redeem'; points: number; note: string }

export async function fetchPoints(childId: string) {
  return json<{ childId: string; balance: number; rows: ApiLedgerEntry[] }>(
    await fetch(`/api/children/${childId}/points`, { cache: 'no-store' }),
  );
}

export async function redeemApi(childId: string, points: number, note: string) {
  return json<{ balance: number; entry: ApiLedgerEntry }>(
    await fetch(`/api/children/${childId}/redeem`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ points, note }),
    }),
  );
}

// ---- workspace & weekly copy (Phase 4) ----

export async function fetchWorkspace() {
  return json<{ autoCopyEnabled: boolean; plan: string; trialEndsAt: string | null }>(
    await fetch('/api/workspace', { cache: 'no-store' }),
  );
}

export async function updateAutoCopy(enabled: boolean) {
  return json<{ autoCopyEnabled: boolean }>(
    await fetch('/api/workspace/auto-copy', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled }),
    }),
  );
}

export async function copyToNextWeekApi(weekStart: string) {
  return json<{ copied: number; skippedDuplicates: number; skippedLimit: number }>(
    await fetch('/api/tasks/copy-to-next-week', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ weekStart }),
    }),
  );
}

// ---- reminders (Phase 6) ----

export async function remindApi(childId: string) {
  return json<{ reminderId: string; createdAt: string; retryAfterSec?: number }>(
    await fetch(`/api/children/${childId}/remind`, { method: 'POST' }),
  );
}

// ---- subscription (Phase 5, design/12) ----

export interface SubscriptionHistoryItem {
  id: number;
  tier: string;
  plan: string | null;
  status: string;
  periodStart: string | null;
  periodEnd: string | null;
  note: string | null;
  createdAt: string;
}

export interface SubscriptionInfo {
  tier: 'free' | 'basic' | 'plus';
  status: string;
  plan: string | null;
  periodStart: string | null;
  currentPeriodEnd: string | null;
  trialEndsAt: string | null;
  readOnly: boolean;
  paypalConfigured: boolean;
  history?: SubscriptionHistoryItem[];
}

export async function fetchSubscription() {
  return json<SubscriptionInfo>(await fetch('/api/subscription'));
}

export async function checkoutApi(body: { plan: 'basic' | 'plus'; billing: 'monthly' | 'annual'; autoRenew?: boolean }) {
  return json<{ subscriptionId: string; approveUrl: string | null; autoRenew: boolean }>(
    await fetch('/api/subscription/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
  );
}

export async function upgradeApi(billing: 'monthly' | 'annual') {
  return json<{ approveUrl: string | null; topUpUrl: string | null; topUpMonths: number; topUpAmount: string }>(
    await fetch('/api/subscription/upgrade', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ billing }) }),
  );
}

export async function switchApi(plan: 'basic' | 'plus') {
  return json<{ approveUrl: string; startsOn: string; chargedToday: string }>(
    await fetch('/api/subscription/switch', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ plan }) }),
  );
}

export async function cancelSubscriptionApi() {
  return json<{ ok: true; already?: boolean }>(
    await fetch('/api/subscription/cancel', { method: 'POST' }),
  );
}

export async function resubscribeApi() {
  return json<{ approveUrl: string; startsOn: string } | { error: string; hint?: string }>(
    await fetch('/api/subscription/resubscribe', { method: 'POST' }),
  );
}

export interface RefundQuoteInfo {
  eligible: boolean;
  reason?: 'no_subscription' | 'not_first_charge' | 'window_expired' | 'already_refunded' | 'paypal_error';
  refundAmount?: string;
  paid?: string;
  daysUsed?: number;
}

export async function refundQuoteApi() {
  return json<RefundQuoteInfo>(await fetch('/api/subscription/refund'));
}

export async function refundExecuteApi() {
  return json<{ ok: true; refundAmount: string } | { error: string }>(
    await fetch('/api/subscription/refund', { method: 'POST' }),
  );
}
