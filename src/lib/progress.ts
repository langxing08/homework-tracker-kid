import { dateOnly, weekStartOf, addDays } from './copy-week';
import { demoStars } from './mock-data';
import type { Task } from './tasks';

export type Plan = 'free' | 'basic' | 'plus';

const PLAN_STORAGE_KEY = 'homework-tracker:plan:v1';
export const DAILY_TASK_LIMITS: Record<Plan, number> = { free: 10, basic: 10, plus: 30 };
export const STAR_STORAGE_KEY = 'homework-tracker:stars:v1';
export const REMINDER_STORAGE_KEY = 'homework-tracker:reminders:v1';

/** How far back history is viewable per plan (in weeks, including current). */
export function historyWeeks(plan: Plan): number {
  if (plan === 'free') return 1;
  if (plan === 'basic') return 4;
  return 52; // plus: whole subscription; demo clamps to a year
}

export function loadPlan(): Plan {
  try {
    const raw = window.localStorage.getItem(PLAN_STORAGE_KEY);
    if (raw === 'free' || raw === 'basic' || raw === 'plus') return raw;
  } catch { /* ignore */ }
  return 'plus';
}

export function savePlan(plan: Plan) {
  try { window.localStorage.setItem(PLAN_STORAGE_KEY, plan); } catch { /* ignore */ }
}

export type StarMap = Record<string, string>; // date -> ISO timestamp of star

export function loadStars(): StarMap {
  try {
    const raw = window.localStorage.getItem(STAR_STORAGE_KEY);
    if (raw) return JSON.parse(raw) as StarMap;
    // first open (no tasks stored yet): seed demo stars so ledger/history feel lived-in
    if (!window.localStorage.getItem('homework-tracker:tasks:v2')) {
      const demo = demoStars();
      window.localStorage.setItem(STAR_STORAGE_KEY, JSON.stringify(demo));
      return demo;
    }
  } catch { /* ignore */ }
  return {};
}

export function saveStars(map: StarMap) {
  try { window.localStorage.setItem(STAR_STORAGE_KEY, JSON.stringify(map)); } catch { /* ignore */ }
}

export type ReminderState = { lastSent: string }; // ISO timestamp of last reminder

export function loadReminder(): ReminderState | null {
  try {
    const raw = window.localStorage.getItem(REMINDER_STORAGE_KEY);
    if (raw) return JSON.parse(raw) as ReminderState;
  } catch { /* ignore */ }
  return null;
}

export function saveReminder(state: ReminderState) {
  try { window.localStorage.setItem(REMINDER_STORAGE_KEY, JSON.stringify(state)); } catch { /* ignore */ }
}

export const REMINDER_COOLDOWN_MS = 10 * 60 * 1000;

/** Per-day task summary for a given date string (YYYY-MM-DD). */
export type DaySummary = { date: string; total: number; completed: number; status: 'none' | 'partial' | 'done' | 'future' };

export function daySummary(tasks: Task[], date: string, today: string): DaySummary {
  const dayTasks = tasks.filter((t) => dateOnly(t.taskDate) === date);
  const total = dayTasks.length;
  const completed = dayTasks.filter((t) => t.status === 'completed').length;
  if (total === 0) return { date, total, completed, status: 'none' };
  if (date > today) return { date, total, completed, status: 'future' };
  return { date, total, completed, status: completed === total ? 'done' : 'partial' };
}

/** Streak: consecutive days (ending yesterday/today) with all tasks done (or none).
 *  Counted no further back than the first day any task exists (no streak before tracking began). */
export function streakDays(tasks: Task[], today: string): number {
  const dates = tasks.map((t) => dateOnly(t.taskDate)).filter(Boolean).sort();
  const firstDay = dates[0];
  if (!firstDay || firstDay > today) return 0;
  let streak = 0;
  let cursor = today;
  while (cursor >= firstDay) {
    const s = daySummary(tasks, cursor, today);
    if (s.status === 'done' || s.status === 'none') { streak += 1; cursor = addDays(cursor, -1); continue; }
    // today partial doesn't break the streak yet; yesterday partial does
    if (cursor === today) { cursor = addDays(cursor, -1); continue; }
    break;
  }
  return streak;
}

export type ProgressWeek = {
  weekStart: string;
  days: DaySummary[];
  completed: number;
  total: number;
};

export function weekSummaries(tasks: Task[], weekStart: string, today: string): ProgressWeek {
  const days = Array.from({ length: 7 }, (_, i) => daySummary(tasks, addDays(weekStart, i), today));
  const total = days.reduce((sum, d) => sum + d.total, 0);
  const completed = days.reduce((sum, d) => sum + d.completed, 0);
  return { weekStart, days, completed, total };
}

export function fmtWeekLabel(weekStart: string) {
  const a = new Date(`${weekStart}T00:00:00Z`);
  const b = new Date(`${addDays(weekStart, 6)}T00:00:00Z`);
  const f = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  return `${f(a)}–${f(b)}`;
}

export function fmtDayLabel(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
}

export { weekStartOf, addDays, dateOnly };
