import { initialTasks } from './mock-data';
import type { Task } from './tasks';

export const TASKS_STORAGE_KEY = 'homework-tracker:tasks:v1';
export type TaskStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | Map<string, string>;

function getValue(storage: TaskStorage, key: string) {
  return storage instanceof Map ? storage.get(key) ?? null : storage.getItem(key);
}
function setValue(storage: TaskStorage, key: string, value: string) {
  if (storage instanceof Map) storage.set(key, value); else storage.setItem(key, value);
}

export function loadTasks(storage: TaskStorage, fallback: Task[] = initialTasks): Task[] {
  try {
    const raw = getValue(storage, TASKS_STORAGE_KEY) ?? getValue(storage, 'tasks');
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed as Task[] : fallback;
  } catch { return fallback; }
}

export function saveTasks(storage: TaskStorage, tasks: Task[]) {
  setValue(storage, TASKS_STORAGE_KEY, JSON.stringify(tasks));
  if (storage instanceof Map) storage.set('tasks', JSON.stringify(tasks));
}

export function addTask(tasks: Task[], task: Task) { return [...tasks, task]; }
export function updateTask(tasks: Task[], id: string, patch: Partial<Omit<Task, 'id'>>) { return tasks.map(task => task.id === id ? { ...task, ...patch } : task); }
export function deleteTask(tasks: Task[], id: string) { return tasks.filter(task => task.id !== id); }
