import type { Task } from './tasks';

export const TASKS_STORAGE_KEY = 'homework-tracker:tasks:v2';
export type TaskStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | Map<string, string>;

function getValue(storage: TaskStorage, key: string) {
  return storage instanceof Map ? storage.get(key) ?? null : storage.getItem(key);
}
function setValue(storage: TaskStorage, key: string, value: string) {
  if (storage instanceof Map) storage.set(key, value); else storage.setItem(key, value);
}

export function scopedTasksKey(childId: string) { return `${TASKS_STORAGE_KEY}:${childId}`; }

/** Load the task list of one child (per-child storage, set up by children.ts). */
export function loadTasks(storage: TaskStorage, childId: string): Task[] {
  try {
    const raw = getValue(storage, scopedTasksKey(childId));
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed as Task[] : [];
  } catch { return []; }
}

export function saveTasks(storage: TaskStorage, childId: string, tasks: Task[]) {
  setValue(storage, scopedTasksKey(childId), JSON.stringify(tasks));
}

export function addTask(tasks: Task[], task: Task) { return [...tasks, task]; }
export function updateTask(tasks: Task[], id: string, patch: Partial<Omit<Task, 'id'>>) { return tasks.map(task => task.id === id ? { ...task, ...patch } : task); }
export function deleteTask(tasks: Task[], id: string) { return tasks.filter(task => task.id !== id); }
