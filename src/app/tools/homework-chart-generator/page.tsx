import type { Metadata } from 'next';
import Link from 'next/link';
import { HOMEWORK_CHART_PRESETS } from '@/lib/tools';
import HomeworkChartGeneratorLazy from './generator-lazy';
import { ToolPage, toolJsonLd, toolMetadata } from '../tool-template';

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
      intro="作业图表生成器：周网格、每行为分值、当日与每周两级奖励"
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
          <h2>首屏：生成器先行</h2>
          <p>The homework chart generator is the first thing on this page — build the sheet now, read the method below.</p>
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

      <section className="section section-alt" id="presets-points">
        <div className="section-heading">
          <h2>作业行为预设与积分规则</h2>
          <p>Three homework scenario presets cover the school years, and the point rules stay the same across all of them.</p>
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
        <p>
          Pricing follows one rule set: keep the list to three to five rows a parent can verify at a glance, then let
          difficulty set the value on a 1–5 scale — routine items at 1–2, the genuinely hard one at the top. Vague rows
          never make the sheet. &ldquo;All assigned work done&rdquo; earning more than &ldquo;planner written at
          school&rdquo; tells your child, without a word, which part of the evening you actually care about.
        </p>
      </section>

      <section className="section" id="grid-example">
        <div className="section-heading narrow">
          <h2>周网格用法示例</h2>
          <p>One row per task, one column per day — here is how a real week runs across the weekly homework chart.</p>
        </div>
        <p>
          Take the default Ages 6–8 preset as the example: three task rows (homework list finished, 20 minutes read,
          backpack packed), Monday through Friday columns, and a week total in the corner. Mark a task finished on a day
          and three numbers move at once — the day total along the bottom row, that task&rsquo;s own week total in the
          right-hand column, and the whole week in the bottom-right corner cell. When a day total reaches the same-day
          reward&rsquo;s point cost, the cell highlights; the week total does the same at the weekend cost — so
          Friday&rsquo;s payout is a number instead of a negotiation.
        </p>
        <p className="tool-body-more">
          The homework chart maker keeps the arithmetic on the sheet, not in your head: change a row&rsquo;s points
          midweek and every total updates on the spot, and the next printout carries the new numbers. Turn weekend
          columns on for reading and catch-up weeks, off when five days is already the whole fight.
        </p>
      </section>

      <section className="section section-alt" id="rewards">
        <div className="section-heading narrow">
          <h2>两级奖励怎么定</h2>
          <p>A small same-day reward and a weekend reward — priced so the first payout lands fast.</p>
        </div>
        <p>
          Two rewards close the loop. The same-day reward should cost about half to two-thirds of one good day&rsquo;s
          points, so the first payout lands within a day or two of starting; the weekend reward should cost a few good
          days together, so waiting for Friday or Saturday means something. Both lines print under the grid with their
          point values, and totals that reach them highlight in the sheet.
        </p>
        <p className="tool-body-more">
          If the first reward is never reached by midweek, lower its cost before lowering expectations — the chart is a
          tool, not a contract. Reprint any time; the grid re-adds the possible totals the moment a price changes.
        </p>
      </section>

      <section className="section" id="tracker-split">
        <div className="section-heading narrow">
          <h2>和作业追踪器的分工</h2>
          <p>One system, two surfaces — paper for the fridge, the browser for the week that travels.</p>
        </div>
        <p>
          The printed chart and the <Link href="/tools/online-homework-tracker">online homework tracker</Link> run the
          same task rows and point totals, so pick the surface that fits the week. Paper wins when the chart needs to
          be visible all day at the homework spot and your child should make the marks by hand. The tracker wins when
          the evening travels between houses or devices, or when keeping the scoring consistent — not the checking —
          is the part that keeps slipping. Print the chart for the fridge week, move to the tracker for the busy one,
          and carry the running totals over either direction.
        </p>
        <p className="tool-body-more">
          When a task stops fitting the week, edit its points and reprint — the chart is a tool, not a contract. For
          the wider system around it, the <Link href="/tools/routine-checklist-generator">routine checklist generator</Link>{' '}
          prints the when, the <Link href="/tools/homework-contract-generator">homework contract generator</Link> signs
          the deal, and everything else lives on the <Link href="/">Homework Tracker home page</Link>. Still weighing
          paper against the apps? Our{' '}
          <Link href="/guides/printable-homework-chart-vs-app">printable homework chart</Link> vs app guide lays
          out the trade-offs.
        </p>
      </section>

      <section className="section section-alt" id="faq">
        <div className="container">
          <div className="section-heading">
            <h2>常见问题</h2>
          </div>
          <div className="faq">
            {FAQS.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p dangerouslySetInnerHTML={{ __html: a }} />
              </details>
            ))}
          </div>
        </div>
      </section>
    </ToolPage>
  );
}
