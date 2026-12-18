'use client';

import { useEffect, useRef, useState } from 'react';
import { trackSiteEvent } from '@/lib/site-events';
import { CONTRACT_PRESETS } from '@/lib/tools';

const AUTH_URL = '/api/auth/google/login?redirectTo=%2Fapp%2Fprogress';

type Clause = { id: number; text: string; checked: boolean };

let nextId = 1;
const toClauses = (texts: string[], checked = true): Clause[] =>
  texts.map((t) => ({ id: nextId++, text: t, checked }));

const STEPS = [
  "Kid's commitments",
  "Parent's commitments",
  'Time limits, rewards & consequences',
  'Names & signatures',
] as const;

// Module-level on purpose: keeping the clause editor (and the add-a-clause
// input inside it) out of the component body gives it a stable component
// type across renders, so rows and the input keep focus while the parent
// re-renders on every tick. Same JSX as before — only its home moved.
function ClauseList({
  clauses,
  set,
  label,
  addLabel,
}: {
  clauses: Clause[];
  set: (c: Clause[]) => void;
  label: string;
  addLabel: string;
}) {
  return (
    <div className="clause-list">
      {clauses.map((c, i) => (
        <div key={c.id} className="clause-row">
          <input
            id={`clause-${c.id}`}
            type="checkbox"
            checked={c.checked}
            onChange={() => set(clauses.map((x) => (x.id === c.id ? { ...x, checked: !x.checked } : x)))}
          />
          <label htmlFor={`clause-${c.id}`}>{c.text}</label>
          <button
            type="button"
            className="icon-button"
            aria-label={`${label}: remove item ${i + 1}`}
            onClick={() => set(clauses.filter((x) => x.id !== c.id))}
          >
            ✕
          </button>
        </div>
      ))}
      <AddClause addLabel={addLabel} onAdd={(text) => set([...clauses, { id: nextId++, text, checked: true }])} />
    </div>
  );
}

export default function ContractGenerator() {
  const initial = CONTRACT_PRESETS[0];
  const [presetId, setPresetId] = useState(initial.id);
  const [step, setStep] = useState(0);
  const [kidClauses, setKidClauses] = useState<Clause[]>(toClauses(initial.kidClauses));
  const [parentClauses, setParentClauses] = useState<Clause[]>(toClauses(initial.parentClauses));
  const [rewards, setRewards] = useState(initial.rewards.join('\n'));
  const [consequences, setConsequences] = useState(initial.consequences.join('\n'));
  // The time-limit clause of the template example — real defaults so the sheet
  // the generator opens with is a filled, ready-to-edit homework contract.
  const [startBy, setStartBy] = useState('4:30 p.m.');
  const [doneBy, setDoneBy] = useState('before dinner');
  const [kidName, setKidName] = useState('');
  const [parentName, setParentName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [reviewDate, setReviewDate] = useState('');
  const [printed, setPrinted] = useState(false);

  useEffect(() => {
    const onAfter = () => setPrinted(true);
    window.addEventListener('afterprint', onAfter);
    return () => window.removeEventListener('afterprint', onAfter);
  }, []);

  // Funnel events (change strat-2026-12-11-61bd510b), reported through the
  // site's single event pipeline (trackSiteEvent -> POST /api/_site/events):
  // contract_tool_used when the tool is used and contract_tool_result when
  // the result is delivered, each with a short reason code (tool_open /
  // generate / print) so the owner can judge paid timing after 7 days.
  // Reason codes only — never contract text, visitor input, or anything
  // that identifies the visitor. The page is identified by the event name
  // and the path trackSiteEvent posts, same as reward-chart-generator.
  const toolOpenReported = useRef(false);
  useEffect(() => {
    // This mount is the moment the tool opens in the browser, not a page view.
    if (toolOpenReported.current) return;
    toolOpenReported.current = true;
    trackSiteEvent('contract_tool_used', { reason: 'tool_open' });
  }, []);

  const loadPreset = (id: string) => {
    const p = CONTRACT_PRESETS.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setKidClauses(toClauses(p.kidClauses));
    setParentClauses(toClauses(p.parentClauses));
    setRewards(p.rewards.join('\n'));
    setConsequences(p.consequences.join('\n'));
    // Presets reload as complete examples: reset the time-limit clause too.
    setStartBy('4:30 p.m.');
    setDoneBy('before dinner');
  };

  const lines = (s: string) => s.split('\n').map((l) => l.trim()).filter(Boolean);
  const active = (cs: Clause[]) => cs.filter((c) => c.checked && c.text.trim());

  const print = () => {
    setPrinted(true);
    // The result moment: the finished contract is delivered to the print
    // dialog / save-as-PDF. Sent before window.print() so the event goes out.
    trackSiteEvent('contract_tool_result', { reason: 'print' });
    window.print();
  };

  return (
    <div className="generator" id="generator">
      <div className="preset-tabs" role="tablist" aria-label="Preset contract packs">
        {CONTRACT_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={presetId === p.id}
            className={`preset-tab${presetId === p.id ? ' active' : ''}`}
            onClick={() => {
              // Picking a template generates that contract — a tool-use moment.
              trackSiteEvent('contract_tool_used', { reason: 'generate' });
              loadPreset(p.id);
            }}
          >
            <strong>{p.name}</strong>
          </button>
        ))}
        <button
          type="button"
          role="tab"
          aria-selected={presetId === 'blank'}
          className={`preset-tab${presetId === 'blank' ? ' active' : ''}`}
          onClick={() => {
            // Starting blank generates a blank contract — a tool-use moment.
            trackSiteEvent('contract_tool_used', { reason: 'generate' });
            setPresetId('blank');
            setKidClauses(toClauses([''], false));
            setParentClauses(toClauses([''], false));
            setRewards('');
            setConsequences('');
            setStartBy('');
            setDoneBy('');
          }}
        >
          <strong>Start blank</strong>
        </button>
      </div>
      <p className="preset-note">
        Presets preload real clauses families use — uncheck what doesn&rsquo;t fit, edit anything, add your own. Nothing is stored or sent.
      </p>

      <div className="generator-grid">
        {/* ---------------- wizard ---------------- */}
        <div className="generator-config no-print">
          <ol className="stepper" aria-label="Steps">
            {STEPS.map((s, i) => (
              <li key={s} className={i === step ? 'on' : i < step ? 'done' : ''} aria-current={i === step ? 'step' : undefined}>
                <button type="button" onClick={() => setStep(i)}>
                  <span className="stepper-num" aria-hidden="true">{i < step ? '✓' : i + 1}</span> {s}
                </button>
              </li>
            ))}
          </ol>

          {step === 0 && (
            <div className="app-card">
              <h2>What your child agrees to</h2>
              <p className="muted" style={{ margin: '0 0 12px', fontSize: 14 }}>
                Specific, observable, positive — &ldquo;start homework by 4:30&rdquo;, not &ldquo;be responsible&rdquo;.
              </p>
              <ClauseList clauses={kidClauses} set={setKidClauses} label="kid clause" addLabel="Add kid's clause" />
            </div>
          )}

          {step === 1 && (
            <div className="app-card">
              <h2>What you agree to</h2>
              <p className="muted" style={{ margin: '0 0 12px', fontSize: 14 }}>
                A contract with only kid obligations is a rule sheet. Parents signing real promises is what makes it a deal.
              </p>
              <ClauseList clauses={parentClauses} set={setParentClauses} label="parent clause" addLabel="Add parent's clause" />
            </div>
          )}

          {step === 2 && (
            <div className="app-card">
              <h2>Time limits, rewards &amp; consequences</h2>
              <div className="field">
                <label htmlFor="start-by">Time limit — homework starts by</label>
                <input id="start-by" value={startBy} maxLength={20} placeholder="e.g. 4:30 p.m." onChange={(e) => setStartBy(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="done-by">…and is finished by</label>
                <input id="done-by" value={doneBy} maxLength={20} placeholder="e.g. before dinner" onChange={(e) => setDoneBy(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="rewards">When your child keeps the deal — rewards (one per line)</label>
                <textarea id="rewards" rows={4} value={rewards} onChange={(e) => setRewards(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="consequences">When they don&rsquo;t — consequences (one per line)</label>
                <textarea id="consequences" rows={4} value={consequences} onChange={(e) => setConsequences(e.target.value)} />
              </div>
              <p className="muted" style={{ fontSize: 13, margin: 0 }}>
                Best consequences are calm, automatic, and boring: work finishes before screens. No taking away earned points.
              </p>
            </div>
          )}

          {step === 3 && (
            <div className="app-card">
              <h2>Names &amp; signatures</h2>
              <div className="field">
                <label htmlFor="kid-name">Child&rsquo;s name</label>
                <input id="kid-name" value={kidName} maxLength={30} onChange={(e) => setKidName(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="parent-name">Parent&rsquo;s name</label>
                <input id="parent-name" value={parentName} maxLength={30} onChange={(e) => setParentName(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="start-date">Starts on (optional)</label>
                <input id="start-date" value={startDate} maxLength={20} placeholder="e.g. January 6" onChange={(e) => setStartDate(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="review-date">We will review this contract on (optional)</label>
                <input id="review-date" value={reviewDate} maxLength={20} placeholder="e.g. January 20" onChange={(e) => setReviewDate(e.target.value)} />
              </div>
              <button type="button" className="btn btn-primary print-btn" onClick={print}>
                Print / Save as PDF
              </button>
            </div>
          )}

          <div className="wizard-nav">
            <button type="button" className="btn btn-outline" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>
              ← Back
            </button>
            {step < 3 ? (
              <button type="button" className="btn btn-primary" onClick={() => setStep((s) => Math.min(3, s + 1))}>
                Next: {STEPS[step + 1]} →
              </button>
            ) : (
              <span className="muted" style={{ fontSize: 13, alignSelf: 'center' }}>Print when you&rsquo;re happy with the preview.</span>
            )}
          </div>
        </div>

        {/* ---------------- preview / print sheet ---------------- */}
        <div className="generator-preview">
          <div className="print-sheet contract-sheet" role="img" aria-label="Homework contract preview">
            <h2 className="contract-title">Homework Contract</h2>
            <p className="contract-intro">
              This agreement is between {kidName.trim() || '____________________'} (the student) and{' '}
              {parentName.trim() || '____________________'} (the parent). We both signed it calmly, and we both keep it.
            </p>
            <p className="contract-meta">
              Time limit: homework starts by {startBy.trim() || '______:______'} and is finished by{' '}
              {doneBy.trim() || '____________________'}.
            </p>
            {startDate.trim() && <p className="contract-meta">Starts: {startDate.trim()}</p>}

            {/* Every clause stays on the sheet — blanks to fill by hand when a
                line has not been typed yet — so what prints is always a
                complete, fillable homework contract template. */}
            <h3>{kidName.trim() ? `${kidName.trim()} agrees to:` : 'The student agrees to:'}</h3>
            <ol className="contract-list">
              {active(kidClauses).map((c) => (
                <li key={c.id}>{c.text}</li>
              ))}
              {active(kidClauses).length === 0 && <li>____________________________</li>}
            </ol>
            <h3>{parentName.trim() ? `${parentName.trim()} agrees to:` : 'The parent agrees to:'}</h3>
            <ol className="contract-list">
              {active(parentClauses).map((c) => (
                <li key={c.id}>{c.text}</li>
              ))}
              {active(parentClauses).length === 0 && <li>____________________________</li>}
            </ol>
            <h3>When I keep my side of the deal</h3>
            <ul className="contract-list">
              {lines(rewards).map((r, i) => (
                <li key={i}>{r}</li>
              ))}
              {lines(rewards).length === 0 && <li>____________________________</li>}
            </ul>
            <h3>When I don&rsquo;t</h3>
            <ul className="contract-list">
              {lines(consequences).map((c, i) => (
                <li key={i}>{c}</li>
              ))}
              {lines(consequences).length === 0 && <li>____________________________</li>}
            </ul>
            {reviewDate.trim() && (
              <p className="contract-meta">We will review this contract together on {reviewDate.trim()}.</p>
            )}

            <div className="contract-signatures">
              <div>
                <span className="sig-line" aria-hidden="true" />
                <span>{kidName.trim() || 'Student'} — student</span>
              </div>
              <div>
                <span className="sig-line" aria-hidden="true" />
                <span>{parentName.trim() || 'Parent'} — parent</span>
              </div>
              <div>
                <span className="sig-line" aria-hidden="true" />
                <span>Date</span>
              </div>
            </div>
          </div>
          <p className="preview-note no-print">Live preview — this is exactly what prints.</p>

          {printed && (
            <div className="print-cta no-print" role="status">
              <h3>Contracts fade by week three</h3>
              <p>
                The clauses stop getting enforced and the paper becomes fridge art. Homework Tracker runs the same deal every
                evening — tasks on your child&rsquo;s list, points that tally themselves, and rewards you approve in one tap.
              </p>
              <div className="cta-actions">
                <a className="btn btn-primary" href={AUTH_URL}>
                  Connect this contract to a tracker
                </a>
                <a className="btn btn-outline" href="/signup">
                  Learn about the free trial
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function AddClause({ addLabel, onAdd }: { addLabel: string; onAdd: (text: string) => void }) {
  const [text, setText] = useState('');
  return (
    <form
      className="clause-add"
      onSubmit={(e) => {
        e.preventDefault();
        if (text.trim()) {
          onAdd(text.trim());
          setText('');
        }
      }}
    >
      <input value={text} placeholder={addLabel} maxLength={90} onChange={(e) => setText(e.target.value)} aria-label={addLabel} />
      <button type="submit" className="btn btn-outline" style={{ minHeight: 40, fontSize: 14 }}>
        Add
      </button>
    </form>
  );
}
