'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { trackSiteEvent } from '@/lib/site-events';
import { DAY_LABELS, DAY_SHORT, ROUTINE_PRESETS, dayIndex } from '@/lib/tools';

const AUTH_URL = '/api/auth/google/login?redirectTo=%2Fapp%2Fprogress';

type Step = { id: number; time: string; label: string; icon?: string; weekly?: boolean };

let nextId = 1;
const toSteps = (rows: { time: string; label: string; icon?: string; weekly?: boolean }[]): Step[] =>
  rows.map((r) => ({ id: nextId++, time: r.time, label: r.label, icon: r.icon, weekly: r.weekly }));

const initial = ROUTINE_PRESETS[1]; // After-School Routine — the classic default

export default function RoutineChecklistGenerator() {
  const [presetId, setPresetId] = useState(initial.id);
  const [chartTitle, setChartTitle] = useState(initial.title);
  const [childName, setChildName] = useState('');
  const [days, setDays] = useState<number[]>(initial.days);
  const [steps, setSteps] = useState<Step[]>(toSteps(initial.steps));
  const [printed, setPrinted] = useState(false);

  useEffect(() => {
    const onAfter = () => setPrinted(true);
    window.addEventListener('afterprint', onAfter);
    return () => window.removeEventListener('afterprint', onAfter);
  }, []);

  // Funnel events (change strat-2026-12-11-2d327c61), reported through the
  // site's single event pipeline (trackSiteEvent -> POST /api/_site/events):
  // routine_tool_used when the tool is used and routine_tool_result when the
  // result is delivered, each with a short reason code (tool_open /
  // generate / print) so the owner can judge paid timing after 7 days.
  // Reason codes only — never routine content, visitor input, or anything
  // that identifies the visitor.
  const toolOpenReported = useRef(false);
  useEffect(() => {
    // The generator is client-only, so this mount is the moment the tool
    // opens in the browser, not a page view.
    if (toolOpenReported.current) return;
    toolOpenReported.current = true;
    trackSiteEvent('routine_tool_used', { reason: 'tool_open' });
  }, []);

  const loadPreset = (id: string) => {
    const p = ROUTINE_PRESETS.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setChartTitle(p.title);
    setDays(p.days);
    setSteps(toSteps(p.steps));
  };

  // Deep link: /tools/routine-checklist-generator?preset=<id> preloads that
  // preset (e.g. the reading-log preset linked from the reading routine guide).
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('preset');
    if (id && ROUTINE_PRESETS.some((p) => p.id === id)) loadPreset(id);
  }, []);

  const toggleDay = (d: number) =>
    setDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d].sort((a, b) => a - b)));

  const setStep = (id: number, patch: Partial<Step>) =>
    setSteps((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));

  const sortedDays = useMemo(() => [...days].sort((a, b) => a - b), [days]);

  const print = () => {
    setPrinted(true); // afterprint also fires, but set early so the CTA is ready
    // The result moment: the finished checklist is delivered to the print
    // dialog / save-as-PDF. Sent before window.print() so the event goes out.
    trackSiteEvent('routine_tool_result', { reason: 'print' });
    window.print();
  };

  return (
    <div className="generator" id="generator">
      <div className="preset-tabs" role="tablist" aria-label="Ready-made routines">
        {ROUTINE_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={presetId === p.id}
            className={`preset-tab${presetId === p.id ? ' active' : ''}`}
            onClick={() => {
              // Picking a preset generates that checklist — a tool-use moment.
              trackSiteEvent('routine_tool_used', { reason: 'generate' });
              loadPreset(p.id);
            }}
          >
            <strong>{p.name}</strong>
            <small>{p.tag}</small>
          </button>
        ))}
      </div>
      <p className="preset-note">
        {ROUTINE_PRESETS.find((p) => p.id === presetId)?.note ??
          'Start from a ready-made routine, then change any time or step below. Nothing is stored or sent — the checklist is generated in your browser.'}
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
          </div>

          <div className="app-card">
            <h2>2 · Set the routine steps</h2>
            <p className="muted" style={{ margin: '0 0 12px', fontSize: 14 }}>
              4–8 steps in the order they happen. Times are a starting point — yours will differ, so change them.
            </p>
            <div className="behavior-rows">
              {steps.map((s, i) => (
                <div key={s.id} className="routine-row">
                  <span className="behavior-num" aria-hidden="true">{i + 1}</span>
                  {s.weekly ? (
                    <span className="row-weekly-badge" role="img" aria-label="Weekly (Sunday) row">
                      Sunday
                    </span>
                  ) : (
                    <input
                      aria-label={`Time for step ${i + 1}`}
                      className="routine-time"
                      value={s.time}
                      maxLength={12}
                      placeholder="4:15"
                      onChange={(e) => setStep(s.id, { time: e.target.value })}
                    />
                  )}
                  <input
                    aria-label={`Picture for step ${i + 1} (emoji, optional)`}
                    className="routine-icon"
                    value={s.icon ?? ''}
                    maxLength={4}
                    placeholder="🙂"
                    onChange={(e) => setStep(s.id, { icon: e.target.value })}
                  />
                  <input
                    aria-label={`Step ${i + 1}`}
                    value={s.label}
                    maxLength={56}
                    placeholder="e.g. Hardest subject first"
                    onChange={(e) => setStep(s.id, { label: e.target.value })}
                  />
                  <button
                    type="button"
                    className="icon-button"
                    aria-label={`Remove step ${i + 1}`}
                    disabled={steps.length <= 1}
                    onClick={() => setSteps((prev) => prev.filter((x) => x.id !== s.id))}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
            {steps.length < 10 && (
              <button
                type="button"
                className="btn btn-outline"
                style={{ minHeight: 40, fontSize: 14 }}
                onClick={() => setSteps((prev) => [...prev, { id: nextId++, time: '', label: '' }])}
              >
                + Add step
              </button>
            )}
          </div>

          <div className="app-card">
            <h2>3 · Pick the days</h2>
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
            <p className="muted" style={{ fontSize: 13, margin: '10px 0 0' }}>
              One column per day for a week-long chart — or pick a single day for a one-off checklist that gets thrown
              away when it&rsquo;s done.
            </p>
          </div>

          <button type="button" className="btn btn-primary print-btn" onClick={print}>
            Print / Save as PDF
          </button>
          <p className="muted" style={{ fontSize: 13, margin: '10px 0 0' }}>
            In the print dialog choose &ldquo;Save as PDF&rdquo; for a file, or your printer for paper. The print layout strips
            everything except the checklist.
          </p>
        </div>

        {/* ---------------- preview / print sheet ---------------- */}
        <div className="generator-preview">
          <div className="print-sheet" role="img" aria-label="Routine checklist preview">
            <div className="sheet-head">
              <h2>{chartTitle || 'Routine Checklist'}</h2>
              {childName.trim() ? <p className="sheet-for">for {childName.trim()}</p> : null}
            </div>
            <div className="chart-scroll">
              <table className="chart-table">
                <thead>
                  <tr>
                    <th className="chart-behavior-head">Step</th>
                    {sortedDays.map((d) => (
                      <th key={d} scope="col">{DAY_SHORT[dayIndex(d)]}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {steps
                    .filter((s) => s.label.trim())
                    .map((s) => (
                      <tr key={s.id}>
                        <th scope="row">
                          {s.icon?.trim() && <span className="row-icon" aria-hidden="true">{s.icon.trim()}</span>}
                          {s.weekly ? (
                            <span className="row-weekly">Sunday</span>
                          ) : (
                            s.time.trim() && <span className="row-time">{s.time.trim()}</span>
                          )}
                          {s.label}
                        </th>
                        {sortedDays.map((d) => (
                          <td key={d} className="chart-cell" />
                        ))}
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            <div className="sheet-foot">
              <p className="sheet-week-total">Week of: ____________________</p>
              <p>Child checks the box when the step is done — no reminders, no renegotiating.</p>
            </div>
          </div>
          <p className="preview-note no-print">Live preview — this is exactly what prints.</p>

          {printed && (
            <div className="print-cta no-print" role="status">
              <h3>Printed routines have a famous failure mode</h3>
              <p>
                By week two, the chart is still on the fridge but nobody follows it. Homework Tracker runs the same routine
                automatically — reminders arrive at each step&rsquo;s time, your child checks off their own list, and you see
                from your phone whether it happened.
              </p>
              <div className="cta-actions">
                <a className="btn btn-primary" href={AUTH_URL}>Turn this routine into automatic reminders</a>
                <a className="btn btn-outline" href="/signup">Learn about the free trial</a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
