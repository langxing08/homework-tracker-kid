import type { Metadata } from 'next';
import Link from 'next/link';
import { CHART_PRESETS } from '@/lib/tools';
import RewardChartGeneratorLazy from './generator-lazy';
import { ToolPage, toolJsonLd, toolMetadata } from '../tool-template';

const PATH = '/tools/reward-chart-generator';
/** Content change date for this page — a fixed constant, never derived from build time. */
const LAST_MODIFIED = '2026-12-19';
const TITLE = 'Online Reward Chart Maker – Free for Parents, No Sign-Up';

export const metadata: Metadata = toolMetadata({
  path: PATH,
  title: TITLE,
  description:
    'Make a reward chart online in minutes: 15 templates, points and rewards you set, track on screen or print free. For parents of kids 3–12; no account needed.',
  ogImage: '/og/reward-chart-generator.png',
});

const FAQS: [string, string][] = [
  [
    'Can I make a reward chart online for free?',
    'Yes — the reward chart generator on this page is an online tool that runs entirely in your browser, and it is free: no account, no email, no watermark. Pick one of the fifteen templates, edit behaviors, points, and rewards in the live preview, then print your chart or save it as a PDF in about two minutes.',
  ],
  [
    'Is this reward chart maker really free?',
    'Yes — no account, no email wall, no watermark. The chart generator runs in your browser, you print it or save it as a PDF, and nothing you type is stored or sent anywhere.',
  ],
  [
    'What ages is the reward chart generator for?',
    'Three age presets cover preschool (ages 3–5, stars, two-point scale), ages 6–8 (first real points on a 1–3 scale), and ages 9–12 (a grown-up 1–5 scale with autonomy rewards). The rest of the template family works at any age: a Grades Chart that pays process behaviors instead of grades, a Weekly Goal Chart for semester goals, a Token Board for the sticker-to-points bridge, a First–Then Board for reluctant starters, screen time tokens and homework coupons to cut out, a ten-punch punch card, a printable Homework Completion Certificate for milestone moments, and two seasonal charts — a Winter Break Chart for the last week of December and a New Semester Chart for the January restart. Each preset also ships a library of extra behaviors you can add with one tap. Pick the closest one and edit anything — the presets are a starting point, not a rule.',
  ],
  [
    'Can I print reward coupons, screen time tokens, or a punch card?',
    'Yes — pick the Screen Time Tokens or Homework Reward Coupons template and the generator prints a full sheet of cut-out coupons (dashed lines included), each one a reward your child holds and spends like real money. The Punch Card template prints a ten-punch card instead: one punch per finished homework session, and a full card earns the big reward. Coupons work best for rewards that feel like currency; the punch card works best when nightly scoring is the part that keeps falling apart.',
  ],
  [
    'Can I use this as a goal chart for the semester?',
    'Yes — pick the Weekly Goal Chart preset. One row per goal (start homework by the agreed time, write down every assignment, finish the list before dinner), one column per day, and a weekly total your child tallies themselves. The full method — why process goals beat grade goals — is in our second semester goals guide.',
  ],
  [
    'Is a reward chart for grades a good idea?',
    'Yes — as long as the chart pays the process, not the grades themselves. Paying per A reliably backfires: kids start choosing easier books and cutting corners for the payout, and the interest the grades were supposed to represent drains away. The Grades Chart preset only pays inputs your child controls tonight — writing every assignment down, zero missing at the Sunday check, studying for the test on the plan instead of the night before. The full case, including the research behind it, is in our report card rewards guide.',
  ],
  [
    'What do I put on a homework certificate?',
    'The fact of what was finished, not an adjective. “Caught up every missing homework assignment” beats “amazing job”, because your child can hear it as true rather than as praise. One certificate per mountain — catching up all the missing work, finishing the reading log, a month of the routine — not one per worksheet. And once it is signed, it belongs to them: framed, taped to the wall, or thrown away, their call.',
  ],
  [
    'Stars or points — which should I use?',
    'Stars work best for preschoolers: physical, countable, and the chart itself is the fun. From about age 6 most kids handle points, because points let you price harder behaviors higher (starting on time earns 2, finishing the list earns 3) and save toward bigger rewards. The presets scale the point range with age — 1–2 for ages 3–5, 1–3 for ages 6–8, 1–5 for ages 9–12 — so the math never outgrows the child.',
  ],
  [
    'How many behaviors should a homework chart have?',
    'Three to five. A chart with twelve rows is a chore for you and a blur for your child. Every behavior should be something your child controls tonight — "start homework by 4:30", not "get good grades".',
  ],
  [
    'What do the print themes (Space, Animals, Sports) do?',
    'They are pure decoration: the same chart, same behaviors and points, printed in a different skin — a starry deep-blue header for the space fan, forest green for the animal lover, court stripes for the sports kid. Themes change nothing about how the chart works, and colors are tuned to print cleanly in color or in black and white.',
  ],
  [
    'Can I use this as a printable homework chart or sticker chart?',
    'Yes — that is the point. The generator produces a print-ready homework chart (choose "Save as PDF" in the print dialog for a file copy), and the empty cells work with stickers, stamps, stars, or a marker. If you want the deeper design — pricing rewards fairly, phasing the chart out — read our homework reward chart guide.',
  ],
  [
    'What if the chart stops working after a week?',
    'Usually the ratio, not the child: the first reward must be reachable within a day or two, and scoring must happen at the same time every evening. If both hold and it still fades, the chart has done its job and can retire — or move into a digital tracker that keeps scoring consistent for you.',
  ],
  [
    'Do I need to download or install anything to use this online reward chart?',
    'No — the reward chart maker runs entirely in your browser: no download, no app, no account. Open the page, pick a template, set behaviors, points, and rewards, and start scoring on screen. If you ever want paper, the same chart prints on one page.',
  ],
  [
    'Can we check off the chart on a phone or tablet?',
    'Yes — the online reward chart works on phones, tablets, and shared family devices. Most families pick one device of record for scoring: the child taps the check, and the parent confirms at the fixed evening scoring moment.',
  ],
  [
    'Does the reward chart maker save our chart?',
    'Your chart — behaviors, points, rewards, and the week’s checks — stays in your browser on the device you used; nothing you type is sent to a server. The Sunday review is just reopening the chart and looking at the week’s totals together.',
  ],
  [
    'Can we switch to a printed chart in the middle of the week?',
    'Yes — both versions come from the same generator. Print the chart (or choose "Save as PDF") any time, carry the running totals over by hand, and keep going. Reopening the page brings the same chart back on screen.',
  ],
];

export default function Page() {
  return (
    <ToolPage
      h1="Online Reward Chart Generator for Homework"
      intro="This free online reward chart maker builds a printable homework chart in about two minutes: pick one of fifteen templates, set behaviors, points, and rewards in your browser, and print. Made for parents of kids ages 3–12 — no account, no email, nothing to sign up for."
      jsonLd={toolJsonLd({
        path: PATH,
        name: 'Online Reward Chart Generator for Homework',
        description: 'Free online reward chart maker for homework: behaviors × days × stars or points × rewards, with live preview and print-ready output.',
        faqs: FAQS,
        howToName: 'How to make a homework reward chart',
        steps: [
          ['Pick a template', 'Start from the template closest to your family — an age band (3–5, 6–8, 9–12), the grades process chart, the goal chart, or a seasonal winter break or new semester chart. It loads into the generator with one click.'],
          ['Set behaviors and days', 'Keep three to five behaviors your child controls tonight ("start homework by 4:30", "write down every assignment"), set the point value of each, and choose which days appear on the chart.'],
          ['Price the rewards', 'Set one small daily reward reachable within a day or two, and one weekly reward worth saving for. The weekly reward must cost more than the daily one.'],
          ['Print and post it', 'Print straight from the browser (or save as PDF) and tape the chart where homework happens — visible from your child\u2019s seat. Score it at the same time every evening.'],
        ],
      })}
      generator={<RewardChartGeneratorLazy />}
    >
      <section className="section" id="online-no-print">
        <div className="section-heading narrow">
          <h2>Online reward chart：不打印直接用</h2>
        </div>
        <p>
          This page is the online reward chart itself: the generator at the top builds your chart in the browser
          and you check it off on screen — no printer, no paper, no signup. Pick a homework behavior preset, and
          the rows, point values, and MON–FRI grid are ready in seconds; edit anything to match your family’s
          evenings. Nothing you type is sent anywhere, so an online reward chart here means open, set, and start
          scoring tonight.
        </p>
      </section>

      <section className="section section-alt" id="three-steps-build">
        <div className="section-heading narrow">
          <h2>浏览器里三步建表：选行为、定分值、排一周</h2>
        </div>
        <p>
          Building the chart in the browser takes three steps. First, choose the behaviors: three to five things
          your child controls tonight — the homework behavior presets load a ready-made set (write every
          assignment down, start by the agreed time, finish the list before dinner) that you can edit row by row.
          Second, set the point value of each behavior, so the hard one pays most. Third, lay out the week: the
          default grid runs MON–FRI, and you can drop or add days with one tap. The live preview updates as you
          go — the chart exists the moment the third step is done.
        </p>
      </section>

      <section className="section" id="daily-weekly-settle">
        <div className="section-heading narrow">
          <h2>每天勾选与当日/每周两级结算</h2>
        </div>
        <p>
          Day to day, scoring is a tap: your child checks the cell, the row’s points count toward the day, and the
          WK column on the right edge adds the week up by itself. Settlement runs at two levels. The daily level
          is the evening count — at the fixed scoring moment, check the day’s points against the same-day reward
          and pay out if it clears. The weekly level is the weekend tally — add up the MON–FRI grid together and
          see whether the weekly reward was earned. Two tiers, one rule: the weekly reward must cost clearly more
          than the daily one, or saving stops making sense.
        </p>
      </section>

      <section className="section section-alt" id="when-to-print">
        <div className="section-heading narrow">
          <h2>什么时候才需要打印</h2>
        </div>
        <p>
          Most weeks you don’t: the online chart checks off faster than paper, and the totals are always current.
          Printing earns its place in exactly two cases — a preschooler who wants to press a physical star onto
          paper (a fridge chart is visible all day in a way a browser tab is not), and a week that travels, like
          shared custody or a grandparents’ visit, where paper goes along without a device. When one of those
          arrives, the same chart prints from the generator in one click — the online version never takes the
          print route away.
        </p>
      </section>

      <section className="section" id="homework-preset-week">
        <div className="section-heading narrow">
          <h2>示例：作业行为预设表的一周实测</h2>
        </div>
        <p>
          Take the early-grades homework behavior preset as loaded: four rows (write every assignment down · 1
          pt, start homework by 4:30 · 2 pts, finish my list before dinner · 3 pts, pack my backpack · 1 pt) on a
          MON–FRI grid, with the same-day reward at 10 pts and the weekly reward at 35 pts. A normal Tuesday —
          checklist written, started on time, list finished — clears 6 points, so the daily reward lands by
          Thursday without heroics. By Friday the WK column shows 26; the weekend tally is a two-minute look at
          the grid rather than a reconstruction from memory. One week of this is usually enough to see whether
          the pricing is right — and any row or reward can be repriced in the generator in seconds.
        </p>
      </section>

      <section className="section" id="homework-completion-chart">
        <div className="section-heading narrow">
          <h2>Homework completion chart: what it is, with a real example from this generator</h2>
        </div>
        <p>
          A homework completion chart is a homework chart that tracks one thing only — whether each assigned task was
          actually finished on the day it was due: one row per task, one column per day, a check in the cell when the
          task is done, and a weekly total that counts the checks. The definition is verifiable at a glance — a filled
          cell means that row’s task was completed that day, an empty cell means it was not, and the Wk column adds the
          finished ones up. No adjectives and no “did my best”: a homework completion chart records finished or not
          finished, per row, per day, and nothing else.
        </p>
        <p>
          The example below is the real output of the reward chart generator on this page — the Early Grades preset
          (ages 6–8) with three days of a normal week checked off on screen:
        </p>
        <div className="print-sheet" data-theme="classic">
          <div className="sheet-head">
            <h2>Homework Completion Chart</h2>
            <p className="sheet-for">for Mia</p>
          </div>
          <div className="chart-scroll">
            <table className="chart-table">
              <thead>
                <tr>
                  <th className="chart-behavior-head">Behavior</th>
                  <th scope="col">Mon</th>
                  <th scope="col">Tue</th>
                  <th scope="col">Wed</th>
                  <th scope="col">Thu</th>
                  <th scope="col">Fri</th>
                  <th className="chart-total-head">Wk</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">
                    Write every assignment down<span className="row-points"> 1 pt</span>
                  </th>
                  <td className="chart-cell">✓</td>
                  <td className="chart-cell">✓</td>
                  <td className="chart-cell">✓</td>
                  <td className="chart-cell" />
                  <td className="chart-cell" />
                  <td className="chart-total">3</td>
                </tr>
                <tr>
                  <th scope="row">
                    Start homework by 4:30<span className="row-points"> 2 pts</span>
                  </th>
                  <td className="chart-cell">✓</td>
                  <td className="chart-cell">✓</td>
                  <td className="chart-cell">✓</td>
                  <td className="chart-cell" />
                  <td className="chart-cell" />
                  <td className="chart-total">6</td>
                </tr>
                <tr>
                  <th scope="row">
                    Finish my list before dinner<span className="row-points"> 3 pts</span>
                  </th>
                  <td className="chart-cell" />
                  <td className="chart-cell">✓</td>
                  <td className="chart-cell">✓</td>
                  <td className="chart-cell" />
                  <td className="chart-cell" />
                  <td className="chart-total">6</td>
                </tr>
                <tr>
                  <th scope="row">
                    Pack my backpack<span className="row-points"> 1 pt</span>
                  </th>
                  <td className="chart-cell">✓</td>
                  <td className="chart-cell" />
                  <td className="chart-cell">✓</td>
                  <td className="chart-cell" />
                  <td className="chart-cell" />
                  <td className="chart-total">2</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="sheet-rewards">
            <h3>Rewards</h3>
            <p>
              <strong>10 pts</strong> — 15 extra minutes of screen time
            </p>
            <p>
              <strong>35 pts</strong> — Friend sleepover or family outing
            </p>
          </div>
          <div className="sheet-foot">
            <p>
              Possible per day: <strong>7 pts</strong>
              {' · '}
              per week: <strong>35 pts</strong>
            </p>
            <p className="sheet-week-total">This week I earned: 17 pts</p>
          </div>
        </div>
        <p>
          Read as a week: Monday 4 points, Tuesday 6, Wednesday 7 — 17 of the 35 possible points by Wednesday night,
          which is why the same-day reward lands midweek without heroics and Thursday and Friday stay open. This is
          where a homework completion chart earns its keep: the completion number sits on the sheet where your child
          can see it, so the weekend conversation is a two-minute look at the grid together instead of a negotiation
          over what “done” means.
        </p>
        <p className="tool-body-more">
          To build your own, open the <a href="#generator">online reward chart generator at the top of this page</a>,
          load the Early Grades preset, and swap the rows for your child’s actual list — the checks in the example are
          the same on-screen taps the live chart uses, and the printed version keeps empty cells for stickers or a
          marker. Prefer a sheet where the grid totals itself as you tick? The{' '}
          <Link href="/tools/homework-chart-generator">homework chart generator</Link> prints the same completion
          logic as a one-page weekly homework chart.
        </p>
      </section>

      <section className="section section-alt" id="online-faq-mobile-storage">
        <div className="section-heading narrow">
          <h2>常见问题：手机能用吗、记录存在哪、换设备怎么办</h2>
        </div>
        <p>
          <strong>手机能用吗？</strong> Yes — the online reward chart works on phones and tablets; the config
          inputs and the MON–FRI grid are laid out to stay usable at small widths, and most families score on one
          device of record. <strong>记录存在哪？</strong> In your browser, on the device you used — behaviors,
          points, rewards, and the week’s checks stay on the device; nothing you type is sent to a server.
          <strong> 换设备怎么办？</strong> The chart is not locked to one device: reopen the page on the new
          device, load the same preset, and set the same behaviors and prices — or print the chart and carry the
          totals over by hand mid-week. The system is the chart; the device is just where the checks happen to
          live.
        </p>
      </section>

      <section className="section" id="templates">
        <div className="section-heading">
          <h2>Fifteen templates, one generator</h2>
          <p>
            Every template loads into the generator above with one click — three written for an age band with a point
            scale that grows with it, plus a grades chart that pays process behaviors, a goal chart, a token board, a
            first–then board, cut-out coupon sheets, a punch card, a reading chart, a printable completion
            certificate, and two seasonal charts (winter break and the January new-semester restart) that lead the
            tab strip from November through February. Each ships a library of extra behaviors you can quick-add
            before you print.
          </p>
        </div>
        <div className="problem-grid">
          {CHART_PRESETS.map((p) => (
            <div key={p.id}>
              <h3>
                {p.name} <span className="preset-ages">({p.ages})</span>
              </h3>
              <p>{p.blurb}</p>
              {p.variant === 'coupons' && p.coupons ? (
                <ul className="preset-behaviors">
                  {p.coupons.slice(0, 4).map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                  <li>
                    + {p.coupons.length - 4} more coupons on the printable sheet
                  </li>
                </ul>
              ) : p.variant === 'punch-card' ? (
                <ul className="preset-behaviors">
                  {p.behaviors.slice(0, 3).map((b) => (
                    <li key={b.label}>{b.label}</li>
                  ))}
                  <li>+ {p.punches} punch circles — one per finished session</li>
                </ul>
              ) : p.variant === 'certificate' && p.scenarios ? (
                <ul className="preset-behaviors">
                  {p.scenarios.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                  <li>+ signature and date lines — prints one landscape page in black and white</li>
                </ul>
              ) : (
                <ul className="preset-behaviors">
                  {p.behaviors.map((b) => (
                    <li key={b.label}>
                      {b.label} <strong>· {p.mode === 'stars' ? `${b.points}★` : `${b.points} pts`}</strong>
                    </li>
                  ))}
                  <li>
                    + {p.library.length} more behaviors in the {p.ages} quick-add library
                  </li>
                </ul>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="section section-alt">
        <div className="section-heading narrow">
          <h2>How to make a chart that survives week two</h2>
        </div>
        <div className="steps">
          {[
            ['01', 'Reward behaviors, not grades', 'Every row must be something your child controls tonight. "Start by 4:30" earns a star; "get an A" cannot be earned on a Tuesday.'],
            ['02', 'Price the hard thing highest', 'The behavior your child avoids — usually starting, or the hated subject — is worth 3 points while routine items earn 1. The pricing quietly says: I know which parts are hard.'],
            ['03', 'Keep the first reward close', 'A five-year-old will not save for a month. The same-day tier should be reachable within a day or two; the weekly tier teaches waiting only after the daily one works.'],
            ['04', 'Score at a fixed time, together', 'Your child marks the chart, you confirm — same anchor every evening, sixty seconds. Consistent scoring is the single strongest predictor of whether the chart survives the month.'],
          ].map(([num, title, text]) => (
            <div className="step" key={num}>
              <div className="step-num">{num}</div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
        <p className="tool-body-more">
          For the full design — age-by-age reward ideas, paper versus digital, and how to phase the chart out once habits
          stick — read our <Link href="/guides/homework-reward-chart">homework reward chart guide</Link>. Starting a new
          semester? Pair this chart with the <Link href="/guides/new-semester-homework-schedule">new semester homework
          schedule template</Link>, and turn &ldquo;better grades&rdquo; into goals your child can actually earn with the{' '}
          <Link href="/guides/second-semester-goals-for-kids">second semester goals guide</Link> — the Weekly Goal Chart
          preset above is its companion. And when the printed chart has done its job and keeping score consistent becomes
          the bottleneck, <Link href="/signup">Homework Tracker</Link> runs the same system with points that tally
          themselves. Brand new to reward charts? The <Link href="/guides/reward-chart-for-kids">reward
          chart for kids guide</Link> is the parent-friendly overview, and the{' '}
          <Link href="/guides/printable-reward-chart">printable reward chart guide</Link> covers the
          print-at-home route. And if the chart is heading into the classroom instead of the kitchen, the{' '}
          <Link href="/guides/school-reward-chart">school reward chart guide</Link> lays out grade-band examples for
          lower and upper elementary.
        </p>
      </section>

      <section className="section" id="online-reward-chart">
        <div className="section-heading narrow">
          <h2>Use it as an online reward chart: open, set, go (no download)</h2>
        </div>
        <p>
          The reward chart maker on this page is a true online reward chart: nothing to download, install, or sign up
          for. Open the page, pick one of the fifteen templates, set the behaviors, points, and rewards in the live
          preview, and the chart is ready — right here in the browser, in about two minutes. The online version does
          everything the printed chart does, and you never have to find a working printer first.
        </p>
      </section>

      <section className="section section-alt" id="checking-off-on-screen">
        <div className="section-heading narrow">
          <h2>Checking off on screen: phone, tablet, shared family device</h2>
        </div>
        <p>
          Scoring happens on screen: tap the cell, the check goes in, done. The online reward chart works on whatever
          your family already has — a phone propped on the kitchen counter, a tablet living on the homework desk, or
          the shared family laptop. Because the chart lives in the browser rather than on the fridge, it follows the
          evening instead of the other way around: at the table for the evening count, on the couch for the bedtime
          check, wherever your fixed scoring moment actually happens.
        </p>
      </section>

      <section className="section" id="saving-and-sunday-review">
        <div className="section-heading narrow">
          <h2>Saving and the Sunday review: your week lives in the browser</h2>
        </div>
        <p>
          The reward chart maker keeps your chart in the browser, so a closed tab is not a lost week. Behaviors,
          points, rewards, and the checks you tap stay on your device — nothing you type is sent to a server. That is
          what makes the Sunday review easy: open the chart, look at the week’s totals together, and ask the two
          questions that matter — did the first reward land fast enough, and did scoring happen at the same time every
          night? The whole week is on screen to look at together, no paper shuffling required.
        </p>
      </section>

      <section className="section section-alt" id="online-vs-printed">
        <div className="section-heading narrow">
          <h2>When an online reward chart beats a printed one (and when it doesn’t)</h2>
        </div>
        <p>
          An online reward chart wins whenever paper is the bottleneck: no printer or ink to hunt down, nothing to
          lose under a stack of homework, and scoring travels with whatever device the evening is happening on. The
          totals are also always current, which quietly ends the Wednesday-night argument about whether Tuesday was
          really ticked.
        </p>
        <p>
          Printed still wins in two cases. Little kids: a preschooler pressing a star onto paper with their own hand
          is part of the reward, and a chart on the fridge is visible all day in a way a browser tab is not. And weeks
          that travel — shared custody, grandparents’ house, holiday — where paper goes along without needing a
          device. The honest answer is that the generator serves both: the same chart that runs online can be printed
          any morning it is needed.
        </p>
      </section>

      <section className="section" id="household-screen-scoring-rules">
        <div className="section-heading narrow">
          <h2>Household rules for screen scoring: who taps, when you look together</h2>
        </div>
        <p>
          On-screen scoring works best with three rules agreed in daylight. Who taps: the child marks their own
          checks, the parent confirms at the fixed evening scoring moment — sixty seconds, same anchor every night.
          When you look together: scoring is a shared ritual, not a background tap from the other room; the confirming
          glance is the part that makes the chart work. And one device of record: whichever phone or tablet the family
          scores on stays the scoring device for the week, so nobody is reconstructing Thursday from memory on
          Saturday.
        </p>
      </section>

      <section className="section section-alt" id="switching-online-printed">
        <div className="section-heading narrow">
          <h2>Switching between online and printed versions mid-week</h2>
        </div>
        <p>
          Because both versions come from the same generator, you can switch mid-week without rebuilding anything.
          Printer-free week turning into a fridge week? Print the chart (or choose “Save as PDF” in the print dialog)
          and the same behaviors, points, and rewards come out on paper — carry the running totals over by hand and
          keep going. Going the other way — the printed copy is lost, the marker dries out, the week gets busy —
          reopen the page, set the same behaviors and prices, and score the rest of the week on screen. The chart is
          the system; the online reward chart maker is simply the version of it that is always in your pocket.
        </p>
      </section>

      <section className="section" id="online-vs-printable-2-minutes">
        <div className="section-heading narrow">
          <h2>Online vs printable: what you get here in 2 minutes</h2>
        </div>
        <p>
          Both answers come from the same page. The <a href="#generator">online reward chart</a> at the top builds your
          chart in the browser: pick a template, type three to five behaviors, price each with points, and the live
          preview updates as you go. Nothing to download, no account, no email — a usable chart in about two minutes.
        </p>
        <p>
          The same generator is also the printable route: one click on <strong>Print / Save as PDF</strong> puts the
          finished chart on paper or into a file, with everything except the chart stripped from the layout. So you
          choose per week — score on screen when the device is handy, print when the fridge is the better place. Either
          way, you start at the <a href="#generator">reward chart generator above</a>.
        </p>
      </section>

      <section className="section section-alt" id="pick-a-homework-scenario">
        <div className="section-heading narrow">
          <h2>Pick a homework scenario: rows, points, rewards</h2>
        </div>
        <p>
          A chart that works has three ingredients, and the generator walks you through each. Rows: three to five
          behaviors your child controls tonight — &ldquo;start homework by 4:30&rdquo;, &ldquo;write down every
          assignment&rdquo;, &ldquo;reading log done&rdquo;. Points: 1–3 by difficulty, so the behavior your child
          avoids pays most. Rewards: one small same-day reward and one weekly reward worth saving for.
        </p>
        <p>
          The fifteen templates in the <a href="#templates">preset strip above</a> load a full starting set of rows,
          points, and rewards for a specific scenario — an age band, a grades process chart, a weekly goal chart, or a
          seasonal restart chart. Pick the closest one in the <a href="#generator">generator</a>, then edit every row
          until it matches your family’s evenings.
        </p>
      </section>

      <section className="section" id="weekly-mon-fri-grid">
        <div className="section-heading narrow">
          <h2>The weekly MON–FRI grid with points and the WK total</h2>
        </div>
        <p>
          The default chart is a weekly grid: one row per behavior, one column per day from MON through FRI, and a WK
          total column at the right edge where the week’s points add up. Each row shows its point value next to the
          behavior, and the foot of the chart shows what a perfect day and a perfect week are worth — so the math is
          visible to your child, not hidden in your head.
        </p>
        <p>
          The days are editable: tap MON–FRI in the <a href="#generator">generator</a> to drop a day the family is
          usually out, or add SAT/SUN when homework happens on weekends. Scoring stays automatic — as checks go in, the day’s points tally toward the WK column, and you settle the week against the rewards you set.
        </p>
      </section>

      <section className="section section-alt" id="how-the-week-settles">
        <div className="section-heading narrow">
          <h2>How the week settles: daily reward vs weekend reward</h2>
        </div>
        <p>
          Two reward tiers keep the week honest. The daily reward is small and close: reachable within a day or two of
          earning, so a five-year-old never has to wait a week to learn that the chart pays out. The weekly — or
          weekend — reward costs more and teaches waiting, but only once the daily tier is working.
        </p>
        <p>
          At the fixed evening scoring moment, check the day’s points against the daily price; on the weekend, tally
          the WK column together and see if the weekly reward was earned. The generator prices both rewards in points
          rather than money, and it flags the rule that matters: <a href="#generator">set the weekly reward</a> to
          cost clearly more than the daily one, or saving stops making sense to your child.
        </p>
      </section>

      <section className="section" id="print-and-post">
        <div className="section-heading narrow">
          <h2>Print, save as PDF, and post it where homework happens</h2>
        </div>
        <p>
          When the preview looks right, hit <strong>Print / Save as PDF</strong> — the one-click print layout keeps
          only the chart: title, rows, the MON–FRI grid, the WK total, and the two rewards. Choose your printer for
          paper or &ldquo;Save as PDF&rdquo; for a file you can reprint any week.
        </p>
        <p>
          Then post it where homework actually happens: taped to the desk or fridge, visible from your child’s seat,
          next to the pencil cup — not filed away where nobody sees it between scoring moments. A chart that isn’t visible doesn’t get checked. Build the chart in the <a href="#generator">generator above</a>, print it,
          and tape it up tonight. If a printable weekly sheet fits your family better than a behavior grid, the{' '}
          <Link href="/tools/homework-chart-generator">homework chart generator</Link> builds task rows with points
          and a grid that totals itself on one printed page.
        </p>
      </section>

      <section className="section section-alt" id="points-meaningful">
        <div className="section-heading narrow">
          <h2>Choosing rewards that keep 1–3 points meaningful</h2>
        </div>
        <p>
          On a 1–3 point scale, a point has to buy something real or the numbers become decoration. Keep the daily
          reward at a price your child can hit within a day or two of ordinary effort — a few points, not twenty — and
          let the weekly reward be the only thing that demands a saved-up week. If everything is affordable by
          Tuesday, the chart stops steering behavior by Wednesday.
        </p>
        <p>
          Good point-priced rewards are usually privileges rather than purchases: choosing the weekend movie, twenty
          extra minutes of screens, picking Saturday’s breakfast, a later bedtime on Friday. Price the rewards inside
          the <a href="#generator">generator</a> in points, watch the first week, and reprice anything that gets
          earned too easily or never at all — the 1–3 scale only stays meaningful while the prices do.
        </p>
      </section>

      <p className="tool-body-more muted">Last updated: {LAST_MODIFIED}.</p>
      <section className="section section-alt" id="faq">
        <div className="container">
          <div className="section-heading">
            <h2>FAQ</h2>
          </div>
          <div className="faq">
            {FAQS.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </ToolPage>
  );
}
