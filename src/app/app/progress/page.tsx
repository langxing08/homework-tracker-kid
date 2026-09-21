'use client';

import { useEffect, useMemo, useState } from 'react';
import { ParentShell } from '@/components/parent-shell';
import { ChildSwitcher } from '@/components/child-switcher';
import { useTasks } from '@/lib/use-tasks';
import { dateOnly, addDays, weekStartOf } from '@/lib/copy-week';
import {
  daySummary, fmtDayLabel, fmtWeekLabel, historyWeeks, loadPlan, loadReminder, loadStars,
  saveReminder, saveStars, streakDays, weekSummaries, REMINDER_COOLDOWN_MS, type Plan,
} from '@/lib/progress';

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function Progress() {
  const { tasks, ready, childId } = useTasks();
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const thisWeekStart = useMemo(() => weekStartOf(today), [today]);
  const [plan, setPlan] = useState<Plan>('plus');
  const [stars, setStars] = useState<Record<string, string>>({});
  const [lastReminder, setLastReminder] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [viewWeek, setViewWeek] = useState<string | null>(null); // null = current week
  const [selectedDay, setSelectedDay] = useState<string>(today);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    setPlan(loadPlan());
    setStars(loadStars());
    setLastReminder(loadReminder()?.lastSent ?? null);
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  const weekStart = viewWeek ?? thisWeekStart;
  const week = useMemo(() => weekSummaries(tasks, weekStart, today), [tasks, weekStart, today]);
  const todaySum = useMemo(() => daySummary(tasks, today, today), [tasks, today]);
  const todayTasks = useMemo(
    () => [...tasks.filter((t) => dateOnly(t.taskDate) === today)]
      .sort((a, b) => Number(a.status === 'completed') - Number(b.status === 'completed')),
    [tasks, today],
  );
  // streak this week: consecutive all-done (or empty) days counted back from today, within the current week
  const streakThisWeek = useMemo(() => Math.min(streakDays(tasks, today), 7), [tasks, today]);
  const attentionTasks = useMemo(
    () => tasks
      .filter((t) => t.status !== 'completed' && dateOnly(t.taskDate) < today)
      .sort((a, b) => a.taskDate.localeCompare(b.taskDate)),
    [tasks, today],
  );
  const starredToday = Boolean(stars[today]);
  const canStar = !starredToday && todaySum.completed > 0;

  const cooldownLeft = lastReminder ? Math.max(0, REMINDER_COOLDOWN_MS - (now - new Date(lastReminder).getTime())) : 0;
  const remindedRecently = cooldownLeft > 0;

  const selectedSummary = useMemo(() => daySummary(tasks, selectedDay, today), [tasks, selectedDay, today]);
  const selectedTasks = useMemo(
    () => [...tasks.filter((t) => dateOnly(t.taskDate) === selectedDay)]
      .sort((a, b) => Number(a.status === 'completed') - Number(b.status === 'completed')),
    [tasks, selectedDay],
  );

  const oldestWeek = useMemo(
    () => addDays(thisWeekStart, -7 * (historyWeeks(plan) - 1)),
    [plan, thisWeekStart],
  );

  const planBadge = plan === 'free' ? 'Free · 7 days' : plan === 'basic' ? 'Basic · 4 weeks' : 'Plus · full history';
  const planHint = plan === 'free'
    ? 'Free plan shows 7 days of history. Upgrade to see more.'
    : plan === 'basic'
      ? 'Basic includes 4 weeks of history.'
      : '';

  function giveStar() {
    if (!canStar) { setToast('Already starred today'); return; }
    const next = { ...stars, [today]: new Date().toISOString() };
    setStars(next);
    saveStars(next);
    setToast('Star sent 🌟');
  }

  function remindChild() {
    if (remindedRecently) return;
    const state = { lastSent: new Date().toISOString() };
    setLastReminder(state.lastSent);
    saveReminder(state);
    setNow(Date.now());
    try {
      const key = 'homework-tracker:reminder-queue:v1';
      const all = JSON.parse(window.localStorage.getItem(key) ?? '{}');
      const queue = all[childId ?? ''] ?? [];
      queue.push({ at: state.lastSent, pendingTask: todayTasks.find((t) => t.status !== 'completed')?.title ?? 'your tasks' });
      all[childId ?? ''] = queue.slice(-20);
      window.localStorage.setItem(key, JSON.stringify(all));
    } catch { /* ignore */ }
    setToast('Reminder sent 🔔');
  }

  function shiftWeek(delta: number) {
    const next = addDays(weekStart, delta * 7);
    if (delta < 0 && next < oldestWeek) return;
    if (delta > 0 && next > thisWeekStart) return;
    setViewWeek(next === thisWeekStart ? null : next);
    // keep the same weekday selected while flipping weeks
    const idx = Number(selectedDay.slice(8)) ? week.days.findIndex((d) => d.date === selectedDay) : 0;
    const keep = idx >= 0 ? idx : (next > weekStart ? 6 : 0);
    setSelectedDay(addDays(next, Math.min(keep, 6)));
  }

  function dueLabel(iso: string) {
    if (iso === addDays(today, -1)) return 'due yesterday';
    return `due ${fmtDayLabel(iso)}`;
  }

  const isCurrentWeek = weekStart === thisWeekStart;

  return (
    <ParentShell>
      <div className="pg-head">
        <div>
          <p className="kicker">Parent view</p>
          <h1 className="page-title">Progress</h1>
        </div>
        <ChildSwitcher />
      </div>

      {!ready ? <div className="state">Loading progress…</div> : <>
        {/* ---------- NEEDS ATTENTION ---------- */}
        {attentionTasks.length > 0 && (
          <>
            <p className="pg-section pg-section-warn">Needs attention</p>
            <section className="app-card pg-attn-card" aria-label="Tasks needing attention">
              <p className="pg-attn-title">{attentionTasks.length} {attentionTasks.length === 1 ? 'task needs' : 'tasks need'} attention</p>
              <ul className="pg-attn-list">
                {attentionTasks.slice(0, 8).map((t) => (
                  <li key={t.id}><span aria-hidden="true">○</span>{t.title}<em>— {dueLabel(dateOnly(t.taskDate))}</em></li>
                ))}
              </ul>
            </section>
          </>
        )}

        {/* ---------- TODAY ---------- */}
        <p className="pg-section">Today</p>
        <section className="app-card pg-today" aria-label="Today's progress">
          <div className="pg-today-head">
            <h2>Today</h2>
            {remindedRecently && (
              <span className="pg-subtle">Send again in {Math.max(1, Math.ceil(cooldownLeft / 60000))}m</span>
            )}
          </div>
          {todaySum.total === 0 ? (
            <div className="state"><p>No tasks today. Enjoy the day 🌿</p></div>
          ) : (
            <>
              <p className="pg-today-count">
                {todaySum.completed === todaySum.total
                  ? <span className="pg-all-done">All done! {todaySum.completed} of {todaySum.total} tasks completed</span>
                  : <>{todaySum.completed} of {todaySum.total} tasks completed</>}
              </p>
              <div className="pg-mini-bar" role="progressbar" aria-valuenow={todaySum.completed} aria-valuemax={todaySum.total}>
                <span style={{ width: `${(todaySum.completed / todaySum.total) * 100}%` }} className={todaySum.completed === todaySum.total ? 'full' : ''} />
              </div>
              <ul className="pg-today-list">
                {todayTasks.map((t) => (
                  <li key={t.id} className={t.status === 'completed' ? 'done' : ''}>
                    <span aria-hidden="true">{t.status === 'completed' ? '✓' : '○'}</span>{t.title}
                  </li>
                ))}
              </ul>
            </>
          )}
          <div className="pg-actions">
            {todaySum.completed < todaySum.total && (
              <button type="button" className="pg-action-btn pg-remind-btn" onClick={remindChild} disabled={remindedRecently}>
                {remindedRecently ? 'Reminder sent ✓' : '🔔 Remind My Child'}
              </button>
            )}
            {todaySum.completed > 0 && (
              <button
                type="button"
                className={`pg-action-btn ${starredToday ? 'pg-starred' : 'pg-star-btn'}`}
                onClick={giveStar}
                disabled={starredToday}
              >
                {starredToday ? '❀ Starred' : '❀ Give a star'}
              </button>
            )}
          </div>
        </section>

        {/* ---------- WEEKLY ---------- */}
        <p className="pg-section">Weekly</p>
        <div className="pg-week-stats">
          <div className="app-card pg-week-stat" aria-label="Weekly completed">
            <p className="pg-stat-text">{week.completed} of {week.total} tasks completed</p>
            <div className="pg-mini-bar" role="progressbar" aria-valuenow={week.completed} aria-valuemax={week.total}>
              <span style={{ width: `${week.total ? (week.completed / week.total) * 100 : 0}%` }} />
            </div>
          </div>
          <div className="app-card pg-week-stat" aria-label="Streak this week">
            <p className="pg-stat-text">{streakThisWeek} {streakThisWeek === 1 ? 'day' : 'days'} streak this week</p>
            <div className="pg-segments" aria-hidden="true">
              {Array.from({ length: 7 }, (_, i) => <span key={i} className={i < streakThisWeek ? 'on' : ''} />)}
            </div>
          </div>
        </div>

        <section className="app-card pg-weekcard" aria-label="Weekly progress">
          <div className="pg-week-head">
            <div className="pg-week-nav">
              <button type="button" className="pg-nav-arrow" aria-label="Previous week" onClick={() => shiftWeek(-1)} disabled={weekStart <= oldestWeek}>‹</button>
              <span className="pg-week-label">Week of {fmtWeekLabel(weekStart)}</span>
              <button type="button" className="pg-nav-arrow" aria-label="Next week" onClick={() => shiftWeek(1)} disabled={isCurrentWeek}>›</button>
            </div>
            <span className="pg-plan-badge">{planBadge}</span>
          </div>
          <div className="pg-week-strip" role="listbox" aria-label="Days">
            {week.days.map((d, i) => {
              const isSelected = d.date === selectedDay;
              const isToday = d.date === today;
              const starred = Boolean(stars[d.date]);
              return (
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  key={d.date}
                  className={[
                    'pg-day',
                    'pg-day-btn',
                    isToday ? 'is-today' : '',
                    isSelected ? 'is-selected' : '',
                    d.status === 'done' ? 'is-done' : '',
                    d.status === 'partial' ? 'is-partial' : '',
                    d.status === 'none' ? 'is-none' : '',
                    d.date > today ? 'is-future' : '',
                  ].filter(Boolean).join(' ')}
                  onClick={() => setSelectedDay(d.date)}
                >
                  <span className="pg-day-name">{DAY_LABELS[i]}</span>
                  <span className="pg-day-num">{Number(d.date.slice(8))}</span>
                  <span className="pg-day-mark" aria-hidden="true">
                    {d.status === 'done' ? '✓' : d.status === 'partial' ? `${d.completed}/${d.total}` : d.status === 'none' ? '–' : ''}
                  </span>
                  {starred && <span className="pg-day-star" aria-label="Starred">❀</span>}
                </button>
              );
            })}
          </div>
          <div className="pg-daydetail">
            {selectedSummary.total === 0 ? (
              <p className="pg-today-count">No tasks this day.</p>
            ) : (
              <>
                <p className="pg-today-count">
                  {selectedSummary.completed === selectedSummary.total
                    ? <span className="pg-all-done">All done! {selectedSummary.completed} of {selectedSummary.total} tasks completed</span>
                    : <>{selectedSummary.completed} of {selectedSummary.total} tasks completed</>}
                </p>
                <div className="pg-mini-bar" role="progressbar" aria-valuenow={selectedSummary.completed} aria-valuemax={selectedSummary.total}>
                  <span style={{ width: `${(selectedSummary.completed / selectedSummary.total) * 100}%` }} className={selectedSummary.completed === selectedSummary.total ? 'full' : ''} />
                </div>
                <ul className="pg-today-list">
                  {selectedTasks.map((t) => (
                    <li key={t.id} className={t.status === 'completed' ? 'done' : ''}>
                      <span aria-hidden="true">{t.status === 'completed' ? '✓' : '○'}</span>{t.title}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
          {planHint && <p className="pg-plan-hint">{planHint} <a href="/app/subscription">Upgrade →</a></p>}
        </section>
      </>}
      {toast && <div className="pg-toast" role="status">{toast}</div>}
    </ParentShell>
  );
}
