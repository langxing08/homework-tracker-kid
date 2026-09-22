/**
 * Progress service (design/09 §2.1): week summaries, streak, stars map,
 * history window per plan — all server-side, PT day boundary.
 */

import { workspaceToday } from './tasks';
import { addDaysIso, weekStartOfIso, dayAllDoneOnTime, giveStar, getPointsLedger } from './points';
import type { Plan } from './workspace-context';

const TZ = 'America/Los_Angeles';

export interface DaySummaryDto {
  date: string;
  total: number;
  completed: number;
  status: 'none' | 'partial' | 'done' | 'future';
}

export interface ProgressDto {
  childId: string;
  week: { weekStart: string; days: DaySummaryDto[] };
  completed: number;
  total: number;
  streakDays: number;
  stars: Record<string, string>;
  historyWeeks: string[];
  canGiveStarToday: boolean;
  historyLimited: boolean;
}

function windowWeeks(plan: Plan): number {
  if (plan === 'free') return 1;
  if (plan === 'basic') return 4;
  return 52;
}

export async function getProgress(
  db: D1Database,
  workspaceId: string,
  timezone: string,
  plan: Plan,
  childId: string,
  viewWeekParam?: string,
): Promise<ProgressDto | null> {
  const today = workspaceToday(timezone);

  const [taskRes, starRes] = await Promise.all([
    db
      .prepare(
        `SELECT task_date, status, completed_at, subject, title FROM task
         WHERE parent_workspace_id = ?1 AND child_id = ?2`,
      )
      .bind(workspaceId, childId)
      .all<{ task_date: string; status: string; completed_at: string | null; subject: string; title: string }>(),
    db
      .prepare(`SELECT star_local_date, created_at FROM star_record WHERE child_id = ?1`)
      .bind(childId)
      .all<{ star_local_date: string; created_at: string }>(),
  ]);
  const tasks = taskRes.results ?? [];
  const stars: Record<string, string> = {};
  for (const s of starRes.results ?? []) stars[s.star_local_date] = s.created_at;

  const thisWeek = weekStartOfIso(today);
  const viewWeek = viewWeekParam && /^\d{4}-\d{2}-\d{2}$/.test(viewWeekParam) ? weekStartOfIso(viewWeekParam) : thisWeek;

  // week days
  const days: DaySummaryDto[] = Array.from({ length: 7 }, (_, i) => {
    const date = addDaysIso(viewWeek, i);
    const day = tasks.filter((t) => t.task_date === date);
    const total = day.length;
    const completed = day.filter((t) => t.status === 'completed').length;
    const status: DaySummaryDto['status'] =
      total === 0 ? 'none' : date > today ? 'future' : dayAllDoneOnTime(tasks, date) ? 'done' : 'partial';
    return { date, total, completed, status };
  });
  const total = days.reduce((s, d) => s + d.total, 0);
  const completed = days.reduce((s, d) => s + d.completed, 0);

  // streak (same algorithm as frontend streakDays): consecutive days ending
  // today/yesterday where every day is all-done-on-time or empty; today partial
  // doesn't break it yet.
  const dates = tasks.map((t) => t.task_date).sort();
  const firstDay = dates[0];
  let streakDays = 0;
  if (firstDay && firstDay <= today) {
    let cursor = today;
    while (cursor >= firstDay) {
      const has = tasks.some((t) => t.task_date === cursor);
      const allDone = dayAllDoneOnTime(tasks, cursor);
      if (!has || allDone) { streakDays += 1; cursor = addDaysIso(cursor, -1); continue; }
      if (cursor === today) { cursor = addDaysIso(cursor, -1); continue; }
      break;
    }
  }

  // history weeks within plan window that actually have tasks
  const oldestWeek = addDaysIso(thisWeek, -7 * (windowWeeks(plan) - 1));
  const weeksWithTasks = new Set<string>();
  for (const t of tasks) weeksWithTasks.add(weekStartOfIso(t.task_date));
  const historyWeeks = [...weeksWithTasks].filter((w) => w >= oldestWeek).sort().reverse();

  // earliest task date older than the window? -> show upgrade hint
  const historyLimited = !!firstDay && firstDay < oldestWeek;

  const canGiveStarToday =
    tasks.some((t) => t.task_date === today) && dayAllDoneOnTime(tasks, today) && !stars[today];

  return {
    childId,
    week: { weekStart: viewWeek, days },
    completed,
    total,
    streakDays,
    stars,
    historyWeeks,
    canGiveStarToday,
    historyLimited,
  };
}

export { giveStar, getPointsLedger };
