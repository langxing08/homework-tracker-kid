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
  const body = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new ApiError(body.error ?? `http_${res.status}`, res.status);
  return body as T;
}

export class ApiError extends Error {
  constructor(public code: string, public status: number) {
    super(code);
  }
}

// ---- auth ----

export async function fetchMe() {
  return json<{ authenticated: boolean; account: { email: string | null } | null }>(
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
