import type { Metadata } from 'next';
import Link from 'next/link';
import { HOMEWORK_CHART_PRESETS } from '@/lib/tools';
import HomeworkChartGeneratorLazy from './generator-lazy';
import { ToolFaq, ToolPage, toolJsonLd, toolMetadata } from '../tool-template';

const PATH = '/tools/homework-chart-generator';
const TITLE = 'Homework Chart Generator — Printable Weekly Homework Chart';

export const metadata: Metadata = toolMetadata({
  path: PATH,
  title: TITLE,
  description:
    "Generate a printable weekly homework chart: task rows with points, a same-day reward and a weekend reward, and a grid that adds the score itself. No account needed.",
  ogImage: '/og/homework-chart-generator.png',
});

const FAQS: [string, string][] = [
  [
    'How does this homework chart generator work?',
    'Pick a homework scenario preset, list three to five task rows, set each row&rsquo;s points, choose what the same-day and weekend rewards cost in points, and print — one page, straight from the browser. Nothing is stored or sent anywhere; the whole chart is generated on your device.',
  ],
  [
    'Which grid should I use for my child&rsquo;s age?',
    'Ages 6–8 do best with three task rows on a small scale, where finishing the list pays most. Ages 9–12 can carry four rows on a wider scale — hardest subject first and nothing missing earn the top values. The 7-day grid adds Saturday and Sunday columns for reading and catch-up weeks.',
  ],
  [
    'How many points should each task row be worth?',
    'Points run 1–5 by difficulty, and the hardest task on the list should carry the most. Every row should be something you can verify the same way twice — &ldquo;finished my homework list&rdquo; scores cleanly, &ldquo;did my best&rdquo; never does.',
  ],
  [
    'How does the weekly total settle?',
    'The grid does the arithmetic. Marking a task finished on a day updates the day totals along the bottom row, each task&rsquo;s own week total in the right-hand column, and the whole week in the bottom-right corner. When a total reaches a reward&rsquo;s point cost, the cell highlights — the same numbers print on the sheet.',
  ],
  [
    'Where should I post the printed chart?',
    'Where the homework actually happens: the desk or kitchen table beats a bedroom wall, and the fridge works if the afternoon always passes it. One printed page per week, posted at eye level, beats a binder nobody opens — reset it at the same time each week so the ritual holds.',
  ],
  [
    'Can I change the tasks, days, and rewards after printing once?',
    'Yes — every field on the sheet is editable. Add or remove task rows, turn weekend columns on or off, or re-set either reward&rsquo;s point cost; the grid re-adds the possible totals the moment anything changes, and the next printout carries the new arithmetic.',
  ],
];

export default function Page() {
  return (
    <ToolPage
      h1="Homework Chart Generator"
      intro="This homework chart generator turns tonight&rsquo;s plan into a printable weekly homework chart: task rows with points, a same-day reward, a weekend reward — and a grid that adds the score itself."
      jsonLd={toolJsonLd({
        path: PATH,
        name: 'Homework Chart Generator',
        description:
          "Generate a printable weekly homework chart: task rows with points, a same-day reward and a weekend reward, and a grid that adds the score itself. No account required.",
        faqs: FAQS,
        howToName: 'How to build a weekly chart with this homework chart generator',
        steps: [
          ['Build your chart in the generator above', 'Pick a homework scenario — Ages 6–8, Ages 9–12, or the 7-day grid — then change anything on the sheet.'],
          ['Pick the grid that fits the age', 'Three rows for the early grades, four on a wider scale for the planner years, seven columns when the weekend counts.'],
          ['Set each row&rsquo;s points', 'Points 1–5 by difficulty, the hardest task paying most, every row verifiable at a glance.'],
          ['Print and post the chart', 'The grid adds day totals along the bottom and the week total in the corner; print one page and post it where homework happens.'],
        ],
      })}
      generator={<HomeworkChartGeneratorLazy />}
    >
      <section className="section" id="build">
        <div className="section-heading narrow">
          <h2>Build your homework chart</h2>
          <p>The generator above is the whole tool — everything below explains how to fill it well.</p>
        </div>
        <p>
          The weekly grid at the top of this page is ready to use: it loads the Ages 6–8 homework scenario by default,
          and every field on the sheet is editable — the chart title, the task rows and their points, the days on the
          grid, and both rewards. Click a cell to mark a task finished that day and the grid keeps the running score
          itself; what you see in the live preview is exactly what prints.
        </p>
        <p className="tool-body-more">
          The fastest path: pick a homework scenario below the title, replace the task rows with your child&rsquo;s
          actual week, and press <strong>Print / Save as PDF</strong>. The whole build takes about two minutes — the
          chart is generated entirely in your browser, with no account and nothing stored or sent.
        </p>
      </section>

      <section className="section section-alt" id="ages">
        <div className="section-heading">
          <h2>Pick the grid by age</h2>
          <p>Three homework scenarios cover the school years — start from the closest, then change anything.</p>
        </div>
        <div className="problem-grid">
          {HOMEWORK_CHART_PRESETS.map((p) => (
            <div key={p.id}>
              <h3>{p.name}</h3>
              <p>{p.blurb}</p>
            </div>
          ))}
          <div>
            <h3>Your own week</h3>
            <p>
              Age bands are starting points, not rules. A strong nine-year-old may need only three rows; a sixth-grader
              buried in missing work may start with the catch-up columns — the grid re-adds the possible totals the
              moment any row or day changes.
            </p>
          </div>
        </div>
      </section>

      <section className="section" id="points">
        <div className="section-heading narrow">
          <h2>How to set each row&rsquo;s points</h2>
          <p>Points run 1–5 by difficulty, and the value prints right on the row.</p>
        </div>
        <p>
          Keep the list to three to five rows a parent can verify at a glance: the homework list finished, the reading
          logged, the backpack packed. Vague rows — &ldquo;do your best&rdquo; — never make the sheet. Then let
          difficulty set the value: routine items at 1–2, the genuinely hard one at the top of the scale. &ldquo;All
          assigned work done&rdquo; earning more than &ldquo;planner written at school&rdquo; tells your child, without
          a word, which part of the evening you actually care about.
        </p>
        <p className="tool-body-more">
          Two rewards close the loop. The same-day reward should cost about half to two-thirds of one good day&rsquo;s
          points, so the first payout lands within a day or two of starting; the weekend reward should cost a few good
          days together, so waiting for Friday or Saturday means something. Both lines print under the grid with their
          point values, and totals that reach them highlight in the sheet.
        </p>
      </section>

      <section className="section section-alt" id="totals">
        <div className="section-heading narrow">
          <h2>How the week&rsquo;s totals settle</h2>
          <p>The arithmetic is the grid&rsquo;s job, not yours — three totals, all automatic.</p>
        </div>
        <p>
          Mark a task finished on a day and three numbers move at once: the day total along the bottom row, that
          task&rsquo;s own week total in the right-hand column, and the whole week in the bottom-right corner cell. When
          a day total reaches the same-day reward&rsquo;s point cost, the cell highlights; the week total does the same
          at the weekend cost — so Friday&rsquo;s payout is a number instead of a negotiation. Change a row&rsquo;s
          points midweek and every total updates on the spot; the next printout carries the new arithmetic.
        </p>
      </section>

      <section className="section" id="post">
        <div className="section-heading narrow">
          <h2>Where to print and post the chart</h2>
          <p>One printed page, posted where homework happens, beats a binder nobody opens.</p>
        </div>
        <p>
          The print layout strips everything except the chart — one page, and in the print dialog you can choose
          &ldquo;Save as PDF&rdquo; for a file or your printer for paper. Post it at eye level where the afternoon
          actually happens: the desk or kitchen table first, the fridge if the walk home always passes it. Let your
          child make the marks — checking off their own finished work is the mechanic that makes the chart stick — and
          reset the sheet the same time each week, so the routine, not the paper, carries the habit.
        </p>
        <p className="tool-body-more">
          When a task stops fitting the week, edit its points and reprint — the chart is a tool, not a contract. For the
          wider system around it, the <Link href="/tools/routine-checklist-generator">routine checklist generator</Link>{' '}
          prints the when, the <Link href="/tools/homework-contract-generator">homework contract generator</Link> signs
          the deal, and everything else lives on the <Link href="/">Homework Tracker home page</Link>. Still weighing
          paper against the apps? Our{' '}
          <Link href="/guides/printable-homework-chart-vs-app">printable homework chart</Link> vs app guide lays
          out the trade-offs.
        </p>
      </section>

      <ToolFaq faqs={FAQS} />
    </ToolPage>
  );
}
