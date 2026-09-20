'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { addDays, applyCopyWeek, dateOnly, weekStartOf } from '@/lib/copy-week';
import type { Task } from '@/lib/tasks';
import { useTasks } from '@/lib/use-tasks';
import { TaskForm } from '@/components/plan-task-form';
import { ParentTabbar } from '@/components/parent-shell';

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function fmtRange(start: string) {
  const a = new Date(`${start}T00:00:00Z`);
  const b = new Date(`${addDays(start, 6)}T00:00:00Z`);
  const f = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  return `${f(a)}–${f(b)}`;
}

function weekLabel(start: string) {
  const a = new Date(`${start}T00:00:00Z`);
  const b = new Date(`${addDays(start, 6)}T00:00:00Z`);
  const f = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  return `Week of ${f(a)} – ${f(b)}`;
}

export default function PlanTasks() {
  const { tasks, ready, replaceTasks, removeTask, updateTask, addTask } = useTasks();
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const [weekAnchor, setWeekAnchor] = useState(() => weekStartOf(new Date().toISOString()));
  const [selectedDay, setSelectedDay] = useState(() => dateOnly(new Date().toISOString()));
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [copyResult, setCopyResult] = useState<string | null>(null);
  const [autoCopy, setAutoCopy] = useState(false);

  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(weekAnchor, i)), [weekAnchor]);
  const dayCounts = useMemo(() => {
    const map = new Map<string, number>();
    tasks.forEach((t) => map.set(dateOnly(t.taskDate), (map.get(dateOnly(t.taskDate)) ?? 0) + 1));
    return map;
  }, [tasks]);
  const weekTasks = useMemo(() => tasks.filter((t) => days.includes(dateOnly(t.taskDate))), [tasks, days]);
  const dayTasks = useMemo(() => tasks.filter((t) => dateOnly(t.taskDate) === selectedDay), [tasks, selectedDay]);
  const inCurrentWeek = useMemo(() => weekAnchor === weekStartOf(today), [weekAnchor, today]);

  function saveTask(payload: Omit<Task, 'id' | 'status'>) {
    if (editingId) updateTask(editingId, payload);
    else addTask(payload);
    setAdding(false);
    setEditingId(null);
    setSelectedDay(payload.taskDate.slice(0, 10));
  }

  function copyNow() {
    if (weekTasks.length === 0) return;
    const { tasks: next, result } = applyCopyWeek(tasks, weekAnchor);
    replaceTasks(next);
    setCopyResult(`Copied ${result.copied}${result.skipped ? `, skipped ${result.skipped} duplicate` : ''}`);
  }

  return (
    <div className="app-shell">
      <header className="plan-topbar">
        <div className="plan-topbar-inner">
          <div className="plan-week-nav" aria-label="Week navigation">
            <button type="button" className="plan-arrow" aria-label="Previous week" onClick={() => setWeekAnchor(addDays(weekAnchor, -7))}>‹</button>
            <span className="plan-week-label">{weekLabel(weekAnchor)}</span>
            <button type="button" className="plan-arrow" aria-label="Next week" onClick={() => setWeekAnchor(addDays(weekAnchor, 7))}>›</button>
          </div>
          <nav className="plan-tabs" aria-label="Parent navigation">
            <Link href="/app/tasks" aria-current="page">Tasks</Link>
            <Link href="/app/progress">Progress</Link>
            <Link href="/app/points">Points</Link>
            <Link href="/app/settings">Settings</Link>
          </nav>
          <div className="plan-child-pill" title="Child selector (demo: single child)">
            <span className="plan-child-avatar" aria-hidden="true">M</span>
            <span>My Child · Grade 5</span>
          </div>
        </div>
      </header>
      <main className="app-main plan-main">
        <div className="plan-layout">
          <aside className="plan-side">
            <section className="app-card plan-copy-card">
              <h2>Copy week</h2>
              <p className="muted">{fmtRange(weekAnchor)} → {fmtRange(addDays(weekAnchor, 7))}</p>
              <button type="button" className="btn btn-primary" onClick={copyNow} disabled={weekTasks.length === 0}>
                {weekTasks.length === 0 ? 'No tasks to copy' : 'Copy now'}
              </button>
              {copyResult && <p className="plan-copy-result" role="status">{copyResult}</p>}
              <label className="plan-switch">
                <input type="checkbox" checked={autoCopy} onChange={(e) => setAutoCopy(e.target.checked)} />
                <span>Auto-copy weekly{inCurrentWeek ? '' : ' (this week)'}</span>
              </label>
            </section>
            <section className="app-card plan-days" aria-label="Days of the week">
              {days.map((day, i) => {
                const count = dayCounts.get(day) ?? 0;
                const active = day === selectedDay;
                return (
                  <button type="button" key={day} className={`plan-day ${active ? 'active' : ''}`} onClick={() => setSelectedDay(day)} aria-pressed={active}>
                    <span className="plan-day-name">{DAY_LABELS[i]}</span>
                    <span className="plan-day-num">{Number(day.slice(8))}</span>
                    <span className="plan-day-count">{count > 0 ? `${count} task${count > 1 ? 's' : ''}` : 'Empty'}</span>
                  </button>
                );
              })}
            </section>
          </aside>
          <section className="plan-content">
            <section className="app-card plan-add">
              {adding ? (
                <TaskForm defaultDate={selectedDay} onCancel={() => setAdding(false)} onSave={saveTask} />
              ) : (
                <button type="button" className="plan-add-btn" onClick={() => { setAdding(true); setEditingId(null); }}>
                  <span aria-hidden="true">+</span> Add task — {new Date(`${selectedDay}T00:00:00Z`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' })}
                </button>
              )}
            </section>
            <section className="app-card plan-list" aria-label="Tasks for selected day">
              {!ready ? <div className="state">Loading tasks…</div> : dayTasks.length === 0 ? (
                <div className="state"><h2>No tasks</h2><p>Nothing planned for this day.</p></div>
              ) : dayTasks.map((task) => (
                <div className="plan-task-row" key={task.id}>
                  {editingId === task.id ? (
                    <TaskForm task={task} defaultDate={selectedDay} onCancel={() => setEditingId(null)} onSave={saveTask} />
                  ) : (
                    <>
                      <div className="plan-task-info">
                        <strong>{task.title}</strong>
                        <small>{task.subject}{task.taskTime ? ` · ${task.taskTime}` : ''}</small>
                      </div>
                      {task.priority === 'high' && <span className="plan-prio-high">High</span>}
                      {task.status === 'completed' ? (
                        <span className="plan-readonly">Read-only</span>
                      ) : (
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
      </main>
      <ParentTabbar active="tasks" />
    </div>
  );
}
