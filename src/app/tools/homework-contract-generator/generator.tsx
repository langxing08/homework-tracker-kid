'use client';

import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { trackSiteEvent } from '@/lib/site-events';
import { CONTRACT_PRESETS } from '@/lib/tools';

const AUTH_URL = '/api/auth/google/login?redirectTo=%2Fapp%2Fprogress';

type Clause = { id: number; text: string; checked: boolean };

let nextId = 1;
const toClauses = (texts: string[], checked = true): Clause[] =>
  texts.map((t) => ({ id: nextId++, text: t, checked }));

const STEPS = ["Kid's commitments", "Parent's commitments", 'Rewards & consequences', 'Names & signatures'] as const;

/** Fill-in-the-blank look for the template example's inputs — contract blanks, not form fields. */
const BLANK_STYLE: CSSProperties = {
  border: 'none',
  borderBottom: '2px solid #94a3b8',
  borderRadius: 0,
  padding: '2px 4px',
  fontSize: 14,
  width: '100%',
  background: 'transparent',
};

export default function ContractGenerator() {
  const initial = CONTRACT_PRESETS[0];
  const [presetId, setPresetId] = useState(initial.id);
  const [step, setStep] = useState(0);
  const [kidClauses, setKidClauses] = useState<Clause[]>(toClauses(initial.kidClauses));
  const [parentClauses, setParentClauses] = useState<Clause[]>(toClauses(initial.parentClauses));
  const [rewards, setRewards] = useState(initial.rewards.join('\n'));
  const [consequences, setConsequences] = useState(initial.consequences.join('\n'));
  const [timeLimit, setTimeLimit] = useState('');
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
  };

  const ClauseList = ({
    clauses,
    set,
    label,
    addLabel,
  }: {
    clauses: Clause[];
    set: (c: Clause[]) => void;
    label: string;
    addLabel: string;
  }) => (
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

  const lines = (s: string) => s.split('\n').map((l) => l.trim()).filter(Boolean);
  const active = (cs: Clause[]) => cs.filter((c) => c.checked && c.text.trim());

  // Raw lines for the template example's reward and consequence blanks. The
  // blanks edit the same strings the step-3 textareas hold — one source of
  // truth, so filling the template example feeds the existing generator.
  const rewardLines = rewards.split('\n');
  const consequenceLines = consequences.split('\n');
  const setRewardLine = (i: number, v: string) => {
    const next = [...rewardLines];
    next[i] = v;
    setRewards(next.join('\n'));
  };
  const setConsequenceLine = (i: number, v: string) => {
    const next = [...consequenceLines];
    next[i] = v;
    setConsequences(next.join('\n'));
  };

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
          }}
        >
          <strong>Start blank</strong>
        </button>
      </div>
      <p className="preset-note">
        Presets preload real clauses families use — uncheck what doesn&rsquo;t fit, edit anything, add your own. Nothing is stored or sent.
      </p>

      {/* ---------------- fillable template example (feeds the wizard below) ---------------- */}
      <div className="app-card no-print" id="template-example" style={{ margin: '0 0 20px' }}>
        <h2 style={{ marginTop: 0 }}>Real homework contract template — fill in the blanks</h2>
        <p className="muted" style={{ margin: '0 0 14px', fontSize: 14 }}>
          A real template example, not a summary of tips: every blank below is a live field of the printed contract.
          Type into a blank and the wizard steps and the preview sheet update to match — print when it reads like your house.
        </p>
        <div style={{ border: '1px dashed #94a3b8', borderRadius: 8, padding: '14px 16px' }}>
          <p style={{ textAlign: 'center', fontWeight: 700, letterSpacing: 1, fontSize: 15, margin: '0 0 12px' }}>
            HOMEWORK CONTRACT — TEMPLATE EXAMPLE
          </p>
          <p style={{ margin: '0 0 10px' }}>
            Between <BlankInput label="Template: child’s name" value={kidName} onChange={setKidName} placeholder="child’s name" /> (the student) and{' '}
            <BlankInput label="Template: parent’s name" value={parentName} onChange={setParentName} placeholder="your name" /> (the parent).
          </p>
          <p style={{ margin: '0 0 6px', fontWeight: 600 }}>The student agrees to these tasks:</p>
          <ol style={{ margin: '0 0 10px', paddingLeft: 20, display: 'grid', gap: 6 }}>
            {kidClauses.map((c, i) => (
              <li key={c.id}>
                <BlankInput
                  label={`Template task ${i + 1}`}
                  value={c.text}
                  onChange={(v) => setKidClauses(kidClauses.map((x) => (x.id === c.id ? { ...x, text: v } : x)))}
                  placeholder={`task ${i + 1} — e.g. start homework by 4:30 at the kitchen table`}
                  maxLength={120}
                />
              </li>
            ))}
          </ol>
          <p style={{ margin: '0 0 10px' }}>
            <strong>Time limit:</strong> homework starts by <BlankInput label="Template: time limit" value={timeLimit} onChange={setTimeLimit} placeholder="e.g. 4:30 p.m." maxLength={30} /> on school days, and screens stay off until the day&rsquo;s list is done.
          </p>
          <p style={{ margin: '0 0 6px', fontWeight: 600 }}>Reward for keeping the deal:</p>
          {rewardLines.map((r, i) => (
            <BlankInput
              key={`reward-${i}`}
              label={`Template reward ${i + 1}`}
              value={r}
              onChange={(v) => setRewardLine(i, v)}
              placeholder={`reward ${i + 1} — e.g. pick the Friday family movie`}
              maxLength={140}
              style={{ marginBottom: 6 }}
            />
          ))}
          <p style={{ margin: '10px 0 6px', fontWeight: 600 }}>Consequence if a session gets skipped:</p>
          {consequenceLines.map((c, i) => (
            <BlankInput
              key={`consequence-${i}`}
              label={`Template consequence ${i + 1}`}
              value={c}
              onChange={(v) => setConsequenceLine(i, v)}
              placeholder={`consequence ${i + 1} — e.g. screens stay off until the work is done`}
              maxLength={140}
              style={{ marginBottom: 6 }}
            />
          ))}
          <p className="muted" style={{ margin: '10px 0 0', fontSize: 13 }}>
            Your promises (step 2), the signature lines (step 4), and the start and review dates live in the wizard —
            everything typed here already feeds them and the printed sheet.
          </p>
        </div>
      </div>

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
              <h2>Rewards &amp; consequences</h2>
              <div className="field">
                <label htmlFor="time-limit">Time limit — homework starts by (prints on the sheet)</label>
                <input id="time-limit" value={timeLimit} maxLength={30} placeholder="e.g. 4:30 p.m." onChange={(e) => setTimeLimit(e.target.value)} />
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
            {startDate.trim() && <p className="contract-meta">Starts: {startDate.trim()}</p>}
            {timeLimit.trim() && (
              <p className="contract-meta">
                Time limit: homework starts by {timeLimit.trim()} — screens stay off until the day&rsquo;s list is done.
              </p>
            )}

            {active(kidClauses).length > 0 && (
              <>
                <h3>{kidName.trim() ? `${kidName.trim()} agrees to:` : 'The student agrees to:'}</h3>
                <ol className="contract-list">
                  {active(kidClauses).map((c) => <li key={c.id}>{c.text}</li>)}
                </ol>
              </>
            )}
            {active(parentClauses).length > 0 && (
              <>
                <h3>{parentName.trim() ? `${parentName.trim()} agrees to:` : 'The parent agrees to:'}</h3>
                <ol className="contract-list">
                  {active(parentClauses).map((c) => <li key={c.id}>{c.text}</li>)}
                </ol>
              </>
            )}
            {lines(rewards).length > 0 && (
              <>
                <h3>When I keep my side of the deal</h3>
                <ul className="contract-list">
                  {lines(rewards).map((r, i) => <li key={i}>{r}</li>)}
                </ul>
              </>
            )}
            {lines(consequences).length > 0 && (
              <>
                <h3>When I don&rsquo;t</h3>
                <ul className="contract-list">
                  {lines(consequences).map((c, i) => <li key={i}>{c}</li>)}
                </ul>
              </>
            )}
            {reviewDate.trim() && <p className="contract-meta">We will review this contract together on {reviewDate.trim()}.</p>}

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
                <a className="btn btn-primary" href={AUTH_URL}>Connect this contract to a tracker</a>
                <a className="btn btn-outline" href="/signup">Learn about the free trial</a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function BlankInput({
  label,
  value,
  onChange,
  placeholder,
  maxLength,
  style,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  maxLength?: number;
  style?: CSSProperties;
}) {
  return (
    <input
      type="text"
      aria-label={label}
      value={value}
      placeholder={placeholder}
      maxLength={maxLength}
      onChange={(e) => onChange(e.target.value)}
      style={{ ...BLANK_STYLE, ...style }}
    />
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
