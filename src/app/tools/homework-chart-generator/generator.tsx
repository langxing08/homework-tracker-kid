'use client';

import { useEffect, useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import { DAY_LABELS, DAY_SHORT, HOMEWORK_CHART_PRESETS, dayIndex } from '@/lib/tools';

type Task = { id: number; label: string; points: number };

let nextId = 1;
const toTasks = (rows: { label: string; points: number }[]): Task[] =>
  rows.map((r) => ({ id: nextId++, label: r.label, points: r.points }));

// Homework scenario presets live in src/lib/tools.ts (HOMEWORK_CHART_PRESETS).
// The Ages 6–8 weekly grid is the default scenario.
const initial = HOMEWORK_CHART_PRESETS[0];

const markKey = (taskId: number, day: number) => `${taskId}:${day}`;

export default function HomeworkChartGenerator() {
  const [presetId, setPresetId] = useState(initial.id);
  const [chartTitle, setChartTitle] = useState(initial.title);
  const [childName, setChildName] = useState('');
  const [days, setDays] = useState<number[]>(initial.days);
  const [tasks, setTasks] = useState<Task[]>(() => toTasks(initial.tasks));
  const [dailyReward, setDailyReward] = useState(initial.rewards.daily.label);
  const [dailyCost, setDailyCost] = useState(initial.rewards.daily.cost);
  const [weekendReward, setWeekendReward] = useState(initial.rewards.weekend.label);
  const [weekendCost, setWeekendCost] = useState(initial.rewards.weekend.cost);
  // The auto-scoring grid: `${taskId}:${day}` marks a task finished that day;
  // every total below is derived from it, never typed in.
  const [marks, setMarks] = useState<Record<string, boolean>>({});

  const namedTasks = useMemo(() => tasks.filter((t) => t.label.trim()), [tasks]);
  const sortedDays = useMemo(() => [...days].sort((a, b) => a - b), [days]);
  const dailyPossible = useMemo(() => namedTasks.reduce((s, t) => s + t.points, 0), [namedTasks]);
  const weeklyPossible = dailyPossible * Math.max(sortedDays.length, 1);

  // Day totals along the bottom row — the grid adds the score itself.
  const dayTotals = useMemo(() => {
    const totals: Record<number, number> = {};
    for (const d of sortedDays) {
      totals[d] = namedTasks.reduce((s, t) => s + (marks[markKey(t.id, d)] ? t.points : 0), 0);
    }
    return totals;
  }, [namedTasks, sortedDays, marks]);

  // Each task's own week total down the corner column.
  const taskTotals = useMemo(() => {
    const totals: Record<number, number> = {};
    for (const t of namedTasks) {
      totals[t.id] = sortedDays.reduce((s, d) => s + (marks[markKey(t.id, d)] ? t.points : 0), 0);
    }
    return totals;
  }, [namedTasks, sortedDays, marks]);

  // The week total in the bottom-right cell.
  const weekTotal = useMemo(
    () => sortedDays.reduce((s, d) => s + (dayTotals[d] ?? 0), 0),
    [sortedDays, dayTotals],
  );

  const activePreset = useMemo(
    () => HOMEWORK_CHART_PRESETS.find((p) => p.id === presetId) ?? initial,
    [presetId],
  );
  const libraryItems = useMemo(
    () =>
      activePreset.library.filter(
        (l) => !tasks.some((t) => t.label.trim().toLowerCase() === l.label.toLowerCase()),
      ),
    [activePreset, tasks],
  );

  const loadPreset = (id: string) => {
    const p = HOMEWORK_CHART_PRESETS.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setChartTitle(p.title);
    setDays(p.days);
    setTasks(toTasks(p.tasks));
    setDailyReward(p.rewards.daily.label);
    setDailyCost(p.rewards.daily.cost);
    setWeekendReward(p.rewards.weekend.label);
    setWeekendCost(p.rewards.weekend.cost);
    setMarks({});
  };

  // Deep link: /tools/homework-chart-generator?preset=<id> preloads that scenario.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('preset');
    if (id && HOMEWORK_CHART_PRESETS.some((p) => p.id === id)) loadPreset(id);
  }, []);

  const toggleDay = (d: number) =>
    setDays((prev) => {
      if (prev.includes(d)) return prev.length > 1 ? prev.filter((x) => x !== d) : prev;
      return [...prev, d].sort((a, b) => a - b);
    });

  const setTask = (id: number, patch: Partial<Task>) =>
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));

  const addFromLibrary = (label: string, points: number) =>
    setTasks((prev) => (prev.length >= 6 ? prev : [...prev, { id: nextId++, label, points }]));

  const toggleMark = (taskId: number, day: number) =>
    setMarks((prev) => {
      const key = markKey(taskId, day);
      if (!prev[key]) return { ...prev, [key]: true };
      const next = { ...prev };
      delete next[key];
      return next;
    });

  // Inline styles on purpose: the mark cell and the unlocked-total highlight are
  // the only visuals this generator adds beyond the shared print CSS.
  const toggleStyle = (on: boolean): CSSProperties => ({
    display: 'block',
    width: '100%',
    minHeight: 30,
    padding: 0,
    border: 'none',
    borderRadius: 4,
    background: on ? '#14532d' : 'transparent',
    color: on ? '#ffffff' : 'transparent',
    fontSize: 15,
    fontWeight: 700,
    lineHeight: 1.2,
    cursor: 'pointer',
  });

  const totalStyle = (earned: number, cost: number): CSSProperties | undefined =>
    earned >= cost ? { background: '#dcfce7', fontWeight: 700 } : undefined;

  return (
    <div className="generator" id="generator">
      <div className="preset-tabs" role="tablist" aria-label="Homework scenario presets">
        {HOMEWORK_CHART_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={presetId === p.id}
            className={`preset-tab${presetId === p.id ? ' active' : ''}`}
            onClick={() => loadPreset(p.id)}
          >
            <strong>{p.name}</strong>
            <small>{p.ages}</small>
          </button>
        ))}
      </div>
      <p className="preset-note">
        Start from a homework scenario, then change anything below. Nothing is stored or sent — the chart is generated in
        your browser.
      </p>

      <div className="generator-grid">
        {/* ---------------- config ---------------- */}
        <div className="generator-config no-print">
          <div className="app-card">
            <h2>1 · Name the chart</h2>
            <div className="field">
              <label htmlFor="chart-title">Chart title</label>
              <input
                id="chart-title"
                value={chartTitle}
                maxLength={40}
                onChange={(e) => setChartTitle(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="child-name">Child&rsquo;s name (optional)</label>
              <input
                id="child-name"
                value={childName}
                maxLength={20}
                placeholder="e.g. Mia"
                onChange={(e) => setChildName(e.target.value)}
              />
            </div>
          </div>

          <div className="app-card">
            <h2>2 · List the tasks, set the points</h2>
            <p className="muted" style={{ margin: '0 0 12px', fontSize: 14 }}>
              3–5 tasks the sheet can verify the same way twice. Points 1–5 by difficulty — the hardest task pays most.
            </p>
            <div className="behavior-rows">
              {tasks.map((t, i) => (
                <div className="behavior-row" key={t.id}>
                  <span className="behavior-num" aria-hidden="true">{i + 1}</span>
                  <input
                    aria-label={`Task ${i + 1}`}
                    value={t.label}
                    maxLength={60}
                    onChange={(e) => setTask(t.id, { label: e.target.value })}
                  />
                  <select
                    aria-label={`Points for task ${i + 1}`}
                    value={t.points}
                    onChange={(e) => setTask(t.id, { points: Number(e.target.value) })}
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? 'pt' : 'pts'}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="icon-button"
                    aria-label={`Remove task ${i + 1}`}
                    disabled={tasks.length <= 1}
                    onClick={() => setTasks((prev) => prev.filter((x) => x.id !== t.id))}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
            {tasks.length < 6 && (
              <button
                type="button"
                className="btn btn-outline"
                style={{ minHeight: 40, fontSize: 14 }}
                onClick={() => setTasks((prev) => [...prev, { id: nextId++, label: '', points: 1 }])}
              >
                + Add task
              </button>
            )}
            {tasks.length < 6 && libraryItems.length > 0 && (
              <fieldset className="field" style={{ marginTop: 6 }}>
                <legend className="field-label">Quick add · {activePreset.ages}</legend>
                <div className="day-picker">
                  {libraryItems.map((l) => (
                    <button
                      key={l.label}
                      type="button"
                      className="library-chip"
                      onClick={() => addFromLibrary(l.label, l.points)}
                    >
                      + {l.label} <strong>{l.points} {l.points === 1 ? 'pt' : 'pts'}</strong>
                    </button>
                  ))}
                </div>
              </fieldset>
            )}
          </div>

          <div className="app-card">
            <h2>3 · Days on the grid</h2>
            <fieldset className="field">
              <legend className="field-label">Columns the week gets</legend>
              <div className="day-picker">
                {DAY_LABELS.map((d, i) => (
                  <button
                    key={d}
                    type="button"
                    className={`day-chip${days.includes(i + 1) ? ' on' : ''}`}
                    aria-pressed={days.includes(i + 1)}
                    onClick={() => toggleDay(i + 1)}
                  >
                    {DAY_SHORT[i]}
                  </button>
                ))}
              </div>
            </fieldset>
            <p className="muted" style={{ fontSize: 13, margin: '10px 0 0' }}>
              Keep the weekend columns only if homework really happens then — the 7-day preset is for reading and
              catch-up.
            </p>
          </div>

          <div className="app-card">
            <h2>4 · Set the two rewards</h2>
            <div className="reward-row">
              <div className="field">
                <label htmlFor="daily-reward">Same-day reward</label>
                <input
                  id="daily-reward"
                  value={dailyReward}
                  maxLength={60}
                  onChange={(e) => setDailyReward(e.target.value)}
                />
              </div>
              <div className="field cost">
                <label htmlFor="daily-cost">Cost</label>
                <input
                  id="daily-cost"
                  type="number"
                  min={1}
                  max={999}
                  value={dailyCost}
                  onChange={(e) => setDailyCost(Math.max(1, Number(e.target.value) || 1))}
                />
              </div>
            </div>
            <div className="reward-row">
              <div className="field">
                <label htmlFor="weekend-reward">Weekend reward</label>
                <input
                  id="weekend-reward"
                  value={weekendReward}
                  maxLength={60}
                  onChange={(e) => setWeekendReward(e.target.value)}
                />
              </div>
              <div className="field cost">
                <label htmlFor="weekend-cost">Cost</label>
                <input
                  id="weekend-cost"
                  type="number"
                  min={1}
                  max={999}
                  value={weekendCost}
                  onChange={(e) => setWeekendCost(Math.max(1, Number(e.target.value) || 1))}
                />
              </div>
            </div>
            <p className="muted" style={{ fontSize: 13, margin: '10px 0 0' }}>
              A day&rsquo;s possible score is {dailyPossible} pts, so the same-day reward should cost about half of that;
              the weekend reward should cost a few good days together. Totals that reach a reward price turn green in the
              grid.
            </p>
          </div>

          <button type="button" className="btn btn-primary print-btn" onClick={() => window.print()}>
            Print / Save as PDF
          </button>
          <p className="muted" style={{ fontSize: 13, margin: '10px 0 0' }}>
            In the print dialog choose &ldquo;Save as PDF&rdquo; for a file, or your printer for paper. The print layout
            strips everything except the chart.
          </p>
        </div>

        {/* ---------------- preview / print sheet ---------------- */}
        <div className="generator-preview">
          <div className="print-sheet">
            <div className="sheet-head">
              <h2>{chartTitle || 'My Weekly Homework Chart'}</h2>
              {childName.trim() ? <p className="sheet-for">for {childName.trim()}</p> : null}
            </div>
            <div className="chart-scroll">
              <table className="chart-table">
                <thead>
                  <tr>
                    <th className="chart-behavior-head">Task</th>
                    {sortedDays.map((d) => (
                      <th key={d} scope="col">{DAY_SHORT[dayIndex(d)]}</th>
                    ))}
                    <th className="chart-total-head">Wk</th>
                  </tr>
                </thead>
                <tbody>
                  {namedTasks.map((t) => (
                    <tr key={t.id}>
                      <th scope="row">
                        {t.label}
                        <span className="row-points"> {t.points} {t.points === 1 ? 'pt' : 'pts'}</span>
                      </th>
                      {sortedDays.map((d) => {
                        const done = Boolean(marks[markKey(t.id, d)]);
                        return (
                          <td key={d} className="chart-cell" style={{ padding: 0 }}>
                            <button
                              type="button"
                              aria-pressed={done}
                              aria-label={`${t.label} — done on ${DAY_LABELS[dayIndex(d)]}`}
                              title="Mark done / undo"
                              style={toggleStyle(done)}
                              onClick={() => toggleMark(t.id, d)}
                            >
                              ✓
                            </button>
                          </td>
                        );
                      })}
                      <td
                        className="chart-total"
                        style={totalStyle(taskTotals[t.id] ?? 0, Number.POSITIVE_INFINITY)}
                      >
                        {taskTotals[t.id] ? `${taskTotals[t.id]} ${taskTotals[t.id] === 1 ? 'pt' : 'pts'}` : ''}
                      </td>
                    </tr>
                  ))}
                  <tr>
                    <th scope="row">Day total</th>
                    {sortedDays.map((d) => (
                      <td key={d} className="chart-total" style={totalStyle(dayTotals[d] ?? 0, dailyCost)}>
                        {dayTotals[d] ? `${dayTotals[d]} ${dayTotals[d] === 1 ? 'pt' : 'pts'}` : ''}
                      </td>
                    ))}
                    <td className="chart-total" style={totalStyle(weekTotal, weekendCost)}>
                      {weekTotal ? `${weekTotal} ${weekTotal === 1 ? 'pt' : 'pts'}` : ''}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="sheet-rewards">
              <h3>Rewards</h3>
              <p>
                <strong>{dailyCost} {dailyCost === 1 ? 'pt' : 'pts'}</strong> — {dailyReward}
              </p>
              <p>
                <strong>{weekendCost} {weekendCost === 1 ? 'pt' : 'pts'}</strong> — {weekendReward}
              </p>
            </div>
            <div className="sheet-foot">
              <p>
                Possible per day: <strong>{dailyPossible} {dailyPossible === 1 ? 'pt' : 'pts'}</strong>
                {' · '}
                per week: <strong>{weeklyPossible} {weeklyPossible === 1 ? 'pt' : 'pts'}</strong>
              </p>
              <p className="sheet-week-total">
                This week earned: {weekTotal} of {weeklyPossible} {weekTotal === 1 ? 'pt' : 'pts'}
              </p>
            </div>
          </div>
          <p className="preview-note no-print">
            Live preview — click a cell to mark the task done that day; the grid adds the day totals along the bottom and
            the week total in the corner itself.
          </p>
        </div>
      </div>
    </div>
  );
}
