import type { Metadata } from 'next';
import Link from 'next/link';
import { ROUTINE_PRESETS } from '@/lib/tools';
import RoutineChecklistGeneratorLazy from './generator-lazy';
import { ToolFaq, ToolPage, toolJsonLd, toolMetadata } from '../tool-template';

const PATH = '/tools/routine-checklist-generator';
const TITLE = 'After-School Routine & Homework Checklist Maker — Free Printable Generator';

export const metadata: Metadata = toolMetadata({
  path: PATH,
  title: TITLE,
  description:
    'Free printable checklist maker for morning, after-school, bedtime, reading, subject-block, working-parent, and two-kids routines: set the times and steps, pick your days, preview it live, and print. Seven ready-made templates, no signup.',
  ogImage: '/og/routine-checklist-generator.png',
});

const FAQS: [string, string][] = [
  [
    'Is this routine checklist maker really free?',
    'Yes — no account, no email wall, no watermark. The generator runs in your browser, you print the checklist or save it as a PDF, and nothing you type is stored or sent anywhere.',
  ],
  [
    "What's the difference between a routine chart and a homework checklist?",
    'A homework checklist covers one sitting — the assignments to finish today. A routine chart covers the whole block of time — snack, decompress, homework, backpack — with a clock time for each step. This generator does both: keep the homework steps and drop the rest for a pure checklist, or use the full sequence as a routine chart.',
  ],
  [
    'Which routine should we start with?',
    'After-school. It is the block with the most friction and the clearest structure: decompress first, then homework, then the day is genuinely done. Add the morning routine once the after-school one runs itself, and the bedtime routine last — most families run all three within a month. The other four templates cover a specific week shape: the Nightly Reading Log for reading-homework kids, Homework by Subject for block-by-block lists, Working Parent Evenings for the 6-to-8 window, and Two Kids, One Parent for staggered blocks.',
  ],
  [
    'How do I keep the chart working past week one?',
    'Three rules: your child marks the boxes, not you; the chart lives where the routine happens (door, fridge, desk); and you review it at a fixed time each evening for sixty seconds. The chart is a contract between you two — if you stop looking at it, so will they.',
  ],
  [
    'What ages is this checklist for?',
    'Ages 5–12. Younger kids (5–7) use it as a visual schedule — check off each step with a marker or sticker as it happens. From about age 8, hand over the editing: kids who set their own step times follow them far more often than kids who are handed a chart.',
  ],
  [
    'Can I edit the times and steps?',
    'Yes — that is the point of a generator rather than a static PDF. Every template loads with one click, and then every time and every step is editable: rename a step, shift the times to match your family, add or delete steps, and choose which days appear on the printed chart.',
  ],
];

export default function Page() {
  return (
    <ToolPage
      h1="Routine & Homework Checklist Generator"
      intro="Build a printable routine checklist in two minutes: start from one of seven ready-made routines — morning, after-school, bedtime, nightly reading, subject blocks, working-parent evenings, or two kids with one parent — adjust the times and steps, choose your days, then print it or save it as a PDF."
      jsonLd={toolJsonLd({
        path: PATH,
        name: 'Routine & Homework Checklist Generator',
        description:
          'Free online checklist maker for after-school, morning, and bedtime routines: steps × times × days, with live preview and print-ready output.',
        faqs: FAQS,
      })}
      generator={<RoutineChecklistGeneratorLazy />}
    >
      <section className="section" id="templates">
        <div className="section-heading">
          <h2>Seven routines families actually keep</h2>
          <p>Each template loads into the generator above with one click — change any time or step before you print.</p>
        </div>
        <div className="problem-grid">
          {ROUTINE_PRESETS.map((p) => (
            <div key={p.id}>
              <h3>
                {p.name} <span className="preset-ages">({p.tag})</span>
              </h3>
              <p>{p.blurb}</p>
              <ul className="preset-behaviors">
                {p.steps.map((s) => (
                  <li key={s.label}>
                    <strong>{s.time}</strong> · {s.label}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="section section-alt">
        <div className="section-heading narrow">
          <h2>How to make a routine that survives week two</h2>
        </div>
        <div className="steps">
          {[
            ['01', 'Anchor every step to a clock time', '“Homework after snack” is negotiable at 4:15; “4:15 — hardest subject first” is a fact. Times turn your routine from a request into a schedule your child can run without you in the room.'],
            ['02', 'Decompress before homework', 'A 30-minute gap after school — snack, movement, no screens — is the single highest-leverage step on the chart. Homework that starts calm takes half as long as homework that starts in the car.'],
            ['03', 'Four to eight steps, no more', 'A routine with fifteen steps is a document, not a routine. If everything matters, nothing does: cut until each remaining step is something you would actually enforce on a bad Tuesday.'],
            ['04', 'Your child marks the boxes', 'The check-off is the reward for younger kids and the proof of autonomy for older ones. You review at a fixed time each evening; you do not stand over the chart with a pen.'],
          ].map(([num, title, text]) => (
            <div className="step" key={num}>
              <div className="step-num">{num}</div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
        <p className="tool-body-more">
          For the full design — why the after-school block matters most and how to troubleshoot a routine that keeps
          collapsing — read our <Link href="/guides/after-school-homework-routine">after-school homework routine
          guide</Link>. The scenario templates have their own deep dives: the{' '}
          <Link href="/guides/reading-homework-routine">reading homework routine</Link> behind the reading log, the{' '}
          <Link href="/guides/homework-routine-working-parents">working parents homework routine</Link> behind the
          6-to-8 window, and the{' '}
          <Link href="/guides/homework-with-multiple-kids">multiple kids homework guide</Link> behind the staggered
          blocks. Pair this checklist with the{' '}
          <Link href="/tools/reward-chart-generator">reward chart generator</Link> so finishing the routine earns
          something concrete, or the{' '}
          <Link href="/guides/weekly-homework-schedule-template">weekly homework schedule template</Link> for the
          week-level view. And when the printed chart has done its job and remembering the times becomes your job,{' '}
          <Link href="/signup">Homework Tracker</Link> runs the same routine with reminders that send themselves.
        </p>
      </section>

      <ToolFaq faqs={FAQS} />
    </ToolPage>
  );
}
