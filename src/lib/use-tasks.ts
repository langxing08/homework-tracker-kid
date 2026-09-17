'use client';

import { useEffect, useState } from 'react';
import { initialTasks } from './mock-data';
import { addTask as appendTask, deleteTask, loadTasks, saveTasks, updateTask as patchTask } from './tasks-repository';
import type { Task, TaskType } from './tasks';

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setTasks(loadTasks(window.localStorage, initialTasks));
    setReady(true);
  }, []);

  function save(next: Task[]) { setTasks(next); saveTasks(window.localStorage, next); }
  function addTask(input: Omit<Task, 'id' | 'status'>) { const task: Task = { ...input, id: `task-${Date.now()}`, status: 'pending' }; save(appendTask(tasks, task)); return task; }
  function updateTask(id: string, patch: Partial<Omit<Task, 'id'>>) { save(patchTask(tasks, id, patch)); }
  function removeTask(id: string) { save(deleteTask(tasks, id)); }
  function replaceTasks(next: Task[]) { save(next); }
  return { tasks, ready, addTask, updateTask, removeTask, replaceTasks };
}

export type NewTaskInput = { type: TaskType; subject: string; title: string; taskDate: string; taskTime?: string; endTime?: string; points: number; scheduled?: boolean };
