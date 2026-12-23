import type { Metadata } from 'next';
import Link from 'next/link';
import { CHART_PRESETS } from '@/lib/tools';
import ScreenTimeRewardChartGeneratorLazy from './generator-lazy';
import { ToolFaq, ToolPage, toolJsonLd, toolMetadata } from '../tool-template';

const PATH = '/tools/screen-time-reward-chart';
/** Content change date for this page — a fixed constant, never derived from build time. */
const LAST_MODIFIED = '2026-12-23';
const TITLE = 'Screen Time Reward Chart – Free Online Maker for Parents, No Sign-Up';

export const metadata: Metadata = toolMetadata({
  path: PATH,
  title: TITLE,
  description:
    'Free screen time reward chart for homework: behaviors priced in points, tokens written in minutes, settlement on screen, and a print-ready token sheet — no account needed.',
  ogImage: '/og/screen-time-reward-chart.png',
});

/** The generator’s direct-load preset — the same single source the reward chart generator reads. */
const PRESET = CHART_PRESETS.find((p) => p.id === 'screen-time-tokens') ?? CHART_PRESETS[0];

const FAQS: [string, string][] = [
  [
    'What is a screen time reward chart?',
    'A chart that turns screen time from a default into a currency your child earns: homework behaviors carry point values, finished work adds points, and the balance buys tokens — each token an amount of screen time written in minutes, like 15 or 30. This page is the chart and the settlement in one: edit the values, tick tonight’s work on screen, and hand over a token when the balance covers one.',
  ],
  [
    'Is this screen time reward chart really free?',
    'Yes — the generator runs entirely in your browser: no account, no email, no watermark, and nothing you type or tick is sent to a server. Set the earn rules and token prices, settle tonight on screen, and print the token sheet whenever paper is the better place.',
  ],
  [
    'How many minutes of screen time should homework earn?',
    'A workable start is one earned minute per minute of focused homework, capped at about 30 earned minutes a day — adjust the cap, never the rate, once you have a week of real data. Because the tokens are editable text, the minutes live right on each token (“15 minutes of screen time”) and you can rewrite them any evening the deal needs repricing.',
  ],
  [
    'Can I change the point values after we start?',
    'Yes — that is the core advantage over a fixed printable PDF. Every behavior’s points and every token’s minutes stay editable after printing once: change a value midweek and the on-screen balance recomputes instantly, and the next printout carries the new numbers. The chart is a tool, not a contract.',
  ],
  [
    'How does settling on screen work?',
    'In the settle card, tap each behavior your child actually finished — the balance updates with every tap. When it covers the token price, the “hand over a token” button unlocks; tapping it records the payout and subtracts the cost. It is the same arithmetic a paper chart leaves to a tired parent’s memory, done on screen in about sixty seconds.',
  ],
  [
    'Does the tally get saved anywhere?',
    'It stays in the browser on the device you used — nothing is sent to a server and there is no account holding it. The “new evening” reset clears the tally; the printed token sheet is the part that survives the week on the fridge.',
  ],
  [
    'What stops my child rushing homework to earn minutes?',
    'Pay on check, not on claim: the points post only after a two-minute look at the work — every problem attempted, name on the page, work in the folder. State the redo rule on day one: sloppy work earns a redo before any token changes hands, not a lecture invented on day nine.',
  ],
  [
    'How is this different from the reward chart generator?',
    'This page opens straight into the Screen Time Tokens preset and adds on-screen settlement — the fastest route when screens are the currency. The full reward chart generator carries all fifteen templates when you want a different chart shape; the same Screen Time Tokens preset lives there too, so both pages build from the same preset data.',
  ],
];

const HOW_TO_STEPS: [string, string][] = [
  [
    'Set the earn rules',
    'Keep two to six behaviors your child controls tonight, priced 1–5 points by difficulty — the hard one pays most. Every value is editable in the generator.',
  ],
  [
    'Write the minutes onto the tokens',
    'Each token is editable text (“15 minutes of screen time”, “movie night — I pick”); set the points-per-token price and the full-week bonus price.',
  ],
  [
    'Settle tonight on screen',
    'After homework, tick what your child finished — the balance updates instantly, and one tap hands over a token when the balance covers it.',
  ],
  [
    'Print the sheet when paper wins',
    'One printed page: the earn rules on top, the cut-out tokens below — the same numbers you settled on screen.',
  ],
];

export default function Page() {
  return (
    <ToolPage
      h1="Screen Time Reward Chart for Homework"
      intro="Set tonight’s earn rules below, tick them off on screen, and hand over a screen time token the moment the balance covers one."
      jsonLd={toolJsonLd({
        path: PATH,
        name: 'Screen Time Reward Chart for Homework',
        description:
          'Free screen time reward chart: behaviors priced in points, tokens written in minutes, settlement on screen, and a print-ready token sheet. No account required.',
        faqs: FAQS,
        howToName: 'How to use the screen time reward chart',
        steps: HOW_TO_STEPS,
      })}
      generator={<ScreenTimeRewardChartGeneratorLazy />}
    >
      <section className="section" id="how-it-works">
        <div className="section-heading narrow">
          <h2>How the screen time reward chart works tonight</h2>
        </div>
        <p>
          Screens are the strongest currency in most households — and the one most often handed over by default and
          taken away mid-conflict. This chart flips the direction: screen time becomes something your child{' '}
          <em>earns</em>, priced in points and paid in tokens. The generator above loads the Screen Time Tokens preset
          straight away — three earn rules (finish the whole list · 2 pts, start by the agreed time · 1 pt, read and
          log my 20 minutes · 1 pt), six cut-out tokens written in minutes, one token priced at 4 points, and a
          full-week bonus at 15. Change any of it until it matches your family’s deal.
        </p>
        <p>
          Tonight’s run takes about a minute: after homework, tick each behavior your child actually finished in the
          settle card — the balance updates with every tap. When the balance covers the token price, tap “hand over a
          token”; the tally records the payout on the spot and the balance drops by the token’s cost. Tomorrow
          evening, “new evening” resets the tally and the deal runs again — same rules, same prices, no
          renegotiation at the table.
        </p>
      </section>

      <section className="section section-alt" id="preset">
        <div className="section-heading">
          <h2>What the Screen Time Tokens preset loads</h2>
          <p>
            The generator opens straight into the Screen Time Tokens preset — a complete starting deal, no clicks
            needed. Every value below is editable once it loads; the preset is a starting point, not a rule.
          </p>
        </div>
        <div className="problem-grid">
          <div>
            <h3>Earn rules</h3>
            <p>{PRESET.blurb}</p>
            <ul className="preset-behaviors">
              {PRESET.behaviors.map((b) => (
                <li key={b.label}>
                  {b.label} <strong>· {b.points} pts</strong>
                </li>
              ))}
              <li>+ {PRESET.library.length} more behaviors in the quick-add library</li>
            </ul>
          </div>
          <div>
            <h3>Tokens on the sheet</h3>
            <p>Each token is editable text — the minutes written on it are your family’s amounts.</p>
            <ul className="preset-behaviors">
              {(PRESET.coupons ?? []).slice(0, 4).map((c) => (
                <li key={c}>{c}</li>
              ))}
              <li>+ {(PRESET.coupons ?? []).length - 4} more tokens, cut along the dashed lines</li>
            </ul>
          </div>
          <div>
            <h3>Prices</h3>
            <ul className="preset-behaviors">
              <li>
                {PRESET.rewards.daily.label} <strong>· {PRESET.rewards.daily.cost} pts</strong>
              </li>
              <li>
                {PRESET.rewards.weekly.label} <strong>· {PRESET.rewards.weekly.cost} pts</strong>
              </li>
              <li>Settle the balance on screen tonight; print the same sheet any evening.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section" id="why-not-a-fixed-pdf">
        <div className="section-heading narrow">
          <h2>Why settle on screen instead of printing a fixed PDF</h2>
        </div>
        <p>
          The competing version of this chart is a fixed printable PDF: point values baked in, tokens you cannot
          reprice, and no arithmetic anywhere — every total is computed by a parent, at night, from memory. That is
          where fixed charts die. Here the settlement is verifiable on screen: tick a behavior and the balance moves;
          hand over a token and the tally records it; both parents can open the same page and see the same numbers,
          with nothing sent to a server.
        </p>
        <p>
          Editable values are the other half of the advantage. The point values, the minutes on each token, and the
          token prices all stay editable after printing once — change “15 minutes” to “20”, reprice the token from 4
          points to 6, and the on-screen balance recomputes on the spot while the next printout carries the new
          numbers. A fixed PDF would have to be re-downloaded, re-made somewhere else, or argued about.
        </p>
        <p>
          Paper still earns its keep: a cut-out token is a hand-over ritual a child can feel, and a sheet on the
          fridge is visible all day in a way a browser tab is not. That is why this page serves both — settle on
          screen on ordinary evenings, and press <strong>Print / Save as PDF</strong> whenever the tokens need to
          become paper. It is one chart with two outputs, not two charts to maintain.
        </p>
      </section>

      <section className="section section-alt" id="token-economy">
        <div className="section-heading narrow">
          <h2>The token economy behind points and minutes</h2>
        </div>
        <p>
          Trading finished homework for screen time is a token economy in the classic sense: tokens earned for
          specific, observable behaviors, banked, and exchanged for rewards your child actually wants. It is one of
          the most consistently studied tools in behavioral psychology, and the findings compress well: keep the
          behaviors specific, price the hard one highest, deliver the token immediately after the check, and fade the
          whole system once the routine holds. The full evidence — what works, what is oversold, and how to fade — is
          in our <Link href="/guides/token-economy-for-kids">token economy guide</Link>, and the complete chart
          design (pricing rewards fairly, two tiers, phase-out) is in the{' '}
          <Link href="/guides/homework-reward-chart">homework reward chart guide</Link>.
        </p>
        <p>
          Two screen-specific rules keep the deal honest. Pay on check, not on claim: minutes post only after a
          two-minute look at the work — every problem attempted, name on the page, work in the folder — and sloppy
          work earns a redo before any token changes hands. And run one budget, not two: trim the default screen time
          a little and let earned minutes sit on top, so the total stays inside the limits your family already set.
          The rates and caps that make this work day to day are in our{' '}
          <Link href="/guides/screen-time-rewards">screen time rewards guide</Link>.
        </p>
      </section>

      <section className="section" id="week-and-templates">
        <div className="section-heading narrow">
          <h2>Track the whole week, or pick a different chart</h2>
        </div>
        <p>
          A token settles one evening; a week needs a ledger across evenings. The{' '}
          <Link href="/tools/online-homework-tracker">online homework tracker</Link> records which tasks were
          finished each day, right in the browser — run the tracker for the daily record and settle this chart’s
          tokens at the evening count. And when the deal outgrows screen time, the{' '}
          <Link href="/tools/reward-chart-generator">reward chart generator</Link> carries all fifteen templates —
          star grids, first–then boards, punch cards, coupon books, completion certificates — with this same Screen
          Time Tokens preset among them, one click away.
        </p>
      </section>

      <p className="tool-body-more muted">Last updated: {LAST_MODIFIED}.</p>
      <ToolFaq faqs={FAQS} />
    </ToolPage>
  );
}
