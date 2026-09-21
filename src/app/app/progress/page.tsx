'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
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
  const { tasks, ready } = useTasks();
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const thisWeekStart = useMemo(() => weekStartOf(today), [today]);
  const [plan, setPlan] = useState<Plan>('plus');
  const [stars, setStars] = useState<Record<string, string>>({});
  const [lastReminder, setLastReminder] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [histWeek, setHistWeek] = useState(() => addDays(weekStartOf(new Date().toISOString()), -7));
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

  const thisWeek = useMemo(() => weekSummaries(tasks, thisWeekStart, today), [tasks, thisWeekStart, today]);
  const todaySum = useMemo(() => daySummary(tasks, today, today), [tasks, today]);
  const todayTasks = useMemo(() => tasks.filter((t) => dateOnly(t.taskDate) === today), [tasks, today]);
  const streak = useMemo(() => streakDays(tasks, today), [tasks, today]);
  const needsAttention = useMemo(
    () => tasks.filter((t) => t.status === 'overdue' || (t.status === 'pending' && dateOnly(t.taskDate) < today)).length,
    [tasks, today],
  );

  const starredToday = Boolean(stars[today]);
  const canStar = !starredToday && todaySum.completed > 0;

  const cooldownLeft = lastReminder ? Math.max(0, REMINDER_COOLDOWN_MS - (now - new Date(lastReminder).getTime())) : 0;
  const remindDisabled = cooldownLeft > 0;

  const oldestWeekStart = useMemo(() => {
    const weeks = historyWeeks(plan);
    // history limit counts the current week as week 1
    return addDays(thisWeekStart, -7 * (weeks - 1) - (weeks === 1 ? 0 : 7));
  }, [plan, thisWeekStart]);
  const canGoOlder = addDays(histWeek, -7) >= addDays(thisWeekStart, -7 * historyWeeks(plan) - (historyWeeks(plan) === 1 ? 0 : 7));

  const histWeekSummary = useMemo(() => weekSummaries(tasks, histWeek, today), [tasks, histWeek, today]);
  const histHasDays = histWeekSummary.days.some((d) => d.total > 0);

  function giveStar() {
    if (!canStar) { setToast('Already starred today'); return; }
    const next = { ...stars, [today]: new Date().toISOString() };
    setStars(next);
    saveStars(next);
    setToast('Star sent 🌟');
  }

  function remindChild() {
    if (remindDisabled) return;
    const state = { lastSent: new Date().toISOString() };
    setLastReminder(state.lastSent);
    saveReminder(state);
    setNow(Date.now());
    try {
      // demo: child-side queue via localStorage; child page polls on load
      const queue = JSON.parse(window.localStorage.getItem('homework-tracker:reminder-queue:v1') ?? '[]');
      queue.push({ at: state.lastSent, pendingTask: todayTasks.find((t) => t.status !== 'completed')?.title ?? 'your tasks' });
      window.localStorage.setItem('homework-tracker:reminder-queue:v1', JSON.stringify(queue));
      window.dispatchEvent(new StorageEvent('storage', { key: 'homework-tracker:reminder-queue:v1' }));
    } catch { /* ignore */ }
    setToast('Reminder sent 🔔');
  }

  function shiftHistory(delta: number) {
    const next = addDays(histWeek, delta * 7);
    if (next > addDays(thisWeekStart, -7)) return;
    if (next < addDays(thisWeekStart, -7 * historyWeeks(plan) - (historyWeeks(plan) === 1 ? 0 : 7))) return;
    setHistWeek(next);
  }

  const planBadge = plan === 'free' ? 'Free · 7 days' : plan === 'basic' ? 'Basic · 4 weeks' : 'Plus · full history';
  const planHint = plan === 'free'
    ? 'Free plan shows 7 days of history. Upgrade to see more.'
    : plan === 'basic'
      ? 'Basic includes 4 weeks of history.'
      : 'Full history while subscribed.';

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
        {/* ---------- TODAY ---------- */}
        <p className="pg-section">Today</p>
        <section className="app-card pg-today" aria-label="Today's progress">
          <div className="pg-today-head">
            <h2>Today · {fmtDayLabel(today)}</h2>
            {lastReminder && cooldownLeft > 0 && (
              <span className="pg-subtle">Reminded {Math.max(1, Math.ceil(cooldownLeft / 60000))}m cooldown</span>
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
                <span style={{ width: `${todaySum.total ? (todaySum.completed / todaySum.total) * 100 : 0}%` }} className={todaySum.completed === todaySum.total ? 'full' : ''} />
              </div>
              <ul className="pg-today-list">
                {[...todayTasks].sort((a, b) => Number(a.status === 'completed') - Number(b.status === 'completed')).map((t) => (
                  <li key={t.id} className={t.status === 'completed' ? 'done' : ''}>
                    <span aria-hidden="true">{t.status === 'completed' ? '✓' : '○'}</span>{t.title}
                  </li>
                ))}
              </ul>
            </>
          )}
          <div className="pg-actions">
            {todaySum.completed < todaySum.total && (
              <button type="button" className="btn btn-primary pg-action-btn" onClick={remindChild} disabled={remindDisabled}>
                {remindDisabled ? `Wait ${Math.ceil(cooldownLeft / 60000)}m` : '🔔 Remind My Child'}
              </button>
            )}
            {todaySum.completed > 0 && (
              <button
                type="button"
                className={`pg-action-btn ${starredToday ? 'pg-starred' : canStar ? 'pg-star-btn' : 'pg-star-btn:disabled'}`}
                onClick={giveStar}
                disabled={starredToday}
                style={starredToday ? undefined : (canStar ? undefined : { display: 'none' })}
              >
                {starredToday ? '❀ Starred' : '❀ Give a star'}
              </button>
            )}
          </div>
        </section>

        {/* ---------- THIS WEEK ---------- */}
        <p className="pg-section">This week</p>
        <div className="stats pg-stats4">
          <div className="stat"><strong>{thisWeek.completed} / {thisWeek.total}</strong><span className="muted">Completed</span></div>
          <Link href="#earlier" className={`stat ${needsAttention > 0 ? 'pg-attention' : ''}`} aria-label={`${needsAttention} tasks need attention`}>
            <strong>{needsAttention}</strong><span className="muted">Needs attention →</span>
          </Link>
          <div className="stat"><strong>{streak} {streak === 1 ? 'day' : 'days'}</strong><span className="muted">Streak</span></div>
        </div>
        <section className="app-card">
          <div className="pg-week-head">
            <h2>This week</h2>
            <span className="muted">{fmtWeekLabel(thisWeekStart)}</span>
          </div>
          <div className="pg-week-strip">
            {thisWeek.days.map((d, i) => {
              const isToday = d.date === today;
              const starred = Boolean(stars[d.date]);
              return (
                <div
                  key={d.date}
                  className={[
                    'pg-day',
                    isToday ? 'is-today' : '',
                    d.status === 'done' ? 'is-done' : '',
                    d.status === 'partial' ? 'is-partial' : '',
                    d.status === 'none' ? 'is-none' : '',
                  ].filter(Boolean).join(' ')}
                >
                  <span className="pg-day-name">{DAY_LABELS[i]}</span>
                  <span className="pg-day-num">{Number(d.date.slice(8))}</span>
                  <span className="pg-day-mark" aria-hidden="true">
                    {d.status === 'done' ? '✓' : d.status === 'partial' ? '½' : d.status === 'none' && d.date < today ? '–' : ''}
                  </span>
                  {starred && <span className="pg-day-star" aria-label="Starred">❀</span>}
                </div>
              );
            })}
          </div>
        </section>

        {/* ---------- EARLIER ---------- */}
        <p className="pg-section" id="earlier">Earlier</p>
        <section className="app-card pg-history" aria-label="History by week">
          <div className="pg-week-head">
            <div className="pg-week-nav">
              <button type="button" className="pg-nav-arrow" aria-label="Previous week" onClick={() => shiftHistory(-1)} disabled={!canGoOlder}>‹</button>
              <span className="pg-week-label">Week of {fmtWeekLabel(histWeek)}</span>
              <button type="button" className="pg-nav-arrow" aria-label="Next week" onClick={() => shiftHistory(1)} disabled={histWeek >= thisWeekStart}>›</button>
            </div>
            <span className="pg-plan-badge">{planBadge}</span>
          </div>
          {!histHasDays ? (
            <div className="state"><p>No tasks this week.</p></div>
          ) : (
            <div className="pg-history-list">
              {[...histWeekSummary.days].reverse().filter((d) => d.total > 0).map((d) => {
                const dayTasks = tasks.filter((t) => dateOnly(t.taskDate) === d.date);
                return (
                  <div className="pg-history-row" key={d.date}>
                    <span className="pg-history-day">{fmtDayLabel(d.date)}</span>
                    <span className="pg-history-tasks">
                      {dayTasks.map((t) => (
                        <span key={t.id} className={`pg-history-task ${t.status === 'completed' ? 'done' : 'missed'}`}>
                          <span aria-hidden="true">{t.status === 'completed' ? '✓' : '○'}</span>{t.title}
                        </span>
                      ))}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
          <p className="pg-plan-hint">
            {planHint}
            {plan === 'free' && <> <Link href="/app/subscription">Upgrade to see more →</Link></>}
          </p>
        </section>
      </>}
      {toast && <div className="pg-toast" role="status">{toast}</div>}
    </ParentShell>
  );
}
