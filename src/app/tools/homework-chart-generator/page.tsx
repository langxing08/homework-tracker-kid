import type { Metadata } from 'next';
import Link from 'next/link';
import { HOMEWORK_CHART_PRESETS } from '@/lib/tools';
import HomeworkChartGeneratorLazy from './generator-lazy';
import { ToolFaq, ToolPage, toolJsonLd, toolMetadata } from '../tool-template';

const PATH = '/tools/homework-chart-generator';
const TITLE = 'Homework Chart Generator — Free Printable Weekly Homework Chart';

export const metadata: Metadata = toolMetadata({
  path: PATH,
  title: TITLE,
  description:
    "Free homework chart generator: list the week's homework tasks, set each task's points, price the same-day and weekend rewards, and print a weekly homework chart whose grid adds the score itself. No account needed.",
  ogImage: '/og/homework-chart-generator.png',
});

const FAQS: [string, string][] = [
  [
    'Is this homework chart generator really free?',
    'Yes. The generator runs entirely in your browser: no account, no email, nothing stored or sent anywhere. List the tasks, set the points, price the same-day and weekend rewards, and print as many weekly homework charts as you need — the printout is one page.',
  ],
  [
    'What does the weekly grid score by itself?',
    "The arithmetic. Every task row carries its point value, and as you mark a task finished on a day the grid keeps the running score: each day's earned points add up along the bottom row, each task's own week total fills the right-hand column, and the whole week lands in the bottom-right corner cell. Change a task's points and every total updates in the live preview — the same numbers print on the sheet.",
  ],
  [
    'How many tasks should the chart list, and for how many points?',
    'Three to five rows — a chart with ten tasks becomes the homework. Points run 1–5 by difficulty and the hardest task should pay the most: "all assigned work done" at 5, "planner written at school" at 2. Score only what you can check the same way twice; everything else is a wish, not a task.',
  ],
  [
    'How do I set the same-day and weekend rewards?',
    "The same-day reward should cost about half to two-thirds of one good day's points, so the first payout lands within a day or two of starting. The weekend reward should cost a few good days together — out of reach of a single strong day, so waiting for Friday or Saturday means something. All three homework scenario presets come priced this way; edit either line freely.",
  ],
  [
    'How is this different from the reward chart generator?',
    'The reward chart generator is the full template library — stars for preschoolers, first–then boards, coupons, punch cards, certificates. This homework chart generator builds exactly one layout: the weekly homework grid with automatic day and week scoring, tuned for school-night tasks and the same-day/weekend reward rhythm.',
  ],
  [
    'Does the chart need a homework contract behind it?',
    'It helps. The chart tracks the score; a contract sets the deal — start time, who does what, what happens when a day is skipped. If the afternoon argument repeats every day, build a one-page agreement with the homework contract generator and let this chart be its scoreboard.',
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
          'Free homework chart generator: list the tasks, set the points, price the same-day and weekend rewards, and print a weekly homework chart whose grid adds the score itself. No account required.',
        faqs: FAQS,
        howToName: 'How to build a weekly chart with this homework chart generator',
        steps: [
          ['Pick a homework scenario', 'Load the closest weekly grid — Ages 6–8, Ages 9–12, or the 7-day version that includes the weekend — then change anything.'],
          ['List the tasks and set the points', 'Three to five task rows, points 1–5 by difficulty, the hardest task paying most.'],
          ['Price the two rewards', 'Set what the same-day reward costs in points and what the weekend reward costs — the presets come priced and both lines stay editable.'],
          ['Print the weekly chart', 'Mark tasks finished and the grid adds day totals along the bottom and the week total in the corner; print one page and score the week on paper.'],
        ],
      })}
      generator={<HomeworkChartGeneratorLazy />}
    >
      <section className="section" id="presets">
        <div className="section-heading">
          <h2>Homework scenario presets</h2>
          <p>Start from a ready-made week, then change anything: task rows, points, both rewards, the days on the grid.</p>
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
              Every field on the sheet is editable. Add or remove task rows, reprice either reward, drop the weekend
              columns — the grid re-adds the possible scores the moment anything changes.
            </p>
          </div>
        </div>
      </section>

      <section className="section section-alt" id="scoring">
        <div className="section-heading narrow">
          <h2>How the weekly grid scores itself</h2>
          <p>Four steps, one printed page — and the arithmetic is the grid&rsquo;s job, not yours.</p>
        </div>
        <div className="steps">
          {[
            ['01', 'List the week’s tasks', 'Three to five rows a parent can verify at a glance: the homework list finished, the reading logged, the backpack packed. Vague rows — “do your best” — never make the sheet.'],
            ['02', 'Set each task’s points', 'Points run 1–5 by difficulty, and the hardest task pays the most. The point value prints right on the row, so the score is never argued after the fact.'],
            ['03', 'Price the same-day and weekend rewards', 'The same-day reward costs about half of one good day; the weekend reward costs a few good days together. Both lines print under the grid with their prices.'],
            ['04', 'Mark the days — the totals fill themselves', 'Click a cell when a task is finished that day: day totals add up along the bottom row, each task’s week total fills the corner column, and the week total lands in the bottom-right cell. The same numbers print with the sheet.'],
          ].map(([num, title, text]) => (
            <div className="step" key={num}>
              <div className="step-num">{num}</div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section" id="rewards">
        <div className="section-heading narrow">
          <h2>Pricing the same-day and weekend rewards</h2>
          <p>The two reward lines on the sheet do different jobs — so they get priced differently.</p>
        </div>
        <p>
          The same-day reward keeps the week alive: it should cost roughly half to two-thirds of one good day&rsquo;s
          points, so a child who starts strong gets paid within a day or two. The weekend reward teaches waiting: it
          should sit just past what one strong day can reach — three or four good days together — so Friday or Saturday
          arrives as something the week built, not something claimed on the spot. When a day&rsquo;s total reaches the
          same-day price, the grid marks that total cell; the week total does the same at the weekend price, so the
          printout tells you at a glance what has been earned.
        </p>
        <p className="tool-body-more">
          Both prices are yours to change — currency that does not motivate is the wrong currency. For a full menu of
          rewards to spend points on, the <Link href="/tools/reward-chart-generator">reward chart generator</Link> prints
          coupon books, punch cards, and fifteen other layouts; the presets here price the same way that generator does.
        </p>
      </section>

      <section className="section section-alt" id="pair">
        <div className="section-heading narrow">
          <h2>Print the chart, then pair it with the deal</h2>
          <p>A chart scores the week; the deal behind it is what makes the score mean something.</p>
        </div>
        <p>
          Print the sheet on Sunday, post it where homework actually happens, and mark each evening&rsquo;s finished
          tasks — the grid keeps the running score, so Friday&rsquo;s payout is a number instead of a negotiation. When a
          task stops fitting the week, change its points; every total updates on the spot and the next printout carries
          the new arithmetic.
        </p>
        <p className="tool-body-more">
          If the afternoons themselves are the fight, sign a one-page agreement first with the{' '}
          <Link href="/tools/homework-contract-generator">homework contract generator</Link> — tasks, parent promises,
          consequences, and signature lines — and let this chart be its weekly scoreboard. Everything else a homework week
          needs lives on the <Link href="/">Homework Tracker home page</Link>.
        </p>
      </section>

      <ToolFaq faqs={FAQS} />
    </ToolPage>
  );
}
