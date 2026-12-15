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
      <section className="section" id="generator-first">
        <div className="section-heading narrow">
          <h2>首屏：生成器先行</h2>
          <p>The homework chart generator leads the page — the tool is the first thing on screen, the text explains how to fill it well.</p>
        </div>
        <p>
          This homework chart generator is the whole tool, and it loads before anything else: the weekly homework chart
          renders at the top of the page with the Ages 6–8 scenario already filled in — task rows carrying their point
          values, a five-day grid, and both rewards priced. Every field on the sheet is editable — the chart title, the
          task rows and their points, the days on the grid, and both rewards. Click a cell to mark a task finished that
          day and the grid keeps the running score itself; what you see in the live preview is exactly what prints.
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
        <p className="tool-body-more">
          The scoring rules behind every preset: keep the list to three to five task rows a parent can verify at a
          glance, and let difficulty set the value — points run 1–5, routine items at 1–2, the genuinely hard row at the
          top of the scale. &ldquo;All assigned work done&rdquo; earning more than &ldquo;planner written at
          school&rdquo; tells your child, without a word, which part of the evening you actually care about. Vague rows
          — &ldquo;do your best&rdquo; — never make the sheet; every row should be something you can verify the same way
          twice.
        </p>
      </section>

      <section className="section" id="weekly-grid">
        <div className="section-heading narrow">
          <h2>周网格用法示例</h2>
          <p>One worked week on the default grid — the arithmetic is the sheet&rsquo;s job, not yours.</p>
        </div>
        <p>
          Take the default Ages 6–8 weekly homework chart: three task rows — finished my homework list (3 pts), read my
          20 minutes (2 pts), backpack packed at night (1 pt) — across five school-day columns, so a full day is worth
          6 pts and the week tops out at 30. Mark Tuesday&rsquo;s rows done and three numbers move at once: the day
          total along the bottom row, each task&rsquo;s own week total in the right-hand column, and the whole week in
          the bottom-right corner cell. When the day total reaches the same-day reward&rsquo;s 4-point cost the cell
          highlights; the week total does the same at the weekend cost — so Friday&rsquo;s payout is a number instead of
          a negotiation. Change a row&rsquo;s points midweek and every total updates on the spot; the next printout
          carries the new arithmetic.
        </p>
      </section>

      <section className="section section-alt" id="two-tier-rewards">
        <div className="section-heading narrow">
          <h2>两级奖励怎么定</h2>
          <p>Two rewards close the loop — one reachable tomorrow, one worth a week.</p>
        </div>
        <p>
          The same-day reward should cost about half to two-thirds of one good day&rsquo;s points — on a 6-point day,
          price it at 4 — so the first payout lands within a day or two of starting. The weekend reward should cost a
          few good days together — 25 on that same sheet means roughly four strong days — so waiting for Friday or
          Saturday means something instead of feeling like a trick. Both lines print under the grid with their point
          values, and any total that reaches a cost highlights right in the sheet. When a reward stops motivating, edit
          its price and reprint — the homework chart maker is a tool, not a contract.
        </p>
      </section>

      <section className="section" id="tracker-division">
        <div className="section-heading narrow">
          <h2>和作业追踪器的分工</h2>
          <p>Paper chart or browser tracker — each runs the week the other can&rsquo;t.</p>
        </div>
        <p>
          This page prints: one sheet per week, posted at eye level where the afternoon actually happens, your child
          making the marks by hand — the mechanic that makes the routine stick. The{' '}
          <Link href="/tools/online-homework-tracker">online homework tracker</Link> is the same scoring system living
          in the browser instead: no printer needed, totals always current, and the week follows whatever device the
          evening is happening on. A practical split: run the printed chart when visibility and the child&rsquo;s own
          hand are the bottleneck, switch to the tracker when keeping the evening scoring consistent is. Around the two,
          the <Link href="/tools/routine-checklist-generator">routine checklist generator</Link> prints the when, the{' '}
          <Link href="/tools/homework-contract-generator">homework contract generator</Link> signs the deal, and
          everything else lives on the <Link href="/">Homework Tracker home page</Link>.
        </p>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="section-heading">
            <h2>常见问题</h2>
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
