import type { Metadata } from 'next';
import Link from 'next/link';
import { ROUTINE_PRESETS } from '@/lib/tools';
import RoutineChecklistGeneratorLazy from './generator-lazy';
import { ToolFaq, ToolPage, toolJsonLd, toolMetadata } from '../tool-template';

const PATH = '/tools/routine-checklist-generator';
const TITLE = 'Free Printable Homework Routine Chart Maker — After-School, Morning & Bedtime Checklists';

export const metadata: Metadata = toolMetadata({
  path: PATH,
  title: TITLE,
  description:
    'A free printable homework routine chart maker with ten ready-made templates — morning, after-school, bedtime, reading, subject blocks, working-parent evenings, two kids, picture, age 5, and ages 9–10. Set the steps, pick your days, preview it live, and print straight from the browser — no signup, no email.',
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
    'After-school. It is the block with the most friction and the clearest structure: decompress first, then homework, then the day is genuinely done. Add the morning routine once the after-school one runs itself, and the bedtime routine last — most families run all three within a month. The other seven templates cover a specific week shape or age: the Nightly Reading Log for reading-homework kids, Homework by Subject for block-by-block lists, Working Parent Evenings for the 6-to-8 window, Two Kids One Parent for staggered blocks, the Picture Routine for kids who cannot read yet, and the two age templates — Age 5 (K) and Ages 9–10 — which come pre-loaded with the right step count and rhythm for each age.',
  ],
  [
    "My child can't read yet. Will a checklist still work?",
    'Yes — that is exactly what the Picture Routine template is for. It is a picture schedule: every step gets a big emoji (a snack, a pencil, a book) with a two-word label underneath, in the same after-school order as the classic routine. A four- or five-year-old follows the pictures and checks off each box without reading a single sentence — and you can swap any emoji for one your own child recognizes better. Open the Picture Routine tab in the generator above, adjust the pictures, then print. If you want the fuller version of this approach, our kindergarten homework routine guide walks the little years end to end, and the ADHD homework guide covers why a visual schedule works so well for busy brains. (Sticker-worthy completion deserves a payoff, too — the reward chart generator has a non-reader-friendly stars mode.)',
  ],
  [
    'How do I keep the chart working past week one?',
    'Three rules: your child marks the boxes, not you; the chart lives where the routine happens (door, fridge, desk); and you review it at a fixed time each evening for sixty seconds. The chart is a contract between you two — if you stop looking at it, so will they.',
  ],
  [
    'What ages is this checklist for?',
    'Ages 3–12. Kids who cannot read yet (roughly 3–6) start with the Picture Routine template — big pictures, two-word labels. Five-year-olds in kindergarten have their own five-step template, Age 5 (K): pictures first, no clock times, because at five the sequence is the skill. Younger readers (5–7) use any template as a visual schedule, checking off each step with a marker or sticker as it happens. Around nine or ten, switch to the Ages 9–10 template — six steps with times the child fills in themselves, plus a Sunday review row — and from about age 8 generally, hand over the editing: kids who set their own step times follow them far more often than kids who are handed a chart.',
  ],
  [
    'Can I edit the times and steps?',
    'Yes — that is the point of a generator rather than a static PDF. Every template loads with one click, and then every time, step, and picture is editable: rename a step, shift the times to match your family, swap an emoji for one your child knows better, add or delete steps, and choose which days appear on the printed chart.',
  ],
];

export default function Page() {
  return (
    <ToolPage
      h1="Routine & Homework Checklist Generator"
      intro="Build a printable routine checklist in two minutes: start from one of ten ready-made routines — morning, after-school, bedtime, nightly reading, subject blocks, working-parent evenings, two kids with one parent, a picture routine for non-readers, or the age-based templates for age 5 and ages 9–10 — adjust the times and steps, choose your days, then print it or save it as a PDF. It is free with no signup and no email wall — you print straight from the browser."
      jsonLd={toolJsonLd({
        path: PATH,
        name: 'Routine & Homework Checklist Generator',
        description:
          'Free online checklist maker for after-school, morning, and bedtime routines: steps × times × days, with live preview and print-ready output.',
        faqs: FAQS,
        howToName: 'How to make a homework routine chart',
        steps: [
          ['Start from a routine template', 'Load the routine closest to your family — after-school, morning, bedtime, reading, subject blocks, working-parent evenings, two kids, picture routine, or the age 5 / ages 9–10 templates — with one click.'],
          ['Anchor each step to a clock time', 'Give every step a time ("4:15 — hardest subject first"), not a vague order. Times turn the routine into a schedule your child can run without you in the room. Keep four to eight steps, no more.'],
          ['Choose your days', 'Pick which days print on the chart — school days only, or the full week including the Sunday review row.'],
          ['Print it and let your child mark it', 'Print straight from the browser, post it where the routine happens, and have your child check off each step as it happens. You review at a fixed evening time; you do not stand over the chart with a pen.'],
        ],
      })}
      generator={<RoutineChecklistGeneratorLazy />}
    >
      <section className="section" id="templates">
        <div className="section-heading">
          <h2>Ten routines families actually keep</h2>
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
                    {s.weekly ? (
                      <strong>Sunday</strong>
                    ) : (
                      s.time.trim() && <strong>{s.time}</strong>
                    )}
                    {s.weekly || s.time.trim() ? ' · ' : ''}
                    {s.icon ? `${s.icon} ` : ''}
                    {s.label}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="tool-body-more">
          The last one deserves a word: the Picture Routine is a visual homework schedule — every step is a picture a
          non-reader can follow — and it loads straight into the generator via the{' '}
          <Link href={`${PATH}?preset=picture-routine`}>picture routine template link</Link>. Swap any emoji for one
          your own child knows better before you print. For the full little-years playbook behind it, read the{' '}
          <Link href="/guides/kindergarten-homework-routine">kindergarten homework routine guide</Link>; for why a
          visual schedule calms busy brains, the <Link href="/guides/adhd-homework-guide">ADHD homework guide</Link>{' '}
          covers the research. And a chart only works where it lives — the{' '}
          <Link href="/guides/homework-station-ideas">homework station setup checklist</Link> tells you where to hang
          it and what belongs next to it. The two age templates bookend the range: the{' '}
          <Link href={`${PATH}?preset=age-5`}>Age 5 (K) template</Link> and the{' '}
          <Link href={`${PATH}?preset=age-10`}>Ages 9–10 template</Link> — and the{' '}
          <Link href="/guides/homework-by-age">homework by age guide</Link> walks the years between them.
        </p>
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
