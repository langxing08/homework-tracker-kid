'use client';

/**
 * Task state for one child, backed by the API (Phase 2).
 *  - without argument: follows the ACTIVE child (parent app pages).
 *  - with childId: pinned to that child.
 */

import { useCallback, useEffect, useState } from 'react';
import { ACTIVE_CHILD_EVENT, useWorkspace } from './children';
import { createTaskApi, deleteTaskApi, fetchTasks, updateTaskApi, type ApiTask, type NewTaskPayload } from './api-client';
import type { Task } from './tasks';

type ApiTaskOrTask = ApiTask & Task;

export function useTasks(fixedChildId?: string) {
  const { active, loading: wsLoading } = useWorkspace();
  const [childId, setChildId] = useState<string | null>(fixedChildId ?? null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [ready, setReady] = useState(false);

  const id = fixedChildId ?? active?.id ?? null;

  const load = useCallback(async (cid?: string) => {
    const target = cid ?? null;
    if (!target) { setTasks([]); return; }
    try {
      const { tasks } = await fetchTasks(target);
      setTasks(tasks as ApiTaskOrTask[]);
    } catch {
      setTasks([]);
    }
  }, []);

  useEffect(() => {
    if (wsLoading) return;
    if (!id) { setReady(true); setTasks([]); setChildId(null); return; }
    setChildId(id);
    void load(id);
    setReady(true);
    if (fixedChildId) return;
    function onChange() { void load(id ?? undefined); }
    window.addEventListener(ACTIVE_CHILD_EVENT, onChange);
    return () => window.removeEventListener(ACTIVE_CHILD_EVENT, onChange);
  }, [id, wsLoading, fixedChildId, load]);

  // live sync: refetch every 30s + on focus, so a child completing tasks
  // shows up on the open parent page within 30s (dual-endpoint visibility spec).
  useEffect(() => {
    if (!id) return;
    function refetch() {
      if (document.hidden) return;
      void load(id ?? undefined);
    }
    const t = setInterval(refetch, 30_000);
    window.addEventListener('focus', refetch);
    return () => { clearInterval(t); window.removeEventListener('focus', refetch); };
  }, [id, load]);

  const addTask = useCallback(async (input: Omit<NewTaskPayload, 'childId'> & { childId?: string }) => {
    const cid = input.childId ?? childId;
    if (!cid) return null;
    const payload: NewTaskPayload = { ...input, childId: cid } as NewTaskPayload;
    const { task } = await createTaskApi(payload);
    setTasks((prev) => [...prev, task as ApiTaskOrTask]);
    return task as ApiTaskOrTask;
  }, [childId]);

  const updateTask = useCallback(async (taskId: string, patch: Partial<NewTaskPayload>) => {
    const { task } = await updateTaskApi(taskId, patch);
    setTasks((prev) => prev.map((t) => t.id === taskId ? (task as ApiTaskOrTask) : t));
  }, []);

  const removeTask = useCallback(async (taskId: string) => {
    await deleteTaskApi(taskId);
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  }, []);

  const replaceTasks = useCallback((next: Task[]) => { setTasks(next); }, []);

  return { tasks, ready: ready && childId !== null && !wsLoading, addTask, updateTask, removeTask, replaceTasks, childId };
}

export type NewTaskInput = NewTaskPayload;
