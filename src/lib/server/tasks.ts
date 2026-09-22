/**
 * Task service: workspace-scoped CRUD with PRD 6.1 validation,
 * daily limits (deviation #3), status transitions, and overdue projection.
 *
 * Notes:
 *  - dates are workspace-local date strings (America/Los_Angeles in MVP)
 *  - status is stored; pending tasks past their date are *returned* as
 *    overdue (lazy projection) and the cron phase will also persist flips
 */

import { DAILY_TASK_LIMITS, type Plan } from './workspace-context';

export type TaskType = 'homework' | 'class';
export type TaskPriority = 'normal' | 'medium' | 'high';
export const PRIORITY_POINTS: Record<TaskPriority, number> = { normal: 1, medium: 2, high: 3 };

export interface TaskRow {
  id: string;
  parent_workspace_id: string;
  child_id: string;
  type: string;
  subject: string;
  title: string;
  description: string | null;
  task_date: string;
  task_time: string | null;
  priority: string;
  status: string;
  completed_at: string | null;
  was_overdue: number;
  copied_from_task_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface TaskDto {
  id: string;
  childId: string;
  type: TaskType;
  subject: string;
  title: string;
  description?: string;
  taskDate: string;
  taskTime?: string;
  priority: TaskPriority;
  status: 'pending' | 'completed' | 'overdue';
  points: number;
  completedAt?: string;
  wasOverdue: boolean;
  createdAt: string;
}

/** Workspace "today" as YYYY-MM-DD (MVP fixed tz, computed server-side). */
export function workspaceToday(timezone: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}

function projectStatus(row: TaskRow, today: string): TaskDto['status'] {
  if (row.status === 'completed') return 'completed';
  if (row.task_date < today) return 'overdue';
  return 'pending';
}

export function toDto(row: TaskRow, today: string): TaskDto {
  return {
    id: row.id,
    childId: row.child_id,
    type: row.type as TaskType,
    subject: row.subject,
    title: row.title,
    description: row.description ?? undefined,
    taskDate: row.task_date,
    taskTime: row.task_time ?? undefined,
    priority: row.priority as TaskPriority,
    status: projectStatus(row, today),
    points: PRIORITY_POINTS[row.priority as TaskPriority] ?? 1,
    completedAt: row.completed_at ?? undefined,
    wasOverdue: row.was_overdue === 1,
    createdAt: row.created_at,
  };
}

export interface TaskInput {
  childId: string;
  type: TaskType;
  subject: string;
  title: string;
  description?: string;
  taskDate: string;
  taskTime?: string;
  priority?: TaskPriority;
}

export type TaskOpError =
  | 'invalid_input'
  | 'child_not_found'
  | 'date_out_of_range'
  | 'class_requires_time'
  | 'daily_limit_reached'
  | 'not_found'
  | 'locked_status'
  | 'title_too_long'
  | 'description_too_long'
  | 'subject_too_long';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{2}:\d{2}$/;

function validInput(input: TaskInput): TaskOpError | null {
  if (!input.title?.trim()) return 'invalid_input';
  if (input.title.length > 20) return 'title_too_long';
  if (input.description && input.description.length > 50) return 'description_too_long';
  if (input.subject && input.subject.length > 20) return 'subject_too_long';
  if (!DATE_RE.test(input.taskDate ?? '')) return 'invalid_input';
  if (input.taskTime !== undefined && input.taskTime !== '' && !TIME_RE.test(input.taskTime)) return 'invalid_input';
  if (input.type === 'class' && !input.taskTime) return 'class_requires_time';
  return null;
}

async function childInWorkspace(db: D1Database, workspaceId: string, childId: string): Promise<boolean> {
  const row = await db
    .prepare(`SELECT id FROM child WHERE id = ?1 AND parent_workspace_id = ?2 AND deleted_at IS NULL`)
    .bind(childId, workspaceId)
    .first();
  return !!row;
}

export async function listTasks(
  db: D1Database,
  workspaceId: string,
  timezone: string,
  childId?: string,
): Promise<TaskDto[]> {
  const today = workspaceToday(timezone);
  const base = `SELECT * FROM task WHERE parent_workspace_id = ?1`;
  const { results } = childId
    ? await db.prepare(`${base} AND child_id = ?2 ORDER BY task_date ASC, created_at ASC`).bind(workspaceId, childId).all<TaskRow>()
    : await db.prepare(`${base} ORDER BY task_date ASC, created_at ASC`).bind(workspaceId).all<TaskRow>();
  return (results ?? []).map((r: TaskRow) => toDto(r, today));
}

export async function createTask(
  db: D1Database,
  workspaceId: string,
  plan: Plan,
  timezone: string,
  input: TaskInput,
): Promise<{ ok: true; task: TaskDto } | { ok: false; error: TaskOpError }> {
  const invalid = validInput(input);
  if (invalid) return { ok: false, error: invalid };
  if (!(await childInWorkspace(db, workspaceId, input.childId))) return { ok: false, error: 'child_not_found' };

  const today = workspaceToday(timezone);
  const maxDate = addDays(today, 28);
  if (input.taskDate < today || input.taskDate > maxDate) return { ok: false, error: 'date_out_of_range' };

  // daily limit per child (deviation #3)
  const limitRow = await db
    .prepare(`SELECT COUNT(*) AS n FROM task WHERE child_id = ?1 AND task_date = ?2`)
    .bind(input.childId, input.taskDate)
    .first<{ n: number }>();
  if ((limitRow?.n ?? 0) >= DAILY_TASK_LIMITS[plan]) return { ok: false, error: 'daily_limit_reached' };

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const priority: TaskPriority = input.priority ?? 'normal';
  await db
    .prepare(
      `INSERT INTO task (id, parent_workspace_id, child_id, type, subject, title, description,
                         task_date, task_time, priority, status, created_at, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, 'pending', ?11, ?12)`,
    )
    .bind(
      id, workspaceId, input.childId, input.type,
      input.subject?.trim() || 'Other', input.title.trim(), input.description?.trim() || null,
      input.taskDate, input.taskTime || null, priority, now, now,
    )
    .run();
  const row = await db.prepare(`SELECT * FROM task WHERE id = ?1`).bind(id).first<TaskRow>();
  return { ok: true, task: toDto(row!, today) };
}

export async function updateTask(
  db: D1Database,
  workspaceId: string,
  timezone: string,
  taskId: string,
  patch: Partial<TaskInput>,
): Promise<{ ok: true; task: TaskDto } | { ok: false; error: TaskOpError }> {
  const today = workspaceToday(timezone);
  const existing = await db
    .prepare(`SELECT * FROM task WHERE id = ?1 AND parent_workspace_id = ?2`)
    .bind(taskId, workspaceId)
    .first<TaskRow>();
  if (!existing) return { ok: false, error: 'not_found' };
  if (existing.status !== 'pending' || existing.task_date < today) return { ok: false, error: 'locked_status' };

  const merged: TaskInput = {
    childId: patch.childId ?? existing.child_id,
    type: (patch.type ?? existing.type) as TaskType,
    subject: patch.subject ?? existing.subject,
    title: patch.title ?? existing.title,
    description: patch.description ?? existing.description ?? undefined,
    taskDate: patch.taskDate ?? existing.task_date,
    taskTime: patch.taskTime !== undefined ? patch.taskTime : (existing.task_time ?? undefined),
    priority: (patch.priority ?? existing.priority) as TaskPriority,
  };
  const invalid = validInput(merged);
  if (invalid) return { ok: false, error: invalid };
  if (merged.taskDate < today || merged.taskDate > addDays(today, 28)) return { ok: false, error: 'date_out_of_range' };

  await db
    .prepare(
      `UPDATE task SET child_id = ?1, type = ?2, subject = ?3, title = ?4, description = ?5,
                       task_date = ?6, task_time = ?7, priority = ?8, updated_at = ?9
       WHERE id = ?10`,
    )
    .bind(
      merged.childId, merged.type, merged.subject?.trim() || 'Other', merged.title.trim(),
      merged.description?.trim() || null, merged.taskDate, merged.taskTime || null,
      merged.priority, new Date().toISOString(), taskId,
    )
    .run();
  const row = await db.prepare(`SELECT * FROM task WHERE id = ?1`).bind(taskId).first<TaskRow>();
  return { ok: true, task: toDto(row!, today) };
}

export async function deleteTask(
  db: D1Database,
  workspaceId: string,
  timezone: string,
  taskId: string,
): Promise<{ ok: true } | { ok: false; error: TaskOpError }> {
  const today = workspaceToday(timezone);
  const existing = await db
    .prepare(`SELECT status, task_date FROM task WHERE id = ?1 AND parent_workspace_id = ?2`)
    .bind(taskId, workspaceId)
    .first<{ status: string; task_date: string }>();
  if (!existing) return { ok: false, error: 'not_found' };
  if (existing.status !== 'pending' || existing.task_date < today) return { ok: false, error: 'locked_status' };
  await db.prepare(`DELETE FROM task WHERE id = ?1`).bind(taskId).run();
  return { ok: true };
}

/** Child-side status toggle: only pending <-> completed, only the child's own tasks. */
export async function setTaskStatus(
  db: D1Database,
  workspaceId: string,
  childId: string,
  taskId: string,
  status: 'pending' | 'completed',
): Promise<TaskDto> {
  const row = await db
    .prepare(`SELECT * FROM task WHERE id = ?1 AND parent_workspace_id = ?2 AND child_id = ?3`)
    .bind(taskId, workspaceId, childId)
    .first<TaskRow>();
  if (!row) throw new Error('not_found');
  if (status === 'completed') {
    const pts = PRIORITY_POINTS[row.priority as TaskPriority] ?? 1;
    await db
      .prepare(
        `UPDATE task SET status = 'completed', completed_at = ?1, updated_at = ?1
         WHERE id = ?2`,
      )
      .bind(new Date().toISOString(), taskId)
      .run();
    // point ledger entry (idempotent on task completion)
    await db
      .prepare(
        `INSERT INTO point_ledger (id, parent_workspace_id, child_id, source_task_id, amount, reason, created_at)
         SELECT ?1, ?2, ?3, ?4, ?5, 'task_completed', ?6
         WHERE NOT EXISTS (SELECT 1 FROM point_ledger WHERE source_task_id = ?4 AND reason = 'task_completed')`,
      )
      .bind(crypto.randomUUID(), workspaceId, childId, taskId, pts, new Date().toISOString())
      .run();
  } else {
    await db
      .prepare(
        `UPDATE task SET status = 'pending', completed_at = NULL, updated_at = ?1 WHERE id = ?2`,
      )
      .bind(new Date().toISOString(), taskId)
      .run();
    await db
      .prepare(`DELETE FROM point_ledger WHERE source_task_id = ?1 AND reason = 'task_completed'`)
      .bind(taskId)
      .run();
  }
  const fresh = await db.prepare(`SELECT * FROM task WHERE id = ?1`).bind(taskId).first<TaskRow>();
  return toDto(fresh!, workspaceToday('UTC'));
}

function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
