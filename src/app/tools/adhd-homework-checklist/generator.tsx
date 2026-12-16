'use client';

import { useEffect, useMemo, useState } from 'react';

/**
 * The ADHD homework checklist generator (change strat-2026-12-16-262cf972).
 *
 * A page-local variant of the routine checklist generator: the steps come
 * preset in the three phases an ADHD evening actually has — arrive home,
 * homework, wrap-up — and every step carries its own checkbox and a point
 * score. On screen the rows tick with a live running total; the printed
 * sheet is a separate always-blank render, so screen ticks never leak onto
 * paper. The print CSS in globals.css keeps only .print-sheet visible,
 * exactly like the routine generator.
 */

type PhaseId = 'arrive' | 'homework' | 'wrapup';

const PHASES: { id: PhaseId; label: string }[] = [
  { id: 'arrive', label: 'Arrive home' },
  { id: 'homework', label: 'Homework' },
  { id: 'wrapup', label: 'Wrap-up' },
];

type ChecklistStep = { id: number; phase: PhaseId; label: string; points: number; done: boolean };

type ChecklistPreset = {
  id: string;
  name: string;
  tag: string;
  blurb: string;
  title: string;
  steps: { phase: PhaseId; label: string; points: number }[];
};

const PRESETS: ChecklistPreset[] = [
  {
    id: 'after-school',
    name: 'After-School Checklist',
    tag: 'Arrive → homework → wrap-up',
    blurb:
      'The full ADHD after-school checklist: the landing, the work block with the hardest subject first, and the close that stages tomorrow.',
    title: 'My ADHD Homework Checklist',
    steps: [
      { phase: 'arrive', label: 'Backpack on its hook — nothing comes out yet', points: 1 },
      { phase: 'arrive', label: 'Snack and water at the table', points: 1 },
      { phase: 'arrive', label: 'Move break: 15 minutes, screens stay off', points: 2 },
      { phase: 'homework', label: 'Write tonight’s list — six rows maximum', points: 2 },
      { phase: 'homework', label: 'Hardest subject first — one 15-minute timer', points: 3 },
      { phase: 'homework', label: 'Finish one row, tick it, stand up and stretch', points: 1 },
      { phase: 'homework', label: 'Finish the rest of the list the same way', points: 3 },
      { phase: 'wrapup', label: 'Finished pages into the backpack', points: 1 },
      { phase: 'wrapup', label: 'Backpack by the door — tomorrow staged', points: 1 },
      { phase: 'wrapup', label: 'Total tonight’s points out loud', points: 2 },
    ],
  },
  {
    id: 'homework-only',
    name: 'Homework-Only',
    tag: 'Just the work block',
    blurb:
      'For kids whose arrival routine already runs itself: five rows that cover the homework block alone, hardest subject first.',
    title: 'My Homework-Only Checklist',
    steps: [
      { phase: 'homework', label: 'List on the desk — circle the hardest row', points: 2 },
      { phase: 'homework', label: 'First 15 minutes on the hard row — timer runs', points: 3 },
      { phase: 'homework', label: 'Finish the hard row and tick it', points: 3 },
      { phase: 'homework', label: 'Second subject — same 15-minute start', points: 2 },
      { phase: 'homework', label: 'Finish the list and tick every row', points: 2 },
    ],
  },
  {
    id: 'small-day',
    name: 'Small-Day Checklist',
    tag: 'Five rows · low-pressure days',
    blurb:
      'The five-row version for overwhelmed days and younger kids: enough structure to keep the evening moving, small enough to actually finish.',
    title: 'My Small-Day Checklist',
    steps: [
      { phase: 'arrive', label: 'Backpack on the hook', points: 1 },
      { phase: 'homework', label: 'One page of the hard subject', points: 3 },
      { phase: 'homework', label: 'Read for 10 minutes', points: 2 },
      { phase: 'wrapup', label: 'Backpack staged by the door', points: 1 },
      { phase: 'wrapup', label: 'Say tomorrow’s first row out loud', points: 1 },
    ],
  },
];

const MAX_STEPS = 12;

let nextId = 1;
const toSteps = (rows: ChecklistPreset['steps']): ChecklistStep[] =>
  rows.map((r) => ({ id: nextId++, phase: r.phase, label: r.label, points: r.points, done: false }));

export default function AdhdHomeworkChecklistGenerator() {
  const [presetId, setPresetId] = useState(PRESETS[0].id);
  const [title, setTitle] = useState(PRESETS[0].title);
  const [childName, setChildName] = useState('');
  const [steps, setSteps] = useState<ChecklistStep[]>(() => toSteps(PRESETS[0].steps));
  const [printed, setPrinted] = useState(false);

  const loadPreset = (id: string) => {
    const p = PRESETS.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setTitle(p.title);
    setSteps(toSteps(p.steps));
  };

  // Deep link: /tools/adhd-homework-checklist?preset=<id> preloads that preset.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('preset');
    if (id && PRESETS.some((p) => p.id === id)) loadPreset(id);
  }, []);

  const setStep = (id: number, patch: Partial<ChecklistStep>) =>
    setSteps((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));

  const toggleDone = (id: number) =>
    setSteps((prev) => prev.map((s) => (s.id === id ? { ...s, done: !s.done } : s)));

  const addStep = (phase: PhaseId) =>
    setSteps((prev) =>
      prev.length >= MAX_STEPS ? prev : [...prev, { id: nextId++, phase, label: '', points: 1, done: false }],
    );

  const removeStep = (id: number) =>
    setSteps((prev) => (prev.length <= 1 ? prev : prev.filter((x) => x.id !== id)));

  const setPoints = (id: number, raw: string) => {
    const n = Math.round(Number(raw));
    setStep(id, { points: Number.isFinite(n) && n >= 1 ? Math.min(5, n) : 1 });
  };

  const possible = useMemo(() => steps.reduce((n, s) => n + (s.label.trim() ? s.points : 0), 0), [steps]);
  const ticked = useMemo(() => steps.reduce((n, s) => n + (s.done && s.label.trim() ? s.points : 0), 0), [steps]);

  const print = () => {
    setPrinted(true); // the after-print note is ready when the dialog closes
    window.print();
  };

  return (
    <div className="generator" id="generator">
      <div className="preset-tabs" role="tablist" aria-label="Ready-made ADHD homework checklists">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={presetId === p.id}
            className={`preset-tab${presetId === p.id ? ' active' : ''}`}
            onClick={() => loadPreset(p.id)}
          >
            <strong>{p.name}</strong>
            <small>{p.tag}</small>
          </button>
        ))}
      </div>
      <p className="preset-note">
        {PRESETS.find((p) => p.id === presetId)?.blurb ??
          'Start from a ready-made checklist, then change any row below. Nothing is stored or sent — the checklist is generated in your browser.'}
      </p>

      <div className="generator-grid">
        {/* ---------------- config ---------------- */}
        <div className="generator-config no-print">
          <div className="app-card">
            <h2>1 · Name the checklist</h2>
            <div className="field">
              <label htmlFor="adhd-checklist-title">Checklist title</label>
              <input id="adhd-checklist-title" value={title} maxLength={40} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="adhd-child-name">Child&rsquo;s name (optional)</label>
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
            <h2>2 · Set the steps</h2>
            <p className="muted" style={{ margin: '0 0 12px', fontSize: 14 }}>
              Three phases, in the order the evening happens. Every row gets its own checkbox and a score: 1 for
              routine rows, 2–3 for the ones your child avoids. Nine rows across all phases is the ceiling.
            </p>
            {PHASES.map((phase) => {
              const phaseSteps = steps.filter((s) => s.phase === phase.id);
              return (
                <div key={phase.id} style={{ marginBottom: 16 }}>
                  <p
                    style={{
                      margin: '0 0 8px',
                      fontSize: 12,
                      fontWeight: 800,
                      letterSpacing: '.06em',
                      textTransform: 'uppercase',
                      color: 'var(--hearth-muted)',
                    }}
                  >
                    {phase.label}
                  </p>
                  <div className="behavior-rows" style={{ marginBottom: 8 }}>
                    {phaseSteps.map((s, i) => (
                      <div key={s.id} className="behavior-row">
                        <span className="behavior-num" aria-hidden="true">{i + 1}</span>
                        <input
                          aria-label={`${phase.label} step ${i + 1}`}
                          value={s.label}
                          maxLength={64}
                          placeholder="e.g. Hardest subject first"
                          onChange={(e) => setStep(s.id, { label: e.target.value })}
                        />
                        <input
                          aria-label={`Points for ${phase.label} step ${i + 1}`}
                          type="number"
                          min={1}
                          max={5}
                          value={s.points}
                          onChange={(e) => setPoints(s.id, e.target.value)}
                        />
                        <button
                          type="button"
                          className="icon-button"
                          aria-label={`Remove ${phase.label} step ${i + 1}`}
                          disabled={steps.length <= 1}
                          onClick={() => removeStep(s.id)}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                  {steps.length < MAX_STEPS && (
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ minHeight: 36, fontSize: 13 }}
                      onClick={() => addStep(phase.id)}
                    >
                      + Add {phase.label.toLowerCase()} row
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <div className="app-card">
            <h2>3 · Tonight, on screen</h2>
            <p className="muted" style={{ margin: '0 0 12px', fontSize: 14 }}>
              Tick each row the moment it happens — the total updates live. The printed sheet is rendered separately
              and always comes out blank, so screen ticks never end up on paper.
            </p>
            <div className="clause-list">
              {steps
                .filter((s) => s.label.trim())
                .map((s) => (
                  <div key={s.id} className="clause-row">
                    <input type="checkbox" id={`tick-${s.id}`} checked={s.done} onChange={() => toggleDone(s.id)} />
                    <label htmlFor={`tick-${s.id}`}>{s.label}</label>
                    <span className="row-points" style={{ color: 'var(--hearth-primary)' }}>+{s.points}</span>
                  </div>
                ))}
            </div>
            <p aria-live="polite" style={{ margin: '14px 0 0', fontWeight: 800, fontSize: 20 }}>
              Ticked: {ticked} of {possible} points
            </p>
            <button
              type="button"
              className="btn btn-outline"
              style={{ minHeight: 36, fontSize: 13, marginTop: 10 }}
              onClick={() => setSteps((prev) => prev.map((s) => ({ ...s, done: false })))}
            >
              Reset tonight’s ticks
            </button>
          </div>

          <button type="button" className="btn btn-primary print-btn" onClick={print}>
            Print / Save as PDF
          </button>
          <p className="muted" style={{ fontSize: 13, margin: '10px 0 0' }}>
            In the print dialog choose &ldquo;Save as PDF&rdquo; for a file, or your printer for paper. The print
            layout strips everything except the checklist, and the checkboxes print empty — paper gets the ticks.
          </p>
        </div>

        {/* ---------------- preview / print sheet ---------------- */}
        <div className="generator-preview">
          <div className="print-sheet" role="img" aria-label="ADHD homework checklist preview">
            <div className="sheet-head">
              <h2>{title.trim() || 'My ADHD Homework Checklist'}</h2>
              {childName.trim() ? <p className="sheet-for">for {childName.trim()}</p> : null}
            </div>
            {PHASES.map((phase) => {
              const rows = steps.filter((s) => s.phase === phase.id && s.label.trim());
              if (!rows.length) return null;
              return (
                <div className="sheet-rewards" key={phase.id}>
                  <h3>{phase.label}</h3>
                  <ul className="ft-list">
                    {rows.map((s) => (
                      <li key={s.id}>
                        <span className="ft-check" aria-hidden="true" />
                        <span>
                          {s.label}{' '}
                          <span className="row-points">+{s.points} pt</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
            <div className="sheet-foot">
              <p className="sheet-week-total">Date: ____________ · Tonight’s total: ________ points</p>
              <p>
                Tick each box the moment the row is done. At the scoring time — same time every night — count the
                ticked rows and read the total out loud.
              </p>
            </div>
          </div>
          <p className="preview-note no-print">Live preview — this is exactly what prints.</p>

          {printed && (
            <div className="print-cta no-print" role="status">
              <h3>Printed? Post it where the work happens.</h3>
              <p>
                Tape the checklist to the desk or the fridge — not inside a folder. Tomorrow, print a fresh sheet: ten
                seconds, blank boxes, new date. A checklist only keeps working while it is fresh.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
