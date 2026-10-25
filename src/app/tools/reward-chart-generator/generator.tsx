'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  CHART_PRESETS,
  CHART_THEMES,
  DAY_LABELS,
  DAY_SHORT,
  dayIndex,
  type ChartMode,
} from '@/lib/tools';

const AUTH_URL = '/api/auth/google/login?redirectTo=%2Fapp%2Fprogress';

type Behavior = { id: number; label: string; points: number };

let nextId = 1;
const toBehaviors = (rows: { label: string; points: number }[]): Behavior[] =>
  rows.map((r) => ({ id: nextId++, label: r.label, points: r.points }));

const initial = CHART_PRESETS[1]; // Early Grades (Ages 6-8) — the classic default

export default function RewardChartGenerator() {
  const [presetId, setPresetId] = useState(initial.id);
  const [chartTitle, setChartTitle] = useState('Homework Reward Chart');
  const [childName, setChildName] = useState('');
  const [mode, setMode] = useState<ChartMode>(initial.mode);
  const [scaleMax, setScaleMax] = useState(initial.scale);
  const [days, setDays] = useState<number[]>(initial.days);
  const [behaviors, setBehaviors] = useState<Behavior[]>(toBehaviors(initial.behaviors));
  const [dailyReward, setDailyReward] = useState(initial.rewards.daily.label);
  const [dailyCost, setDailyCost] = useState(initial.rewards.daily.cost);
  const [weeklyReward, setWeeklyReward] = useState(initial.rewards.weekly.label);
  const [weeklyCost, setWeeklyCost] = useState(initial.rewards.weekly.cost);
  const [theme, setTheme] = useState(CHART_THEMES[0].id);
  const [printed, setPrinted] = useState(false);

  const unit = mode === 'stars' ? 'star' : 'pt';
  const plural = mode === 'stars' ? 'stars' : 'pts';

  useEffect(() => {
    const onAfter = () => setPrinted(true);
    window.addEventListener('afterprint', onAfter);
    return () => window.removeEventListener('afterprint', onAfter);
  }, []);

  const loadPreset = (id: string) => {
    const p = CHART_PRESETS.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setMode(p.mode);
    setScaleMax(p.scale);
    setDays(p.days);
    setBehaviors(toBehaviors(p.behaviors));
    setDailyReward(p.rewards.daily.label);
    setDailyCost(p.rewards.daily.cost);
    setWeeklyReward(p.rewards.weekly.label);
    setWeeklyCost(p.rewards.weekly.cost);
    setChartTitle(p.title ?? 'Homework Reward Chart');
  };

  // Deep link: /tools/reward-chart-generator?preset=<id> preloads that preset
  // (e.g. the goal-chart preset linked from the second-semester goals guide).
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('preset');
    if (id && CHART_PRESETS.some((p) => p.id === id)) loadPreset(id);
  }, []);

  const toggleDay = (d: number) =>
    setDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d].sort((a, b) => a - b)));

  const setBehavior = (id: number, patch: Partial<Behavior>) =>
    setBehaviors((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));

  const activePreset = useMemo(() => CHART_PRESETS.find((p) => p.id === presetId) ?? initial, [presetId]);
  const libraryItems = useMemo(
    () =>
      activePreset.library.filter(
        (l) => !behaviors.some((b) => b.label.trim().toLowerCase() === l.label.toLowerCase()),
      ),
    [activePreset, behaviors],
  );
  const addFromLibrary = (label: string, points: number) =>
    setBehaviors((prev) => (prev.length >= 8 ? prev : [...prev, { id: nextId++, label, points }]));

  const dailyMax = useMemo(() => behaviors.reduce((s, b) => s + b.points, 0), [behaviors]);
  const weeklyMax = dailyMax * Math.max(days.length, 1);
  const sortedDays = useMemo(() => [...days].sort((a, b) => a - b), [days]);

  const print = () => {
    setPrinted(true); // afterprint also fires, but set early so the CTA is ready
    window.print();
  };

  return (
    <div className="generator" id="generator">
      <div className="preset-tabs" role="tablist" aria-label="Ready-made templates">
        {CHART_PRESETS.map((p) => (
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
        Start from a ready-made template, then change anything below. Nothing is stored or sent — the chart is generated in your browser.
      </p>

      <div className="generator-grid">
        {/* ---------------- config ---------------- */}
        <div className="generator-config no-print">
          <div className="app-card">
            <h2>1 · Name the chart</h2>
            <div className="field">
              <label htmlFor="chart-title">Chart title</label>
              <input id="chart-title" value={chartTitle} maxLength={40} onChange={(e) => setChartTitle(e.target.value)} />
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
            <fieldset className="field">
              <legend className="field-label">Print theme</legend>
              <div className="day-picker">
                {CHART_THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className={`day-chip theme-chip theme-${t.id}${theme === t.id ? ' on' : ''}`}
                    aria-pressed={theme === t.id}
                    onClick={() => setTheme(t.id)}
                  >
                    {t.name} <small>{t.hint}</small>
                  </button>
                ))}
              </div>
            </fieldset>
          </div>

          <div className="app-card">
            <h2>2 · Pick the behaviors</h2>
            <p className="muted" style={{ margin: '0 0 12px', fontSize: 14 }}>
              3–5 behaviors your child controls. Points 1–{scaleMax} by difficulty — the hard one pays most.
            </p>
            <div className="behavior-rows">
              {behaviors.map((b, i) => (
                <div key={b.id} className="behavior-row">
                  <span className="behavior-num" aria-hidden="true">{i + 1}</span>
                  <input
                    aria-label={`Behavior ${i + 1}`}
                    value={b.label}
                    maxLength={48}
                    onChange={(e) => setBehavior(b.id, { label: e.target.value })}
                  />
                  <select
                    aria-label={`Points for behavior ${i + 1}`}
                    value={Math.min(b.points, scaleMax)}
                    onChange={(e) => setBehavior(b.id, { points: Number(e.target.value) })}
                  >
                    {Array.from({ length: scaleMax }, (_, n) => n + 1).map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? unit : plural}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="icon-button"
                    aria-label={`Remove behavior ${i + 1}`}
                    disabled={behaviors.length <= 1}
                    onClick={() => setBehaviors((prev) => prev.filter((x) => x.id !== b.id))}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
            {behaviors.length < 8 && (
              <button
                type="button"
                className="btn btn-outline"
                style={{ minHeight: 40, fontSize: 14 }}
                onClick={() => setBehaviors((prev) => [...prev, { id: nextId++, label: '', points: 1 }])}
              >
                + Add behavior
              </button>
            )}
            {behaviors.length < 8 && libraryItems.length > 0 && (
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
                      + {l.label} <strong>{l.points} {l.points === 1 ? unit : plural}</strong>
                    </button>
                  ))}
                </div>
              </fieldset>
            )}
          </div>

          <div className="app-card">
            <h2>3 · Days &amp; scoring</h2>
            <fieldset className="field">
              <legend className="field-label">Days on the chart</legend>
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
            <fieldset className="field">
              <legend className="field-label">Marks</legend>
              <div className="day-picker">
                <button type="button" className={`day-chip${mode === 'stars' ? ' on' : ''}`} aria-pressed={mode === 'stars'} onClick={() => setMode('stars')}>
                  ★ Stars (younger kids)
                </button>
                <button type="button" className={`day-chip${mode === 'points' ? ' on' : ''}`} aria-pressed={mode === 'points'} onClick={() => setMode('points')}>
                  # Points (ages 8+)
                </button>
              </div>
            </fieldset>
          </div>

          <div className="app-card">
            <h2>4 · Set the rewards</h2>
            <div className="reward-row">
              <div className="field">
                <label htmlFor="daily-reward">Same-day reward</label>
                <input id="daily-reward" value={dailyReward} maxLength={60} onChange={(e) => setDailyReward(e.target.value)} />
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
                <label htmlFor="weekly-reward">Weekly reward</label>
                <input id="weekly-reward" value={weeklyReward} maxLength={60} onChange={(e) => setWeeklyReward(e.target.value)} />
              </div>
              <div className="field cost">
                <label htmlFor="weekly-cost">Cost</label>
                <input
                  id="weekly-cost"
                  type="number"
                  min={1}
                  max={999}
                  value={weeklyCost}
                  onChange={(e) => setWeeklyCost(Math.max(1, Number(e.target.value) || 1))}
                />
              </div>
            </div>
            <p className="muted" style={{ fontSize: 13, margin: '10px 0 0' }}>
              Keep the same-day reward reachable within 1–2 days of earning. The weekly reward teaches waiting — but only once the daily one works.
            </p>
          </div>

          <button type="button" className="btn btn-primary print-btn" onClick={print}>
            Print / Save as PDF
          </button>
          <p className="muted" style={{ fontSize: 13, margin: '10px 0 0' }}>
            In the print dialog choose &ldquo;Save as PDF&rdquo; for a file, or your printer for paper. The print layout strips everything except the chart.
          </p>
        </div>

        {/* ---------------- preview / print sheet ---------------- */}
        <div className="generator-preview">
          <div className="print-sheet" data-theme={theme} role="img" aria-label="Reward chart preview">
            <div className="sheet-head">
              <h2>{chartTitle || 'Homework Reward Chart'}</h2>
              {childName.trim() ? <p className="sheet-for">for {childName.trim()}</p> : null}
            </div>
            <div className="chart-scroll">
              <table className="chart-table">
                <thead>
                  <tr>
                    <th className="chart-behavior-head">Behavior</th>
                    {sortedDays.map((d) => (
                      <th key={d} scope="col">{DAY_SHORT[dayIndex(d)]}</th>
                    ))}
                    <th className="chart-total-head">Wk</th>
                  </tr>
                </thead>
                <tbody>
                  {behaviors
                    .filter((b) => b.label.trim())
                    .map((b) => (
                      <tr key={b.id}>
                        <th scope="row">
                          {b.label}
                          <span className="row-points"> {b.points} {b.points === 1 ? unit : plural}</span>
                        </th>
                        {sortedDays.map((d) => (
                          <td key={d} className="chart-cell" />
                        ))}
                        <td className="chart-total" />
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            <div className="sheet-rewards">
              <h3>Rewards</h3>
              <p>
                <strong>{dailyCost} {dailyCost === 1 ? unit : plural}</strong> — {dailyReward}
              </p>
              <p>
                <strong>{weeklyCost} {weeklyCost === 1 ? unit : plural}</strong> — {weeklyReward}
              </p>
            </div>
            <div className="sheet-foot">
              <p>
                Possible per day: <strong>{dailyMax} {dailyMax === 1 ? unit : plural}</strong>
                {' · '}
                per week: <strong>{weeklyMax} {plural}</strong>
              </p>
              <p className="sheet-week-total">This week I earned: ______ {plural}</p>
            </div>
          </div>
          <p className="preview-note no-print">Live preview — this is exactly what prints.</p>

          {printed && (
            <div className="print-cta no-print" role="status">
              <h3>Printed charts have a famous failure mode</h3>
              <p>
                By week two, nobody remembers the stars. Homework Tracker runs the same system automatically — points tally
                themselves, your child checks off their own tasks, and you send a reminder from your phone in one tap.
              </p>
              <div className="cta-actions">
                <a className="btn btn-primary" href={AUTH_URL}>Turn this chart into automatic points</a>
                <a className="btn btn-outline" href="/signup">Learn about the free trial</a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
