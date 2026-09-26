'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ParentShell } from '@/components/parent-shell';
import { ChildSwitcher } from '@/components/child-switcher';
import { useTasks } from '@/lib/use-tasks';
import { dateOnly, addDays, weekStartOf } from '@/lib/copy-week';
import { fmtDayLabel, fmtWeekLabel, loadReminder, REMINDER_COOLDOWN_MS } from '@/lib/progress';
import { fetchProgress, giveStarApi, remindApi, type ApiProgress } from '@/lib/api-client';
import { ptToday } from '@/lib/tz';

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function Progress() {
  const { tasks, ready, childId } = useTasks();
  const today = useMemo(() => ptToday(), []);
  const thisWeekStart = useMemo(() => weekStartOf(today), [today]);
  const [plan, setPlan] = useState<'free' | 'basic' | 'plus'>('basic'); // trial = Basic until Phase 5
  const [progress, setProgress] = useState<ApiProgress | null>(null);
  const [viewWeek, setViewWeek] = useState<string | null>(null); // null = current week
  const [lastReminder, setLastReminder] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [selectedDay, setSelectedDay] = useState<string>(today);
  const [toast, setToast] = useState<string | null>(null);
  const childIdRef = useRef<string | null>(null);
  const viewWeekRef = useRef<string | null>(null);
  childIdRef.current = childId;
  viewWeekRef.current = viewWeek;

  const loadProgress = useCallback(async (cid: string, week?: string) => {
    try { setProgress(await fetchProgress(cid, week)); } catch { setProgress(null); }
  }, []);

  useEffect(() => {
    if (childId) void loadProgress(childId, viewWeek ?? undefined);
  }, [childId, viewWeek, loadProgress]);

  function shiftWeek(delta: number) {
    const base = viewWeek ?? thisWeekStart;
    const next = addDays(base, delta * 7);
    if (delta < 0 && next < oldestWeek) return;
    if (delta > 0 && next > thisWeekStart) return;
    setViewWeek(next === thisWeekStart ? null : next);
    const idx = week.days.findIndex((d) => d.date === selectedDay);
    const keep = idx >= 0 ? idx : (next > base ? 6 : 0);
    setSelectedDay(addDays(next, Math.min(keep, 6)));
  }

  useEffect(() => {
    setLastReminder(loadReminder()?.lastSent ?? null);
    const t = setInterval(() => {
      setNow(Date.now());
      if (childIdRef.current && !document.hidden) {
        void loadProgress(childIdRef.current, viewWeekRef.current ?? undefined);
      }
    }, 30_000);
    function onFocus() {
      if (childIdRef.current) void loadProgress(childIdRef.current, viewWeekRef.current ?? undefined);
    }
    window.addEventListener('focus', onFocus);
    return () => { clearInterval(t); window.removeEventListener('focus', onFocus); };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  // derived locally from live tasks (same shapes as before); stars/streak from API
  const stars = progress?.stars ?? {};
  const week = useMemo(() => {
    const days = (progress?.week.days ?? []).map((d) => ({ ...d }));
    if (days.length === 7) return { weekStart: progress!.week.weekStart, days };
    return { weekStart: thisWeekStart, days: Array.from({ length: 7 }, (_, i) => ({ date: addDays(thisWeekStart, i), total: 0, completed: 0, status: 'none' as const })) };
  }, [progress, thisWeekStart]);
  const todaySum = useMemo(() => week.days.find((d) => d.date === today) ?? { date: today, total: 0, completed: 0, status: 'none' as const }, [week, today]);
  const todayTasks = useMemo(
    () => [...tasks.filter((t) => dateOnly(t.taskDate) === today)]
      .sort((a, b) => Number(a.status === 'completed') - Number(b.status === 'completed')),
    [tasks, today],
  );
  const streakDays = progress?.streakDays ?? 0;
  const streakThisWeek = Math.min(streakDays, 7);
  const attentionTasks = useMemo(
    () => tasks
      .filter((t) => t.status !== 'completed' && dateOnly(t.taskDate) < today)
      .sort((a, b) => a.taskDate.localeCompare(b.taskDate)),
    [tasks, today],
  );
  const starredToday = Boolean(stars[today]);
  const allDoneToday = todaySum.total > 0 && todaySum.completed === todaySum.total;
  const canStar = progress ? progress.canGiveStarToday : !starredToday && allDoneToday;

  const cooldownLeft = lastReminder ? Math.max(0, REMINDER_COOLDOWN_MS - (now - new Date(lastReminder).getTime())) : 0;
  const remindedRecently = cooldownLeft > 0;

  const selectedSummary = useMemo(() => week.days.find((d) => d.date === selectedDay) ?? { date: selectedDay, total: 0, completed: 0, status: 'none' as const }, [week, selectedDay]);
  const selectedTasks = useMemo(
    () => [...tasks.filter((t) => dateOnly(t.taskDate) === selectedDay)]
      .sort((a, b) => Number(a.status === 'completed') - Number(b.status === 'completed')),
    [tasks, selectedDay],
  );

  const historyWeeksCount = plan === 'free' ? 1 : plan === 'basic' ? 4 : 52;
  const oldestWeek = useMemo(
    () => addDays(thisWeekStart, -7 * (historyWeeksCount - 1)),
    [historyWeeksCount, thisWeekStart],
  );

  // Upgrade hint only at the wall: when the current view IS the oldest visible week
  // (previous-week arrow disabled). historyLimited covers older data existing beyond the window.
  const atOldestWeek = week?.weekStart != null && week.weekStart <= String(oldestWeek);
  const showUpgradeHint = atOldestWeek || !!progress?.historyLimited;
  const upgradeHint = progress?.historyLimited
    ? 'You have older history beyond your plan window.'
    : plan === 'free'
      ? 'Free shows the last 7 days.'
      : plan === 'basic'
        ? 'Basic includes the last 4 weeks.'
        : '';

  async function giveStar() {
    if (!childId) return;
    if (!canStar) { setToast('Star already sent today'); return; }
    try {
      await giveStarApi(childId);
      await loadProgress(childId);
      setToast('Star sent ⭐');
    } catch (e) {
      const code = e instanceof Error ? e.message : '';
      if (code === 'read_only') { setToast('subscribe to keep rewarding ⭐'); setTimeout(() => { window.location.href = '/#pricing'; }, 1200); return; }
      setToast(code === 'not_all_done_today' ? 'Finish today\u2019s tasks first' : 'Star already sent today');
    }
  }

  function remindChild() {
    if (remindedRecently || !childId) return;
    const optimistic = new Date().toISOString();
    setLastReminder(optimistic);
    setToast('Reminder sent 🔔');
    remindApi(childId).catch((e) => {
      // server cooldown wins: restore the real countdown
      const retry = e instanceof Error && 'retryAfterSec' in (e as Error & { retryAfterSec?: number })
        ? (e as Error & { retryAfterSec?: number }).retryAfterSec
        : undefined;
      setLastReminder(retry ? new Date(Date.now() - (REMINDER_COOLDOWN_MS - retry * 1000)).toISOString() : null);
    });
  }

  function dueLabel(iso: string) {
    if (iso === addDays(today, -1)) return 'due yesterday';
    return `due ${fmtDayLabel(iso)}`;
  }

  const isCurrentWeek = week.weekStart === thisWeekStart;

  return (
    <ParentShell>
      <ChildSwitcher />

      {!ready ? <div className="state">Loading progress…</div> : <div className="pg-body">
        {/* ---------- NEEDS ATTENTION ---------- */}
        {attentionTasks.length > 0 && (
          <section className="app-card pg-attn-card" aria-label="Tasks needing attention">
            <h2 className="pg-attn-title">Needs attention</h2>
            <ul className="pg-attn-list">
              {attentionTasks.slice(0, 8).map((t) => (
                <li key={t.id}><span aria-hidden="true">○</span>{t.title}<em>— {dueLabel(dateOnly(t.taskDate))}</em></li>
              ))}
            </ul>
          </section>
        )}

        {/* ---------- TODAY ---------- */}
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
            {!allDoneToday && (
              <button type="button" className="pg-action-btn pg-remind-btn" onClick={remindChild} disabled={remindedRecently}>
                {remindedRecently ? 'Reminder sent ✓' : '🔔 Remind'}
              </button>
            )}
            {allDoneToday && (
              <button
                type="button"
                className={`pg-action-btn ${starredToday ? 'pg-starred' : 'pg-star-btn'}`}
                onClick={giveStar}
                disabled={starredToday}
              >
                {starredToday ? '⭐ Starred' : '⭐ Give a star'}
              </button>
            )}
          </div>
        </section>

        {/* ---------- WEEKLY ---------- */}
        <section className="app-card pg-weekcard" aria-label="Weekly progress">
          <h2 className="pg-weekcard-title">Weekly</h2>
          <p className="pg-stat-text">{week.days.reduce((s, d) => s + d.completed, 0)} of {week.days.reduce((s, d) => s + d.total, 0)} tasks completed</p>
          <div className="pg-mini-bar" role="progressbar" aria-valuenow={week.days.reduce((s, d) => s + d.completed, 0)} aria-valuemax={week.days.reduce((s, d) => s + d.total, 0)}>
            <span style={{ width: `${week.days.reduce((s, d) => s + d.total, 0) ? (week.days.reduce((s, d) => s + d.completed, 0) / week.days.reduce((s, d) => s + d.total, 0)) * 100 : 0}%` }} />
          </div>
          <p className="pg-stat-text">{streakThisWeek} {streakThisWeek === 1 ? 'day' : 'days'} streak this week</p>
          <div className="pg-segments" aria-hidden="true">
            {Array.from({ length: 7 }, (_, i) => <span key={i} className={i < streakThisWeek ? 'on' : ''} />)}
          </div>
          <div className="pg-week-head">
            <div className="pg-week-nav">
              <button type="button" className="pg-nav-arrow" aria-label="Previous week" onClick={() => shiftWeek(-1)} disabled={week.weekStart <= oldestWeek}>‹</button>
              <span className="pg-week-label">Week of {fmtWeekLabel(week.weekStart)}</span>
              <button type="button" className="pg-nav-arrow" aria-label="Next week" onClick={() => shiftWeek(1)} disabled={isCurrentWeek}>›</button>
            </div>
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
                    starred ? 'is-starred' : '',
                  ].filter(Boolean).join(' ')}
                  onClick={() => setSelectedDay(d.date)}
                >
                  <span className="pg-day-name">{DAY_LABELS[i]}</span>
                  <span className="pg-day-num">{Number(d.date.slice(8))}</span>
                  <span className="pg-day-mark" aria-hidden="true">
                    {d.status === 'done' ? '✓' : d.status === 'partial' ? `${d.completed}/${d.total}` : d.status === 'none' ? '–' : ''}
                  </span>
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
          {showUpgradeHint && (
            <p className="pg-plan-hint">
              {upgradeHint} <Link href="/#pricing">Upgrade to unlock more history →</Link>
            </p>
          )}
        </section>
      </div>}
      {toast && <div className="pg-toast" role="status">{toast}</div>}
    </ParentShell>
  );
}
