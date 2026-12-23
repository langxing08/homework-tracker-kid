'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { trackSiteEvent } from '@/lib/site-events';
import { CHART_PRESETS } from '@/lib/tools';

type Behavior = { id: number; label: string; points: number };
type Coupon = { id: number; text: string };

let nextId = 1;
const toBehaviors = (rows: { label: string; points: number }[]): Behavior[] =>
  rows.map((r) => ({ id: nextId++, label: r.label, points: r.points }));
const toCoupons = (rows: string[]): Coupon[] => rows.map((t) => ({ id: nextId++, text: t }));

/**
 * The Screen Time Tokens preset from the shared chart presets (src/lib/tools.ts)
 * is the direct-load starting point. This generator mirrors the reward chart
 * generator's structure (same classes, same print sheet CSS) and adds what a
 * fixed printable PDF can never do: the values stay editable after printing
 * once, and tonight's tally settles on screen instead of in a parent's memory.
 */
const PRESET_ID = 'screen-time-tokens';
const initial = CHART_PRESETS.find((p) => p.id === PRESET_ID) ?? CHART_PRESETS[0];

export default function ScreenTimeRewardChartGenerator() {
  const [presetId, setPresetId] = useState(initial.id);
  const [chartTitle, setChartTitle] = useState(initial.title ?? 'Screen Time Reward Tokens');
  const [childName, setChildName] = useState('');
  const [behaviors, setBehaviors] = useState<Behavior[]>(() => toBehaviors(initial.behaviors));
  const [coupons, setCoupons] = useState<Coupon[]>(() => toCoupons(initial.coupons ?? []));
  const [tokenLabel, setTokenLabel] = useState(initial.rewards.daily.label);
  const [tokenCost, setTokenCost] = useState(initial.rewards.daily.cost);
  const [bonusLabel, setBonusLabel] = useState(initial.rewards.weekly.label);
  const [bonusCost, setBonusCost] = useState(initial.rewards.weekly.cost);
  // On-screen settlement: which behaviors are checked off tonight and how many
  // tokens have already been handed over. Session tally, in-browser only.
  const [marks, setMarks] = useState<Record<number, boolean>>({});
  const [tokensPaid, setTokensPaid] = useState(0);

  const activePreset = useMemo(() => CHART_PRESETS.find((p) => p.id === presetId) ?? initial, [presetId]);
  const namedTasks = useMemo(() => behaviors.filter((b) => b.label.trim()), [behaviors]);
  const namedCoupons = useMemo(() => coupons.filter((c) => c.text.trim()), [coupons]);
  const libraryItems = useMemo(
    () =>
      activePreset.library.filter(
        (l) => !behaviors.some((b) => b.label.trim().toLowerCase() === l.label.toLowerCase()),
      ),
    [activePreset, behaviors],
  );

  const dailyMax = useMemo(() => namedTasks.reduce((s, b) => s + b.points, 0), [namedTasks]);
  const earned = useMemo(
    () => namedTasks.reduce((s, b) => s + (marks[b.id] ? b.points : 0), 0),
    [namedTasks, marks],
  );
  const balance = earned - tokensPaid * tokenCost;
  const canSettle = tokenCost > 0 && balance >= tokenCost;

  // Funnel events on the site's single event pipeline, same event names and
  // reason codes as the reward chart generator (change strat-2026-12-11-020f95ea):
  // tool_open on mount, print at the result moment. Reason codes only — never
  // chart content or anything that identifies the visitor.
  const toolOpenReported = useRef(false);
  useEffect(() => {
    if (toolOpenReported.current) return;
    toolOpenReported.current = true;
    trackSiteEvent('reward_tool_used', { reason: 'tool_open' });
  }, []);

  const loadPreset = (id: string) => {
    const p = CHART_PRESETS.find((x) => x.id === id);
    if (!p || (p.variant ?? 'grid') !== 'coupons') return;
    setPresetId(p.id);
    setChartTitle(p.title ?? 'Screen Time Reward Tokens');
    setBehaviors(toBehaviors(p.behaviors));
    setCoupons(toCoupons(p.coupons ?? []));
    setTokenLabel(p.rewards.daily.label);
    setTokenCost(p.rewards.daily.cost);
    setBonusLabel(p.rewards.weekly.label);
    setBonusCost(p.rewards.weekly.cost);
    setMarks({});
    setTokensPaid(0);
  };

  // Deep link: ?preset=<id> preloads a coupon-sheet preset; with no parameter
  // the page opens directly on the Screen Time Tokens preset.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('preset');
    if (id && CHART_PRESETS.some((p) => p.id === id && (p.variant ?? 'grid') === 'coupons')) loadPreset(id);
  }, []);

  const setBehavior = (id: number, patch: Partial<Behavior>) =>
    setBehaviors((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));

  const addFromLibrary = (label: string, points: number) =>
    setBehaviors((prev) => (prev.length >= 6 ? prev : [...prev, { id: nextId++, label, points }]));

  const toggleDone = (id: number) =>
    setMarks((prev) => {
      const next = { ...prev };
      if (next[id]) delete next[id];
      else next[id] = true;
      return next;
    });

  const settleToken = () => setTokensPaid((n) => n + 1);

  const resetEvening = () => {
    setMarks({});
    setTokensPaid(0);
  };

  // The result moment: send before window.print() so the event goes out.
  const print = () => {
    trackSiteEvent('reward_tool_result', { reason: 'print' });
    window.print();
  };

  return (
    <div className="generator" id="generator">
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
            <h2>2 · Set how screen time is earned</h2>
            <p className="muted" style={{ margin: '0 0 12px', fontSize: 14 }}>
              2–6 behaviors your child controls tonight, priced 1–5 points by difficulty — the hard one pays most.
              Every value here is editable, midweek too.
            </p>
            <div className="behavior-rows">
              {behaviors.map((b, i) => (
                <div className="behavior-row" key={b.id}>
                  <span className="behavior-num" aria-hidden="true">{i + 1}</span>
                  <input
                    aria-label={`Behavior ${i + 1}`}
                    value={b.label}
                    maxLength={60}
                    onChange={(e) => setBehavior(b.id, { label: e.target.value })}
                  />
                  <select
                    aria-label={`Points for behavior ${i + 1}`}
                    value={b.points}
                    onChange={(e) => setBehavior(b.id, { points: Number(e.target.value) })}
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
                    aria-label={`Remove behavior ${i + 1}`}
                    disabled={behaviors.length <= 1}
                    onClick={() => setBehaviors((prev) => prev.filter((x) => x.id !== b.id))}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
            {behaviors.length < 6 && (
              <button
                type="button"
                className="btn btn-outline"
                style={{ minHeight: 40, fontSize: 14 }}
                onClick={() => setBehaviors((prev) => [...prev, { id: nextId++, label: '', points: 1 }])}
              >
                + Add behavior
              </button>
            )}
            {behaviors.length < 6 && libraryItems.length > 0 && (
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
            <h2>3 · Edit the tokens</h2>
            <p className="muted" style={{ margin: '0 0 12px', fontSize: 14 }}>
              4–9 tokens print on one sheet. Write the minutes straight onto each token — they are your family’s
              amounts, not ours.
            </p>
            <div className="behavior-rows">
              {coupons.map((c, i) => (
                <div className="behavior-row no-points" key={c.id}>
                  <span className="behavior-num" aria-hidden="true">{i + 1}</span>
                  <input
                    aria-label={`Token ${i + 1}`}
                    value={c.text}
                    maxLength={48}
                    onChange={(e) =>
                      setCoupons((prev) => prev.map((x) => (x.id === c.id ? { ...x, text: e.target.value } : x)))
                    }
                  />
                  <button
                    type="button"
                    className="icon-button"
                    aria-label={`Remove token ${i + 1}`}
                    disabled={coupons.length <= 1}
                    onClick={() => setCoupons((prev) => prev.filter((x) => x.id !== c.id))}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
            {coupons.length < 9 && (
              <button
                type="button"
                className="btn btn-outline"
                style={{ minHeight: 40, fontSize: 14 }}
                onClick={() => setCoupons((prev) => [...prev, { id: nextId++, text: '' }])}
              >
                + Add token
              </button>
            )}
          </div>

          <div className="app-card">
            <h2>4 · Set the token prices</h2>
            <div className="reward-row">
              <div className="field">
                <label htmlFor="token-label">Tonight’s payout</label>
                <input
                  id="token-label"
                  value={tokenLabel}
                  maxLength={60}
                  onChange={(e) => setTokenLabel(e.target.value)}
                />
              </div>
              <div className="field cost">
                <label htmlFor="token-cost">Points per token</label>
                <input
                  id="token-cost"
                  type="number"
                  min={1}
                  max={999}
                  value={tokenCost}
                  onChange={(e) => setTokenCost(Math.max(1, Number(e.target.value) || 1))}
                />
              </div>
            </div>
            <div className="reward-row">
              <div className="field">
                <label htmlFor="bonus-label">Full-week bonus</label>
                <input
                  id="bonus-label"
                  value={bonusLabel}
                  maxLength={60}
                  onChange={(e) => setBonusLabel(e.target.value)}
                />
              </div>
              <div className="field cost">
                <label htmlFor="bonus-cost">Points needed</label>
                <input
                  id="bonus-cost"
                  type="number"
                  min={1}
                  max={999}
                  value={bonusCost}
                  onChange={(e) => setBonusCost(Math.max(1, Number(e.target.value) || 1))}
                />
              </div>
            </div>
            <p className="muted" style={{ fontSize: 13, margin: '10px 0 0' }}>
              A perfect evening earns {dailyMax} {dailyMax === 1 ? 'pt' : 'pts'}, so one token should cost about one
              good evening’s work — and the bonus should cost several evenings together.
            </p>
          </div>

          <div className="app-card">
            <h2>5 · Settle tonight on screen</h2>
            <p className="muted" style={{ margin: '0 0 10px', fontSize: 14 }}>
              Tap each behavior your child finished — the balance updates as you tap. Nothing is sent anywhere; the
              tally lives in this browser.
            </p>
            <ul className="stepper">
              {namedTasks.map((b) => (
                <li key={b.id} className={marks[b.id] ? 'on' : undefined}>
                  <button type="button" onClick={() => toggleDone(b.id)}>
                    <span className="stepper-num" aria-hidden="true">{marks[b.id] ? '✓' : b.points}</span>
                    {b.label}
                    <strong>{b.points} {b.points === 1 ? 'pt' : 'pts'}</strong>
                  </button>
                </li>
              ))}
            </ul>
            <p style={{ margin: '12px 0 4px', fontSize: 15 }}>
              Balance: <strong>{balance} {balance === 1 ? 'pt' : 'pts'}</strong>
              {tokensPaid > 0 && (
                <span>
                  {' '}· handed over: <strong>{tokensPaid} {tokensPaid === 1 ? 'token' : 'tokens'}</strong>
                </span>
              )}
            </p>
            <div className="stack-actions">
              <button type="button" className="btn btn-primary" disabled={!canSettle} onClick={settleToken}>
                Hand over a token (-{tokenCost} {tokenCost === 1 ? 'pt' : 'pts'})
              </button>
              <button type="button" className="btn btn-ghost" onClick={resetEvening}>
                New evening — reset the tally
              </button>
            </div>
            {balance >= bonusCost && (
              <p className="muted" style={{ fontSize: 13, margin: '10px 0 0' }}>
                Bonus threshold reached — {bonusLabel}.
              </p>
            )}
          </div>

          <button type="button" className="btn btn-primary print-btn" onClick={print}>
            Print / Save as PDF
          </button>
          <p className="muted" style={{ fontSize: 13, margin: '10px 0 0' }}>
            Prints one page: the earn rules on top, the cut-out tokens below — the same numbers you settle on screen.
          </p>
        </div>

        {/* ---------------- preview / print sheet ---------------- */}
        <div className="generator-preview">
          <div className="print-sheet" data-theme="classic" role="img" aria-label="Screen time reward chart preview">
            <div className="sheet-head">
              <h2>{chartTitle || 'Screen Time Reward Tokens'}</h2>
              {childName.trim() ? <p className="sheet-for">for {childName.trim()}</p> : null}
            </div>
            <div className="chart-scroll">
              <table className="chart-table">
                <thead>
                  <tr>
                    <th className="chart-behavior-head">Earn screen time by</th>
                    <th scope="col">Points</th>
                  </tr>
                </thead>
                <tbody>
                  {namedTasks.map((b) => (
                    <tr key={b.id}>
                      <th scope="row">{b.label}</th>
                      <td className="chart-cell" style={{ textAlign: 'center' }}>{b.points}</td>
                    </tr>
                  ))}
                  <tr>
                    <th scope="row">A perfect evening</th>
                    <td className="chart-total" style={{ textAlign: 'center' }}>{dailyMax}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="sheet-rewards">
              <h3>Token prices</h3>
              <p>
                <strong>{tokenCost} {tokenCost === 1 ? 'pt' : 'pts'}</strong> — {tokenLabel}
              </p>
              <p>
                <strong>{bonusCost} {bonusCost === 1 ? 'pt' : 'pts'}</strong> — {bonusLabel}
              </p>
            </div>
            <div className="coupon-grid">
              {namedCoupons.map((c) => (
                <div className="coupon" key={c.id}>
                  <span className="coupon-eyebrow">{chartTitle || 'Screen Time Tokens'}</span>
                  <strong className="coupon-text">{c.text}</strong>
                  <span className="coupon-sign">Earned by ________ · Date ______</span>
                </div>
              ))}
            </div>
            <p className="coupon-earn">A token is handed over only after the day’s list is checked off.</p>
            <p className="coupon-cut">Cut along the dashed lines — one token per reward.</p>
            <div className="sheet-foot">
              <p>
                Possible per evening: <strong>{dailyMax} {dailyMax === 1 ? 'pt' : 'pts'}</strong>
                {' · '}
                one token: <strong>{tokenCost} {tokenCost === 1 ? 'pt' : 'pts'}</strong>
              </p>
            </div>
          </div>
          <p className="preview-note no-print">
            Live preview — this is exactly what prints. Tonight’s settlement runs in the “Settle tonight on screen”
            card of the generator.
          </p>
        </div>
      </div>
    </div>
  );
}
