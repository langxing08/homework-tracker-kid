import { PRIORITY_POINTS, type Task } from './tasks';

export function dateOnly(value: string) { return value.slice(0, 10); }

export function addDays(iso: string, days: number) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export type CopyWeekResult = { copied: number; skipped: number };

/** Copy every task of `weekStart`'s week (Mon–Sun) into the next week. */
export function copyWeek(tasks: Task[], weekStart: string): CopyWeekResult {
  const week = new Set(Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)));
  const nextStart = addDays(weekStart, 7);
  const nextWeek = new Set(Array.from({ length: 7 }, (_, i) => addDays(nextStart, i)));
  const existing = new Set(tasks.filter((t) => nextWeek.has(dateOnly(t.taskDate))).map((t) => `${dateOnly(t.taskDate)}|${t.title}`));
  const result: CopyWeekResult = { copied: 0, skipped: 0 };
  for (const task of tasks) {
    if (!week.has(dateOnly(task.taskDate))) continue;
    const targetDate = addDays(dateOnly(task.taskDate), 7);
    const key = `${targetDate}|${task.title}`;
    if (existing.has(key)) { result.skipped += 1; continue; }
    existing.add(key);
    result.copied += 1;
  }
  return result;
}

/** Materialize copied tasks (server would do this; demo builds them locally). */
export function applyCopyWeek(tasks: Task[], weekStart: string): { tasks: Task[]; result: CopyWeekResult } {
  const week = new Set(Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)));
  const nextStart = addDays(weekStart, 7);
  const nextWeek = new Set(Array.from({ length: 7 }, (_, i) => addDays(nextStart, i)));
  const existing = new Set(tasks.filter((t) => nextWeek.has(dateOnly(t.taskDate))).map((t) => `${dateOnly(t.taskDate)}|${t.title}`));
  const created: Task[] = [];
  let skipped = 0;
  for (const task of tasks) {
    if (!week.has(dateOnly(task.taskDate))) continue;
    const targetDate = addDays(dateOnly(task.taskDate), 7);
    const key = `${targetDate}|${task.title}`;
    if (existing.has(key)) { skipped += 1; continue; }
    existing.add(key);
    created.push({ ...task, id: `task-${Date.now()}-${created.length}`, taskDate: targetDate, status: 'pending', points: task.priority ? PRIORITY_POINTS[task.priority] : task.points });
  }
  return { tasks: [...tasks, ...created], result: { copied: created.length, skipped } };
}

export function weekStartOf(iso: string) {
  const d = new Date(`${dateOnly(iso)}T00:00:00Z`);
  const dow = d.getUTCDay(); // 0 Sun..6 Sat
  const delta = dow === 0 ? -6 : 1 - dow;
  return addDays(dateOnly(iso), delta);
}
