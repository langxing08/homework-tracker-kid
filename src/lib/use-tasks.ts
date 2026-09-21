'use client';

import { useEffect, useState } from 'react';
import { addTask as appendTask, deleteTask, loadTasks, saveTasks, updateTask as patchTask } from './tasks-repository';
import { ACTIVE_CHILD_EVENT, activeChild } from './children';
import type { Task, TaskType } from './tasks';

/**
 * Task state for one child.
 *  - without argument: follows the ACTIVE child (parent app pages); switches live.
 *  - with childId: pinned to that child (child-facing page).
 */
export function useTasks(fixedChildId?: string) {
  const [childId, setChildId] = useState<string | null>(fixedChildId ?? null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    function load() {
      const id = fixedChildId ?? activeChild(window.localStorage).id;
      setChildId(id);
      setTasks(loadTasks(window.localStorage, id));
    }
    load();
    setReady(true);
    if (fixedChildId) return;
    window.addEventListener(ACTIVE_CHILD_EVENT, load);
    return () => window.removeEventListener(ACTIVE_CHILD_EVENT, load);
  }, [fixedChildId]);

  function save(next: Task[]) { setTasks(next); if (childId) saveTasks(window.localStorage, childId, next); }
  function addTask(input: Omit<Task, 'id' | 'status'>) { const task: Task = { ...input, id: `task-${Date.now()}`, status: 'pending' }; save(appendTask(tasks, task)); return task; }
  function updateTask(id: string, patch: Partial<Omit<Task, 'id'>>) { save(patchTask(tasks, id, patch)); }
  function removeTask(id: string) { save(deleteTask(tasks, id)); }
  function replaceTasks(next: Task[]) { save(next); }
  return { tasks, ready: ready && childId !== null, addTask, updateTask, removeTask, replaceTasks, childId };
}

export type NewTaskInput = { type: TaskType; subject: string; title: string; taskDate: string; taskTime?: string; endTime?: string; points: number; scheduled?: boolean };
