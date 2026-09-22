/**
 * Phase 3 points service — mixed ledger model (design/09 contract).
 *
 * Persisted rows (point_ledger / star_record):
 *   - task_completed    +1/2/3  (written by completeChildTask, Phase 2)
 *   - star_given        +2      (giveStar below, transactional w/ star_record)
 *   - parent_redemption negative (redeemPoints below)
 * Derived at read time (never stored, cancel-task rolls back automatically):
 *   - three_day_streak          +3 on every 3rd consecutive all-done day
 *   - weekly_full_attendance    +7 per fully past all-done/empty week
 *
 * "All-done day" (D3): every task of that day completed AND completed_at
 * within that day's PT end-of-day (late completions don't count).
 */

import { workspaceToday } from './tasks';
import type { Plan } from './workspace-context';

const TZ = 'America/Los_Angeles';

// ---------- date helpers ----------

function ptDateOf(ms: number): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms));
}

/** Instant of <date> 23:59:59.999 PT (handles PST/PDT). */
function ptEndOfDay(date: string): number {
  for (const off of ['-07:00', '-08:00']) {
    const t = Date.parse(`${date}T23:59:59.999${off}`);
    if (ptDateOf(t) === date) return t;
  }
  return Date.parse(`${date}T23:59:59.999-07:00`);
}

export function addDaysIso(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function weekStartOfIso(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  const dow = d.getUTCDay(); // 0 Sun..6 Sat
  const delta = dow === 0 ? -6 : 1 - dow;
  return addDaysIso(iso, delta);
}

// ---------- task loading ----------

export interface MinimalTask {
  task_date: string;
  status: string;
  completed_at: string | null;
  subject: string;
  title: string;
}

async function childTasks(db: D1Database, workspaceId: string, childId: string): Promise<MinimalTask[]> {
  const { results } = await db
    .prepare(
      `SELECT task_date, status, completed_at, subject, title FROM task
       WHERE parent_workspace_id = ?1 AND child_id = ?2`,
    )
    .bind(workspaceId, childId)
    .all<MinimalTask>();
  return results ?? [];
}

// ---------- D3 all-done rules ----------

function dayTasks(tasks: MinimalTask[], date: string): MinimalTask[] {
  return tasks.filter((t) => t.task_date === date);
}

/** PRD: late (overdue-then-completed) tasks do NOT count as all-done for the original date. */
export function dayAllDoneOnTime(tasks: MinimalTask[], date: string): boolean {
  const day = dayTasks(tasks, date);
  if (day.length === 0) return false;
  const boundary = ptEndOfDay(date);
  return day.every((t) => t.status === 'completed' && t.completed_at !== null && Date.parse(t.completed_at) <= boundary);
}

function dayHasTasks(tasks: MinimalTask[], date: string): boolean {
  return dayTasks(tasks, date).length > 0;
}

// ---------- derived bonuses ----------

export interface DerivedEntry {
  id: string;
  date: string;
  kind: 'streak' | 'weekly';
  points: number;
  note: string;
}

/** Deterministic streak (+3 every 3rd consecutive all-done day) + weekly (+7) bonuses. */
export function deriveBonuses(tasks: MinimalTask[], today: string): DerivedEntry[] {
  const entries: DerivedEntry[] = [];
  const dates = tasks.map((t) => t.task_date).sort();
  const firstDay = dates[0];
  if (!firstDay || firstDay > today) return entries;

  let consecutive = 0;
  for (let cursor = firstDay; cursor <= today; cursor = addDaysIso(cursor, 1)) {
    if (dayAllDoneOnTime(tasks, cursor)) {
      consecutive += 1;
      if (consecutive % 3 === 0) {
        entries.push({ id: `streak-${cursor}`, date: cursor, kind: 'streak', points: 3, note: `${consecutive} days in a row` });
      }
    } else if (dayHasTasks(tasks, cursor)) {
      consecutive = 0;
    }
    // empty days keep the streak alive but add nothing
  }

  let week = weekStartOfIso(firstDay);
  const thisWeek = weekStartOfIso(today);
  while (week < thisWeek) {
    let allGood = true;
    for (let i = 0; i < 7 && allGood; i += 1) {
      const d = addDaysIso(week, i);
      if (dayHasTasks(tasks, d) && !dayAllDoneOnTime(tasks, d)) allGood = false;
    }
    if (allGood) {
      entries.push({ id: `weekly-${week}`, date: addDaysIso(week, 6), kind: 'weekly', points: 7, note: 'All tasks done this week' });
    }
    week = addDaysIso(week, 7);
  }
  return entries;
}

// ---------- public types ----------

export type LedgerKind = 'task' | 'star' | 'streak' | 'weekly' | 'redeem';

export interface LedgerEntryDto {
  id: string;
  date: string; // YYYY-MM-DD (PT)
  kind: LedgerKind;
  points: number;
  note: string;
}

export type PointsOpError = 'child_not_found' | 'star_already_given' | 'not_all_done_today' | 'insufficient_balance' | 'invalid_input';

// ---------- helpers ----------

async function childInWorkspace(db: D1Database, workspaceId: string, childId: string): Promise<boolean> {
  const row = await db
    .prepare(`SELECT id FROM child WHERE id = ?1 AND parent_workspace_id = ?2 AND deleted_at IS NULL`)
    .bind(childId, workspaceId)
    .first();
  return !!row;
}

function windowWeeks(plan: Plan): number {
  if (plan === 'free') return 1;
  if (plan === 'basic') return 4;
  return 52;
}

// ---------- balance ----------

/** Full balance = all persisted rows + all derived bonuses (never window-clipped). */
export async function getBalance(db: D1Database, workspaceId: string, childId: string): Promise<number> {
  const persisted = await db
    .prepare(`SELECT COALESCE(SUM(amount), 0) AS total FROM point_ledger WHERE child_id = ?1`)
    .bind(childId)
    .first<{ total: number }>();
  const tasks = await childTasks(db, workspaceId, childId);
  const today = workspaceToday(TZ);
  const derived = deriveBonuses(tasks, today).reduce((sum, e) => sum + e.points, 0);
  return (persisted?.total ?? 0) + derived;
}

// ---------- ledger read ----------

interface PersistedTaskRow { id: string; created_at: string; task_date: string | null; subject: string | null; title: string | null }
interface PersistedRedeemRow { id: string; amount: number; note: string | null; created_at: string }
interface StarRow { star_local_date: string; created_at: string }

export async function getPointsLedger(
  db: D1Database,
  workspaceId: string,
  timezone: string,
  plan: Plan,
  childId: string,
): Promise<{ ok: true; balance: number; rows: LedgerEntryDto[] } | { ok: false; error: PointsOpError }> {
  if (!(await childInWorkspace(db, workspaceId, childId))) return { ok: false, error: 'child_not_found' };

  const today = workspaceToday(timezone);
  const windowStart = addDaysIso(weekStartOfIso(today), -7 * (windowWeeks(plan) - 1));

  const [taskRowsFull, redeemRows, starRows, tasks] = await Promise.all([
    db.prepare(
      `SELECT l.id, l.amount, l.created_at, t.task_date, t.subject, t.title
       FROM point_ledger l LEFT JOIN task t ON t.id = l.source_task_id
       WHERE l.child_id = ?1 AND l.reason = 'task_completed'`,
    ).bind(childId).all<PersistedTaskRow & { amount: number }>(),
    db.prepare(
      `SELECT id, amount, note, created_at FROM point_ledger
       WHERE child_id = ?1 AND reason = 'parent_redemption'`,
    ).bind(childId).all<PersistedRedeemRow>(),
    db.prepare(
      `SELECT star_local_date, created_at FROM star_record WHERE child_id = ?1`,
    ).bind(childId).all<StarRow>(),
    childTasks(db, workspaceId, childId),
  ]);

  const rows: LedgerEntryDto[] = [];

  for (const r of taskRowsFull.results ?? []) {
    const date = r.task_date ?? ptDateOf(Date.parse(r.created_at));
    if (date < windowStart) continue;
    rows.push({ id: `task-${r.id}`, date, kind: 'task', points: r.amount, note: `${r.subject ?? 'Task'}: ${r.title ?? ''}`.trim() });
  }

  for (const r of starRows.results ?? []) {
    if (r.star_local_date < windowStart) continue;
    rows.push({ id: `star-${r.star_local_date}`, date: r.star_local_date, kind: 'star', points: 2, note: 'Star from parent' });
  }

  for (const r of redeemRows.results ?? []) {
    const date = ptDateOf(Date.parse(r.created_at));
    if (date < windowStart) continue;
    rows.push({ id: `redeem-${r.id}`, date, kind: 'redeem', points: r.amount, note: r.note || 'Redeemed by parent' });
  }

  for (const e of deriveBonuses(tasks, today)) {
    if (e.date < windowStart) continue;
    rows.push({ id: e.id, date: e.date, kind: e.kind, points: e.points, note: e.note });
  }

  // sort: date desc; within a day redeem first, then stable by id
  const order = { redeem: 0, task: 1, star: 2, streak: 3, weekly: 4 } as const;
  rows.sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    const oa = order[a.kind];
    const ob = order[b.kind];
    if (oa !== ob) return oa - ob;
    return a.id < b.id ? 1 : a.id > b.id ? -1 : 0;
  });

  const balance = await getBalance(db, workspaceId, childId);
  return { ok: true, balance, rows };
}

// ---------- give star ----------

export async function giveStar(
  db: D1Database,
  workspaceId: string,
  timezone: string,
  childId: string,
): Promise<{ ok: true; starDate: string } | { ok: false; error: PointsOpError }> {
  if (!(await childInWorkspace(db, workspaceId, childId))) return { ok: false, error: 'child_not_found' };
  const today = workspaceToday(timezone);

  const existing = await db
    .prepare(`SELECT id, created_at FROM star_record WHERE child_id = ?1 AND star_local_date = ?2`)
    .bind(childId, today)
    .first();
  if (existing) return { ok: false, error: 'star_already_given' };

  const tasks = await childTasks(db, workspaceId, childId);
  if (!dayAllDoneOnTime(tasks, today)) return { ok: false, error: 'not_all_done_today' };

  const ledgerId = crypto.randomUUID();
  const starId = crypto.randomUUID();
  const now = new Date().toISOString();
  await db.batch([
    db
      .prepare(
        `INSERT INTO point_ledger (id, parent_workspace_id, child_id, amount, reason, note, created_at)
         VALUES (?1, ?2, ?3, 2, 'star_given', 'Star from parent', ?4)`,
      )
      .bind(ledgerId, workspaceId, childId, now),
    db
      .prepare(
        `INSERT INTO star_record (id, parent_workspace_id, child_id, star_local_date, point_ledger_id, created_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6)`,
      )
      .bind(starId, workspaceId, childId, today, ledgerId, now),
  ]);
  return { ok: true, starDate: today };
}

// ---------- redeem ----------

export async function redeemPoints(
  db: D1Database,
  workspaceId: string,
  timezone: string,
  childId: string,
  points: number,
  note: string | undefined,
): Promise<{ ok: true; balance: number; entry: LedgerEntryDto } | { ok: false; error: PointsOpError }> {
  if (!Number.isInteger(points) || points <= 0) return { ok: false, error: 'invalid_input' };
  const trimmed = (note ?? '').trim().slice(0, 100);
  if (!(await childInWorkspace(db, workspaceId, childId))) return { ok: false, error: 'child_not_found' };

  const balance = await getBalance(db, workspaceId, childId);
  if (points > balance) return { ok: false, error: 'insufficient_balance' };

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  await db
    .prepare(
      `INSERT INTO point_ledger (id, parent_workspace_id, child_id, amount, reason, note, created_at)
       VALUES (?1, ?2, ?3, ?4, 'parent_redemption', ?5, ?6)`,
    )
    .bind(id, workspaceId, childId, -points, trimmed || 'Redeemed by parent', now)
    .run();

  return {
    ok: true,
    balance: balance - points,
    entry: { id: `redeem-${id}`, date: workspaceToday(timezone), kind: 'redeem', points: -points, note: trimmed || 'Redeemed by parent' },
  };
}
