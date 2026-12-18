'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { trackSiteEvent } from '@/lib/site-events';

/**
 * Dedicated ADHD homework checklist generator (change strat-2026-12-16-262cf972).
 * Follows the routine-checklist-generator pattern — preset tabs, a config
 * column, a .print-sheet preview, client-only lazy loading, and the same site
 * event pipeline — but builds a same-day checklist instead of a weekly grid:
 * presets follow the evening's stepwise phases (in the door / homework block /
 * wrap-up), every step carries exactly one checkbox and one point value, and
 * ticking keeps a running total on screen. The shared print stylesheet in
 * globals.css (keyed on .generator / .print-sheet / .no-print) strips the
 * controls and prints the sheet; the tick overlay is .no-print, so printed
 * boxes are always empty — a fresh checklist every reprint. No pricing copy.
 */

type AdhdStep = { id: number; label: string; points: number; done: boolean };

type AdhdPreset = {
  id: string;
  name: string;
  tag: string;
  /** Shown under the preset tabs instead of the generic note. */
  note?: string;
  /** Default printed sheet title for this preset. */
  title: string;
  steps: { label: string; points: number }[];
};

const GENERIC_NOTE =
  'Start from a phase of the evening, then change any step or point below. Ticking is optional — on screen it keeps a running total; printing always gives empty boxes for a fresh sheet. Nothing is stored or sent — the checklist is generated in your browser.';

const PRESETS: AdhdPreset[] = [
  {
    id: 'after-school',
    name: 'Whole Evening',
    tag: 'In the door → homework → wrap-up',
    note: 'The whole evening in six steps: the entry ramp in the door, the homework block hardest-first, then the wrap-up that stages tomorrow. Three to six steps is the ceiling — resist adding a seventh.',
    title: 'My ADHD Homework Checklist',
    steps: [
      { label: 'Backpack on its hook, shoes away', points: 1 },
      { label: 'Snack and water at the table (screens off)', points: 1 },
      { label: 'Write tonight’s list — hardest subject first', points: 2 },
      { label: 'Hardest subject: one page or block, timer on', points: 3 },
      { label: 'Finish the rest of the list', points: 2 },
      { label: 'Folder in the bag, backpack by the door', points: 1 },
    ],
  },
  {
    id: 'door',
    name: 'In the Door',
    tag: 'The first ten minutes',
    note: 'For the child who stalls at the backpack: four cheap wins in the first ten minutes, so momentum arrives before the hardest subject does.',
    title: 'In-the-Door Checklist',
    steps: [
      { label: 'Backpack on its hook — same spot every day', points: 1 },
      { label: 'Shoes away, coat hung up', points: 1 },
      { label: 'Snack and water at the table', points: 1 },
      { label: 'Say the first task out loud, timer on', points: 2 },
    ],
  },
  {
    id: 'homework',
    name: 'Homework Block',
    tag: 'Hardest first · one block at a time',
    note: 'The homework block as its own checklist: one row per block of work, hardest subject first, each row finishable in one sitting with a timer running.',
    title: 'Homework Block Checklist',
    steps: [
      { label: 'Write tonight’s list, hardest subject first', points: 2 },
      { label: 'Hardest subject: one page or block, timer on', points: 3 },
      { label: 'Five-minute movement break, timer on again', points: 1 },
      { label: 'Finish the rest of the list', points: 2 },
      { label: 'Finished work into the homework folder', points: 2 },
    ],
  },
  {
    id: 'wrap',
    name: 'Wrap-Up',
    tag: 'Close the evening · stage tomorrow',
    note: 'The closing rows that make tomorrow morning cheap — plus the point count your child reads out loud at the fixed evening moment.',
    title: 'Wrap-Up Checklist',
    steps: [
      { label: 'Homework folder back in the backpack', points: 2 },
      { label: 'Backpack by the door', points: 1 },
      { label: 'Desk clear, chair pushed in', points: 1 },
      { label: 'Count the points out loud', points: 2 },
    ],
  },
];

let nextId = 1;
const toSteps = (rows: { label: string; points: number }[]): AdhdStep[] =>
  rows.map((r) => ({ id: nextId++, label: r.label, points: r.points, done: false }));

const initial = PRESETS[0]; // Whole Evening — the ADHD after-school default

export default function AdhdHomeworkChecklistGenerator() {
  const [presetId, setPresetId] = useState(initial.id);
  const [chartTitle, setChartTitle] = useState(initial.title);
  const [childName, setChildName] = useState('');
  const [steps, setSteps] = useState<AdhdStep[]>(toSteps(initial.steps));
  const [printed, setPrinted] = useState(false);

  useEffect(() => {
    const onAfter = () => setPrinted(true);
    window.addEventListener('afterprint', onAfter);
    return () => window.removeEventListener('afterprint', onAfter);
  }, []);

  // Funnel events, same pipeline as the routine checklist generator
  // (trackSiteEvent -> POST /api/_site/events): routine_tool_used on open and
  // on preset load (reason: tool_open / generate) and routine_tool_result when
  // the sheet is delivered to the print dialog (reason: print). Reason codes
  // only — never checklist content, visitor input, or anything that
  // identifies the visitor.
  const toolOpenReported = useRef(false);
  useEffect(() => {
    if (toolOpenReported.current) return;
    toolOpenReported.current = true;
    trackSiteEvent('routine_tool_used', { reason: 'tool_open' });
  }, []);

  const loadPreset = (id: string) => {
    const p = PRESETS.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setChartTitle(p.title);
    setSteps(toSteps(p.steps));
  };

  const setStep = (id: number, patch: Partial<AdhdStep>) =>
    setSteps((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));

  const setPoints = (id: number, raw: string) => {
    const n = parseInt(raw, 10);
    setStep(id, { points: Number.isFinite(n) ? Math.min(5, Math.max(1, n)) : 1 });
  };

  const sheetSteps = useMemo(() => steps.filter((s) => s.label.trim()), [steps]);
  const totalPoints = useMemo(() => sheetSteps.reduce((sum, s) => sum + s.points, 0), [sheetSteps]);
  const earnedPoints = useMemo(
    () => sheetSteps.reduce((sum, s) => (s.done ? sum + s.points : sum), 0),
    [sheetSteps],
  );

  const print = () => {
    setPrinted(true); // afterprint also fires, but set early so the note is ready
    trackSiteEvent('routine_tool_result', { reason: 'print' });
    window.print();
  };

  return (
    <div className="generator" id="generator">
      {/* Local styles for the tick box: the tick overlay carries .no-print so
          printed boxes are always empty, whatever was ticked on screen. */}
      <style>{`
        .adhd-box { position: relative; display: inline-grid; place-items: center; width: 30px; height: 30px; padding: 0; border: 2px solid var(--t-border, #d8cbc2); border-radius: 8px; background: #fff; cursor: pointer; }
        .adhd-tick { position: absolute; inset: -2px; display: grid; place-items: center; border-radius: 8px; background: #eaf4ee; color: var(--completed, #387a5a); font-size: 16px; font-weight: 900; line-height: 1; }
        @media (max-width: 480px) { .behavior-row input.adhd-points { grid-column: 2 / 4; } }
      `}</style>

      <div className="preset-tabs" role="tablist" aria-label="Ready-made ADHD checklist phases">
        {PRESETS.map((p) => (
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
        {PRESETS.find((p) => p.id === presetId)?.note ?? GENERIC_NOTE}
      </p>

      <div className="generator-grid">
        {/* ---------------- config ---------------- */}
        <div className="generator-config no-print">
          <div className="app-card">
            <h2>1 · Name the checklist</h2>
            <div className="field">
              <label htmlFor="adhd-chart-title">Checklist title</label>
              <input id="adhd-chart-title" value={chartTitle} maxLength={40} onChange={(e) => setChartTitle(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="adhd-child-name">Child’s name (optional)</label>
              <input
                id="adhd-child-name"
                value={childName}
                maxLength={20}
                placeholder="e.g. Mia"
                onChange={(e) => setChildName(e.target.value)}
              />
            </div>
          </div>

          <div className="app-card">
            <h2>2 · Set the steps and their points</h2>
            <p className="muted" style={{ margin: '0 0 12px', fontSize: 14 }}>
              Three to six steps, in the order they happen. One checkbox and one score per step: 1 point for routine
              rows, 2–3 for the ones your child avoids — hardest first pays most.
            </p>
            <div className="behavior-rows">
              {steps.map((s, i) => (
                <div key={s.id} className="behavior-row">
                  <span className="behavior-num" aria-hidden="true">{i + 1}</span>
                  <input
                    aria-label={`Step ${i + 1}`}
                    value={s.label}
                    maxLength={80}
                    placeholder="e.g. Hardest subject first"
                    onChange={(e) => setStep(s.id, { label: e.target.value })}
                  />
                  <input
                    aria-label={`Points for step ${i + 1}`}
                    className="adhd-points"
                    style={{ textAlign: 'center', fontVariantNumeric: 'tabular-nums' }}
                    inputMode="numeric"
                    maxLength={1}
                    value={s.points}
                    onChange={(e) => setPoints(s.id, e.target.value)}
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
            {steps.length < 8 && (
              <button
                type="button"
                className="btn btn-outline"
                style={{ minHeight: 40, fontSize: 14 }}
                onClick={() => setSteps((prev) => [...prev, { id: nextId++, label: '', points: 1, done: false }])}
              >
                + Add step
              </button>
            )}
          </div>

          <div className="app-card">
            <h2>3 · Tick as you go — or print and tick with a pen</h2>
            <p className="muted" style={{ margin: 0, fontSize: 14, lineHeight: 1.6 }}>
              Ticking a box in the preview keeps the running total underneath it — {earnedPoints} of {totalPoints}{' '}
              points so far. Prefer paper? Print gives empty boxes, and the total gets added by hand at the fixed
              evening moment. On screen or on paper, your child does the counting.
            </p>
          </div>

          <button type="button" className="btn btn-primary print-btn" onClick={print}>
            Print / Save as PDF
          </button>
          <p className="muted" style={{ fontSize: 13, margin: '10px 0 0' }}>
            One page: the title, a date line, the steps in order with an empty box and the points on every row, and a
            total line to add tonight. Reprint a fresh sheet every evening.
          </p>
        </div>

        {/* ---------------- preview / print sheet ---------------- */}
        <div className="generator-preview">
          <div className="print-sheet">
            <div className="sheet-head">
              <h2>{chartTitle || 'My ADHD Homework Checklist'}</h2>
              {childName.trim() ? <p className="sheet-for">for {childName.trim()}</p> : null}
              <p className="sheet-for" style={{ margin: '0 0 12px' }}>Date: ____________________</p>
            </div>
            <div className="chart-scroll">
              <table className="chart-table">
                <thead>
                  <tr>
                    <th scope="col" style={{ width: '14%' }}>Done</th>
                    <th scope="col" className="chart-behavior-head" style={{ width: '70%' }}>Step</th>
                    <th scope="col" style={{ width: '16%' }}>Points</th>
                  </tr>
                </thead>
                <tbody>
                  {sheetSteps.map((s) => (
                    <tr key={s.id}>
                      <td className="chart-cell">
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={s.done}
                          aria-label={`Tick: ${s.label}`}
                          className="adhd-box"
                          onClick={() => setStep(s.id, { done: !s.done })}
                        >
                          {s.done && <span className="adhd-tick no-print" aria-hidden="true">✓</span>}
                        </button>
                      </td>
                      <th scope="row">{s.label}</th>
                      <td className="chart-cell">
                        <span className="row-points">{s.points} pt{s.points === 1 ? '' : 's'}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="sheet-foot">
              <p className="sheet-week-total">Points earned tonight: ______________ (add the ticked rows)</p>
              <p>Tick the box the moment the step is done — then add the points at the same fixed moment every evening.</p>
            </div>
          </div>
          <p className="preview-note no-print" role="status">
            Running total: {earnedPoints} of {totalPoints} points ticked — live preview; this is exactly what prints,
            with the boxes empty.
          </p>
          {printed && (
            <div className="print-cta no-print" role="status">
              <h3>Fresh sheet, every evening</h3>
              <p>
                The checklist is meant to be reprinted, not laminated: empty boxes every evening, rows that can
                shrink after a hard day, and tomorrow’s plan decided tonight. Reprint from the button above — or
                keep ticking on screen and let the running total do the counting.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
