'use client';

import Link from 'next/link';

import { useEffect, useMemo, useRef, useState } from 'react';
import { addDays, dateOnly, weekStartOf } from '@/lib/copy-week';
import type { Task, TaskPriority } from '@/lib/tasks';
import { useTasks } from '@/lib/use-tasks';
import { copyToNextWeekApi, fetchTasks, fetchWorkspace, updateAutoCopy } from '@/lib/api-client';
import { TaskForm } from '@/components/plan-task-form';
import { ParentShell } from '@/components/parent-shell';
import { ChildSwitcher } from '@/components/child-switcher';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** Monday-first calendar index: Mon=0 … Sun=6 */
function dowMon(dateStr: string) {
  const d = new Date(`${dateStr}T00:00:00Z`).getUTCDay();
  return (d + 6) % 7;
}

/** Month grid cell: date plus whether it belongs to the viewed month.
 *  Out-of-month days (previous/next month) fill the first and last week rows. */
type CalCell = { date: string; inMonth: boolean };

function monthGrid(year: number, month: number): CalCell[] {
  const first = new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 10);
  const start = addDays(first, -dowMon(first));
  const cells: CalCell[] = Array.from({ length: 42 }, (_, i) => {
    const d = addDays(start, i);
    return { date: d, inMonth: Number(d.slice(5, 7)) - 1 === month };
  });
  // trim trailing week rows that contain no in-month days
  while (cells.length > 35 && cells.slice(-7).every((c) => !c.inMonth)) cells.length -= 7;
  return cells;
}

/** PRD: tasks can be planned at most 4 weeks ahead. */
function maxPlannableDate(today: string) {
  return addDays(today, 28);
}

export default function PlanTasks() {
  const { tasks, ready, replaceTasks, removeTask, updateTask, addTask, childId } = useTasks();
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const [selectedDay, setSelectedDay] = useState(today);
  const [viewYear, setViewYear] = useState(() => Number(today.slice(0, 4)));
  const [viewMonth, setViewMonth] = useState(() => Number(today.slice(5, 7)) - 1);
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [autoCopy, setAutoCopy] = useState(false);
  const [autoCopyBusy, setAutoCopyBusy] = useState(false);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'empty' | 'limit'>('idle');
  const [limitBanner, setLimitBanner] = useState(false);
  const [readOnlyBanner, setReadOnlyBanner] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    fetchWorkspace().then((w) => setAutoCopy(w.autoCopyEnabled)).catch(() => null);
  }, []);

  function toggleAutoCopy(next: boolean) {
    setAutoCopy(next);
    setAutoCopyBusy(true);
    updateAutoCopy(next)
      .then((w) => setAutoCopy(w.autoCopyEnabled))
      .catch(() => setAutoCopy(!next))
      .finally(() => setAutoCopyBusy(false));
  }

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  const grid = useMemo(() => monthGrid(viewYear, viewMonth), [viewYear, viewMonth]);
  const dayCounts = useMemo(() => {
    const map = new Map<string, number>();
    tasks.forEach((t) => map.set(dateOnly(t.taskDate), (map.get(dateOnly(t.taskDate)) ?? 0) + 1));
    return map;
  }, [tasks]);
  const dayTasks = useMemo(() => tasks.filter((t) => dateOnly(t.taskDate) === selectedDay), [tasks, selectedDay]);
  const selectedCount = dayTasks.length;
  const selectedWeek = useMemo(() => weekStartOf(selectedDay), [selectedDay]);
  const maxDate = useMemo(() => maxPlannableDate(today), [today]);
  const firstOfView = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-01`;
  /** Month navigation is limited so every shown month stays within today..+4 weeks. */
  const canGoPrev = viewYear > Number(today.slice(0, 4)) || (viewYear === Number(today.slice(0, 4)) && viewMonth > Number(today.slice(5, 7)) - 1);
  const canGoNext = firstOfView < maxDate;

  function shiftMonth(delta: number) {
    const d = new Date(Date.UTC(viewYear, viewMonth + delta, 1));
    setViewYear(d.getUTCFullYear());
    setViewMonth(d.getUTCMonth());
  }

  function saveTask(payload: Omit<Task, 'id' | 'status'>) {
    const withDefaults = { priority: 'normal', ...payload } as Omit<Task, 'id' | 'status'> & { priority: TaskPriority };
    if (editingId) void updateTask(editingId, withDefaults).catch(() => {});
    else void addTask(withDefaults).catch((e: unknown) => {
      if (e instanceof Error && e.message === 'daily_limit_reached') setLimitBanner(true);
      if (e instanceof Error && e.message === 'read_only') setReadOnlyBanner(true);
    });
    setAdding(false);
    setEditingId(null);
    setSelectedDay(payload.taskDate.slice(0, 10));
    // keep calendar in sync when the form's date is in another month
    if (Number(payload.taskDate.slice(0, 4)) !== viewYear || Number(payload.taskDate.slice(5, 7)) - 1 !== viewMonth) {
      setViewYear(Number(payload.taskDate.slice(0, 4)));
      setViewMonth(Number(payload.taskDate.slice(5, 7)) - 1);
    }
  }

  function flash(state: 'copied' | 'empty' | 'limit') {
    setCopyState(state);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopyState('idle'), 1500);
  }

  async function copyNow() {
    const week = new Set(Array.from({ length: 7 }, (_, i) => addDays(selectedWeek, i)));
    if (!tasks.some((t) => week.has(dateOnly(t.taskDate)))) { flash('empty'); return; }
    try {
      const result = await copyToNextWeekApi(selectedWeek);
      if (result.copied === 0 && result.skippedDuplicates === 0 && result.skippedLimit === 0) { flash('empty'); return; }
      if (result.skippedLimit > 0) { flash('limit'); return; }
      const refreshed = await fetchTasks(childId ?? undefined);
      replaceTasks(refreshed.tasks as never);
      flash('copied');
    } catch { flash('empty'); }
  }

  const monthLabel = `${MONTHS[viewMonth]} ${viewYear}`;

  return (
    <ParentShell>
      <ChildSwitcher />
      <div className="plan-layout">
        <aside className="plan-side">
          <section className="app-card plan-cal" aria-label="Month calendar">
            <div className="plan-cal-head">
              <button type="button" className="plan-cal-arrow" aria-label="Previous month" onClick={() => shiftMonth(-1)} disabled={!canGoPrev}>‹</button>
              <span className="plan-cal-title">{monthLabel}</span>
              <button type="button" className="plan-cal-arrow" aria-label="Next month" onClick={() => shiftMonth(1)} disabled={!canGoNext}>›</button>
            </div>
            <div className="plan-cal-weekdays">
              {WEEKDAYS.map((d) => <span key={d}>{d}</span>)}
            </div>
            <div className="plan-cal-grid">
              {grid.map((cell) => {
                const day = cell.date;
                const count = dayCounts.get(day) ?? 0;
                const isToday = day === today;
                const isSelected = day === selectedDay;
                const inSelWeek = day >= selectedWeek && day < addDays(selectedWeek, 7);
                const disabled = day < today || day > maxDate || !cell.inMonth;
                return (
                  <button
                    type="button"
                    key={day}
                    className={[
                      'plan-cal-cell',
                      'plan-cal-day',
                      cell.inMonth ? '' : 'is-out',
                      isToday ? 'is-today' : '',
                      isSelected ? 'is-selected' : '',
                      inSelWeek ? 'in-week' : '',
                      disabled ? 'is-off' : '',
                    ].filter(Boolean).join(' ')}
                    onClick={() => setSelectedDay(day)}
                    disabled={disabled}
                    aria-pressed={isSelected}
                    aria-label={`${day}${count ? `, ${count} task${count > 1 ? 's' : ''}` : ''}`}
                  >
                    <span className="plan-cal-num">{Number(day.slice(8))}</span>
                    {count > 0 && <span className="plan-cal-count">{count}</span>}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="app-card plan-copy-card" aria-label="Copy tasks to next week">
            {limitBanner && (
              <p className="form-error" role="alert" style={{ marginBottom: 12 }}>
                Daily task limit reached.{' '}
                <Link href="/#pricing">Upgrade for more daily tasks →</Link>
              </p>
            )}
            {readOnlyBanner && (
              <p className="form-error" role="alert" style={{ marginBottom: 12 }}>
                Your trial or subscription has ended — tasks are read-only.{' '}
                <Link href="/#pricing">Subscribe to keep planning →</Link>
              </p>
            )}
            <button
              type="button"
              className={`plan-copy-btn ${copyState === 'copied' ? 'is-copied' : ''} ${copyState === 'empty' ? 'is-empty' : ''}`}
              onClick={copyNow}
            >
              {copyState === 'copied' ? 'Copied ✓' : copyState === 'empty' ? 'No tasks to copy' : copyState === 'limit' ? 'Daily limit hit — some skipped. Upgrade →' : 'Copy to next week'}
            </button>
            <div className="plan-copy-divider" />
            <label className="plan-switch-row">
              <span className="plan-switch-label">Auto copy tasks weekly</span>
              <input
                type="checkbox"
                className="plan-switch-input"
                checked={autoCopy}
                disabled={autoCopyBusy}
                onChange={(e) => toggleAutoCopy(e.target.checked)}
              />
            </label>
          </section>
        </aside>

        <section className="plan-content">
          <section className="app-card plan-add">
            {adding ? (
              <TaskForm defaultDate={selectedDay} dayCount={selectedCount} onCancel={() => setAdding(false)} onSave={saveTask} />
            ) : (
              <button type="button" className="plan-add-btn" onClick={() => { setAdding(true); setEditingId(null); }}>
                <span aria-hidden="true">+</span> Add task
              </button>
            )}
          </section>
          <section className="app-card plan-list" aria-label="Tasks for selected day">
            {!ready ? <div className="state"><h2>Loading tasks…</h2></div> : dayTasks.length === 0 ? (
              <div className="state"><h2>No tasks</h2><p>Nothing planned for this day.</p></div>
            ) : dayTasks.map((task) => (
              <div className="plan-task-row" key={task.id}>
                {editingId === task.id ? (
                  <TaskForm task={task} defaultDate={selectedDay} dayCount={selectedCount} onCancel={() => setEditingId(null)} onSave={saveTask} />
                ) : (
                  <>
                    <div className="plan-task-info">
                      <strong>{task.title}</strong>
                      <small>{task.subject}{task.taskTime ? ` · ${task.taskTime}` : ''}</small>
                    </div>
                    {task.priority === 'high' && <span className="plan-prio-high">High</span>}
                    {task.status !== 'completed' && (
                      <div className="plan-task-actions">
                        <button type="button" className="btn-ghost" onClick={() => { setEditingId(task.id); setAdding(false); }}>Edit</button>
                        <button type="button" className="btn-ghost danger" onClick={() => removeTask(task.id)}>Delete</button>
                      </div>
                    )}
                  </>
                )}
              </div>
            ))}
          </section>
        </section>
      </div>
    </ParentShell>
  );
}
