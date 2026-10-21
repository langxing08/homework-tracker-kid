import type { Metadata } from 'next';
import Link from 'next/link';
import { CHART_PRESETS } from '@/lib/tools';
import RewardChartGeneratorLazy from './generator-lazy';
import { ToolFaq, ToolPage, toolJsonLd, toolMetadata } from '../tool-template';

const PATH = '/tools/reward-chart-generator';
const TITLE = 'Homework Reward Chart Maker — Free, Print-Ready Generator';

export const metadata: Metadata = toolMetadata({
  path: PATH,
  title: TITLE,
  description:
    'Free homework reward chart maker: pick behaviors, days, stars or points, and rewards — preview it live and print a chart that works. No signup, ready in two minutes.',
  ogImage: '/og/reward-chart-generator.png',
});

const FAQS: [string, string][] = [
  [
    'Is this reward chart maker really free?',
    'Yes — no account, no email wall, no watermark. The chart generator runs in your browser, you print it or save it as a PDF, and nothing you type is stored or sent anywhere.',
  ],
  [
    'What ages is the reward chart generator for?',
    'The three built-in templates cover ages 5–7 (stars, tiny behaviors), 8–9 (points with a same-day and a weekly reward tier), and 10–12 (autonomy rewards like later bedtimes). Pick the closest one and edit anything — the age ranges are a starting point, not a rule.',
  ],
  [
    'Stars or points — which should I use?',
    'Stars work better for ages 5–7: physical, countable, and the chart itself is the fun. Points work better from about age 8, because they let you price harder behaviors higher (starting on time earns 3, packing the bag earns 1) and save toward bigger rewards.',
  ],
  [
    'How many behaviors should a homework chart have?',
    'Three to five. A chart with twelve rows is a chore for you and a blur for your child. Every behavior should be something your child controls tonight — "start homework by 4:30", not "get good grades".',
  ],
  [
    'Can I use this as a printable homework chart or sticker chart?',
    'Yes — that is the point. The generator produces a print-ready homework chart (choose "Save as PDF" in the print dialog for a file copy), and the empty cells work with stickers, stamps, stars, or a marker. If you want the deeper design — pricing rewards fairly, phasing the chart out — read our homework reward chart guide.',
  ],
  [
    'What if the chart stops working after a week?',
    'Usually the ratio, not the child: the first reward must be reachable within a day or two, and scoring must happen at the same time every evening. If both hold and it still fades, the chart has done its job and can retire — or move into a digital tracker that keeps scoring consistent for you.',
  ],
];

export default function Page() {
  return (
    <ToolPage
      h1="Homework Reward Chart Generator"
      intro="Build a reward chart in two minutes: pick 3–5 behaviors, choose your days, decide stars or points, set the rewards — then print it or save it as a PDF. Three ready-made templates included."
      jsonLd={toolJsonLd({
        path: PATH,
        name: 'Homework Reward Chart Generator',
        description: 'Free online reward chart maker for homework: behaviors × days × stars or points × rewards, with live preview and print-ready output.',
        faqs: FAQS,
      })}
      generator={<RewardChartGeneratorLazy />}
    >
      <section className="section" id="templates">
        <div className="section-heading">
          <h2>Three charts families actually keep</h2>
          <p>Each template loads into the generator above with one click — change any behavior, point value, or reward before you print.</p>
        </div>
        <div className="problem-grid">
          {CHART_PRESETS.map((p) => (
            <div key={p.id}>
              <h3>
                {p.name} <span className="preset-ages">({p.ages})</span>
              </h3>
              <p>{p.blurb}</p>
              <ul className="preset-behaviors">
                {p.behaviors.map((b) => (
                  <li key={b.label}>
                    {b.label} <strong>· {p.mode === 'stars' ? `${b.points}★` : `${b.points} pts`}</strong>
                  </li>
                ))}
              </ul>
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
          schedule template</Link>. And when the printed chart has done its job and keeping score consistent becomes the
          bottleneck, <Link href="/signup">Homework Tracker</Link> runs the same system with points that tally themselves.
        </p>
      </section>

      <ToolFaq faqs={FAQS} />
    </ToolPage>
  );
}
