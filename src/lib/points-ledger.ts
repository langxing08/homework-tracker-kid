import type { Task } from './tasks';
import { dateOnly, addDays, weekStartOf } from './copy-week';
import { loadStars, type StarMap } from './progress';
import { demoRedemptions } from './mock-data';

export type LedgerKind = 'task' | 'star' | 'streak' | 'weekly' | 'redeem';

export type LedgerEntry = {
  id: string;
  date: string; // YYYY-MM-DD
  kind: LedgerKind;
  points: number; // positive earn, negative redeem
  note: string;
};

export const LEDGER_STORAGE_KEY = 'homework-tracker:ledger:v1';
export const REDEEM_STORAGE_KEY = 'homework-tracker:redemptions:v1';

const KIND_LABEL: Record<LedgerKind, string> = {
  task: 'Task completed',
  star: 'Star from parent',
  streak: '3-day streak bonus',
  weekly: 'Weekly all-done bonus',
  redeem: 'Redeemed by parent',
};

export function ledgerKindLabel(kind: LedgerKind) {
  return KIND_LABEL[kind];
}

/** Day summary helper: all tasks of a day completed? */
function dayAllDone(tasks: Task[], date: string) {
  const dayTasks = tasks.filter((t) => dateOnly(t.taskDate) === date);
  return dayTasks.length > 0 && dayTasks.every((t) => t.status === 'completed');
}

function dayHasTasks(tasks: Task[], date: string) {
  return tasks.some((t) => dateOnly(t.taskDate) === date);
}

/**
 * Derive the full earn-side ledger from tasks + stars + bonus rules.
 * Deterministic: same inputs always produce the same entries, so no
 * double-counting and history stays consistent when tasks change.
 *  - task: +points per completed task (priority-derived)
 *  - star: +2 per day the parent gave a star
 *  - streak: +3 on every 3rd consecutive all-done day (day 3, 6, 9, ...)
 *  - weekly: +7 when all 7 days of a week are all-done/empty
 */
export function earnLedger(tasks: Task[], stars: StarMap, today: string): LedgerEntry[] {
  const entries: LedgerEntry[] = [];
  // task entries
  for (const t of tasks) {
    if (t.status !== 'completed') continue;
    entries.push({ id: `task-${t.id}`, date: dateOnly(t.taskDate), kind: 'task', points: t.points, note: `${t.subject}: ${t.title}` });
  }
  // star entries
  for (const [date] of Object.entries(stars)) {
    entries.push({ id: `star-${date}`, date, kind: 'star', points: 2, note: 'Star from parent' });
  }
  // determine tracked date range: first task date .. today
  const dates = tasks.map((t) => dateOnly(t.taskDate)).filter(Boolean).sort();
  const firstDay = dates[0];
  if (firstDay && firstDay <= today) {
    // streak + weekly bonuses, walking day by day
    let consecutive = 0;
    for (let cursor = firstDay; cursor <= today; cursor = addDays(cursor, 1)) {
      const allDone = dayAllDone(tasks, cursor);
      const hasTasks = dayHasTasks(tasks, cursor);
      if (allDone) {
        consecutive += 1;
        if (consecutive % 3 === 0) {
          entries.push({ id: `streak-${cursor}`, date: cursor, kind: 'streak', points: 3, note: `${consecutive} days in a row` });
        }
      } else if (hasTasks) {
        consecutive = 0;
      }
      // empty days keep the streak alive but add nothing
    }
    // weekly bonus: only for fully past weeks (Mon..Sun entirely <= today)
    let week = weekStartOf(firstDay);
    const thisWeek = weekStartOf(today);
    while (week < thisWeek) {
      let allGood = true;
      for (let i = 0; i < 7 && allGood; i += 1) {
        const d = addDays(week, i);
        if (dayHasTasks(tasks, d) && !dayAllDone(tasks, d)) allGood = false;
      }
      if (allGood) entries.push({ id: `weekly-${week}`, date: addDays(week, 6), kind: 'weekly', points: 7, note: 'All tasks done this week' });
      week = addDays(week, 7);
    }
  }
  return entries;
}

/** Parent-initiated redemptions (persisted separately). */
export function loadRedemptions(storage: Pick<Storage, 'getItem' | 'setItem'>): LedgerEntry[] {
  try {
    const raw = storage.getItem(REDEEM_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as LedgerEntry[];
      return Array.isArray(parsed) ? parsed : [];
    }
    // first open (demo not yet consumed): seed the demo redemption so the
    // spend side of the ledger is visible; persist immediately
    const tasksRaw = storage.getItem('homework-tracker:tasks:v2');
    const seeded = storage.getItem('homework-tracker:demo-seeded:v1');
    if (!tasksRaw && !seeded) {
      const demo = demoRedemptions();
      saveRedemptions(storage, demo);
      return demo;
    }
    return [];
  } catch { return []; }
}

export function saveRedemptions(storage: Pick<Storage, 'setItem'>, entries: LedgerEntry[]) {
  try { storage.setItem(REDEEM_STORAGE_KEY, JSON.stringify(entries)); } catch { /* session-only */ }
}

export type DayGroup = { date: string; entries: LedgerEntry[]; net: number };

/** Full ledger: earn entries + redemptions, grouped by day, newest day first,
 *  within a day newest first (by id timestamp for redemptions, insertion for earns). */
export function ledgerByDay(earn: LedgerEntry[], redemptions: LedgerEntry[], today: string): { groups: DayGroup[]; balance: number } {
  const all = [...earn, ...redemptions];
  const balance = all.reduce((sum, e) => sum + e.points, 0);
  const byDate = new Map<string, LedgerEntry[]>();
  for (const e of all) {
    if (!byDate.has(e.date)) byDate.set(e.date, []);
    byDate.get(e.date)!.push(e);
  }
  const groups: DayGroup[] = [...byDate.entries()]
    .map(([date, entries]) => ({ date, entries: entries.sort((a, b) => (a.id < b.id ? 1 : -1)), net: entries.reduce((s, e) => s + e.points, 0) }))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
  return { groups: groups.filter((g) => g.date <= today || g.date > today), balance };
}

export function loadStarsSafe(): StarMap {
  if (typeof window === 'undefined') return {};
  return loadStars();
}
