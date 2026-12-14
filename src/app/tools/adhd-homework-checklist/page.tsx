import type { Metadata } from 'next';
import Link from 'next/link';
import RoutineChecklistGeneratorLazy from '../routine-checklist-generator/generator-lazy';
import { ToolFaq, ToolPage, toolJsonLd, toolMetadata } from '../tool-template';

const PATH = '/tools/adhd-homework-checklist';
const TITLE = 'Free Printable ADHD Homework Checklist — Same-Day Check-Off & Points';

// growthRecord: strat-2026-12-14-3aa541a2 — ADHD homework checklist tool variant
// page: a same-day check-off, printable, scoreable homework list for easily
// distracted kids. Reuses the routine checklist generator; the hub and both
// sister pages are linked in the body below. No pricing copy on this page.

export const metadata: Metadata = {
  ...toolMetadata({
    path: PATH,
    title: TITLE,
    description:
      'A free printable homework checklist for easily distracted kids: three to six same-day rows, a box to tick the moment each row is done, and points your child totals the same evening. Edit, print — no signup.',
    ogImage: '/og/routine-checklist-generator.png',
  }),
  other: { growthRecord: 'strat-2026-12-14-3aa541a2' },
};

const FAQS: [string, string][] = [
  [
    'Is this ADHD homework checklist really free?',
    'Yes — no account, no email wall, no watermark. The generator runs in your browser, you print the checklist or save it as a PDF, and nothing you type is stored or sent anywhere.',
  ],
  [
    'What makes this checklist work for a child who is easily distracted?',
    'Three things, and they are the opposite of a weekly chart. The list is short — three to six rows, because working memory gives out before homework does. The check-off is same-day: each box is ticked the moment its row is done, while the effort is still fresh, not recalled on Saturday. And the points sit next to every row, so the score is visible tonight and your child does the adding themselves.',
  ],
  [
    'How does the scoring work on a printed checklist?',
    'Write the point value at the end of each row before you print — 1 for routine rows, 2–3 for the ones your child avoids — then hold a fixed evening scoring moment: sixty seconds, same time every night, your child totals the ticked rows and reads the number out loud. What the points buy is a reward-chart question, not a checklist question: the reward chart generator prices a small same-evening payout and a bigger weekly one, so this page stays one clean checklist.',
  ],
  [
    'Which template should we start with?',
    'The generator loads the After-School Routine by default — the whole evening from backpack-down to backpack-packed, which is the block where distraction does the most damage. If your child’s real problem is one giant homework blob, load the Homework by Subject preset instead: one row per subject block, hardest first, so “finish the math block” is a row that can actually be ticked tonight. For kids who cannot read yet, the Picture Routine template turns every row into a big picture with a two-word label — visual schedules work especially well for easily distracted kids.',
  ],
  [
    'Is the checklist enough on its own?',
    'For many families, yes — a short same-day checklist with points is the whole daily loop. If evenings still stall after a week, add two layers rather than more rows: the ADHD homework guide covers the environment and the routine around the checklist, and a reward chart gives the points somewhere to land. Do not lengthen the list; a longer checklist is more structure for you to enforce, not for your child to follow.',
  ],
];

export default function Page() {
  return (
    <ToolPage
      h1="ADHD Homework Checklist Generator"
      intro="Build a printable homework checklist that fits an easily distracted brain: three to six rows — one per assignment or subject block — a box your child ticks the moment the row is done, and points totaled the same evening. The generator below is our routine checklist generator loaded with the after-school routine; edit any row, pick your days, then print or save as PDF. Free, no account, no email wall."
      jsonLd={toolJsonLd({
        path: PATH,
        name: 'ADHD Homework Checklist Generator',
        description:
          'Free printable ADHD homework checklist: three to six same-day rows with check-off boxes and point values, scored the same evening — edit, print, no signup.',
        faqs: FAQS,
        howToName: 'How to make an ADHD homework checklist',
        steps: [
          ['Pick the rows', 'Choose three to six rows — one per assignment or subject block — each concrete enough to finish tonight, hardest subject first.'],
          ['Add check-off boxes and points', 'Every row prints with a checkbox and a point value: 1 for routine rows, 2–3 for the ones your child avoids, so the score is visible the moment a row is ticked.'],
          ['Print it where homework happens', 'Print straight from the browser or save as PDF and tape the checklist to the desk or the fridge — anywhere your child can reach it without leaving the room.'],
          ['Tick and total the same evening', 'Your child ticks each row as it finishes and totals the points at a fixed evening moment — the score lands tonight, not at the end of the week.'],
        ],
      })}
      generator={<RoutineChecklistGeneratorLazy />}
    >
      <section className="section" id="same-day-checkoff">
        <div className="section-heading narrow">
          <h2>Why the check has to land the same day</h2>
        </div>
        <p>
          An easily distracted child rarely loses the homework — they lose the delay between the homework and the
          credit for it. A weekly chart asks a nine-year-old to remember on Saturday why Tuesday mattered; by then the
          effort is a blur and the chart is wallpaper. The same-day checklist closes that gap. Each row is one concrete
          piece of tonight’s work, the box is ticked the moment the row is done while the proof is still standing in
          the room, and the points written beside it turn the tick into a number your child carries to the evening
          count themselves.
        </p>
        <p>
          Printing is not decoration here — it is the intervention. A one-page checklist taped where the work happens
          holds the starting line for a brain that drifts: no app to open, no tab to find, no grown-up to ask what
          comes next. The row says what is next; the box says when it counts.
        </p>
      </section>

      <section className="section section-alt" id="build-it">
        <div className="section-heading narrow">
          <h2>Build the checklist in four moves</h2>
        </div>
        <div className="steps">
          {[
            ['01', 'Three to six rows, no more', 'Working memory is the bottleneck, not effort: a list of ten rows loses a distracted child by row three. Cut until every remaining row is something that can finish tonight.'],
            ['02', 'One row, one finishable thing', '“Do math” is a fog; “finish the math page” is checkable. Each row should be a single block of work your child can start without instructions and tick without asking.'],
            ['03', 'Write points next to every row', 'One point for routine rows, two or three for the ones your child avoids — hardest first pays most. The visible pricing tells your child which rows matter without a word from you.'],
            ['04', 'Print it and post it in the room', 'Tape the checklist to the desk or the fridge — not inside a folder. A checklist your child has to go find is a checklist that gets skipped; distance is distraction’s best friend.'],
          ].map(([num, title, text]) => (
            <div className="step" key={num}>
              <div className="step-num">{num}</div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
        <p className="tool-body-more">
          The generator above is the same one that powers our{' '}
          <Link href="/tools/routine-checklist-generator">routine checklist generator</Link> — this page is its ADHD
          variant, loaded with the after-school routine, and every template in the hub works here too. The most useful
          swap is the <Link href="/tools/routine-checklist-generator?preset=subject-blocks">Homework by Subject
          preset</Link>: one row per subject block, hardest first, built for the child whose homework is really five
          assignments pretending to be one. For the research behind the scaffolding — why external structure beats
          reminders for ADHD brains, and how to set up the room around it — read the{' '}
          <Link href="/guides/adhd-homework-guide">ADHD homework guide</Link>. The scoring side lives on its own page:
          the <Link href="/tools/reward-chart-generator">reward chart generator</Link> prices what the points buy, so
          the checklist stays a checklist.
        </p>
      </section>

      <section className="section" id="scoring">
        <div className="section-heading narrow">
          <h2>How the points get scored — tonight, on paper</h2>
        </div>
        <p>
          Set each row’s point value before you print: 1 for the routine rows, 2–3 for the ones your child avoids,
          hardest first paying most. At a fixed evening moment — sixty seconds, same time every night — your child
          totals the ticked rows and reads the number out loud. Keep the scoring manual on purpose: counting their own
          points is the part of the loop an easily distracted child should own, and a total read aloud at seven
          o’clock teaches “finished work pays tonight” better than any weekend reveal.
        </p>
        <p>
          Keep the checklist and the rewards on separate pages: the checklist earns the points, and the{' '}
          <Link href="/tools/reward-chart-generator">reward chart generator</Link> prices what they buy — a small
          payout reachable the same evening and a bigger one worth a good week. That split keeps this page one clean
          checklist and keeps the reward math on a chart your child can watch fill up.
        </p>
      </section>

      <ToolFaq faqs={FAQS} />
    </ToolPage>
  );
}
