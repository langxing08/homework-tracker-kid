import type { Metadata } from 'next';
import Link from 'next/link';
import AdhdHomeworkChecklistGeneratorLazy from './generator-lazy';
import { ToolFaq, ToolPage, toolJsonLd, toolMetadata } from '../tool-template';

const PATH = '/tools/adhd-homework-checklist';
const TITLE = 'Free Printable ADHD Homework Checklist — Same-Day Check-Off & Points';

// growthRecord: strat-2026-12-16-262cf972 — expand the ADHD homework checklist
// page and give it its own generator (previously strat-2026-12-14-3aa541a2,
// which embedded the routine checklist generator). The page now renders a
// dedicated generator (generator.tsx + generator-lazy.tsx beside this file,
// following the routine-checklist-generator pattern). Sections, in order: a
// filled example; the step-by-step evening breakdown (in the door / homework
// block / wrap-up); one checkbox and a point value per step; print setup and
// the daily reprint; FAQ — then a closing CTA that hands visitors back up to
// the generator. Keywords carried: adhd homework checklist, printable adhd
// homework checklist, adhd homework planner, adhd after school checklist.
// No pricing copy anywhere on this page.

export const metadata: Metadata = {
  ...toolMetadata({
    path: PATH,
    title: TITLE,
    description:
      'A free printable ADHD homework checklist that doubles as a nightly planner: three to six steps through in-the-door, homework and wrap-up, one checkbox and a point value per step, and a running total that climbs as your child ticks — on screen or on a fresh printed sheet every evening. No signup.',
    ogImage: '/og/routine-checklist-generator.png',
  }),
  other: { growthRecord: 'strat-2026-12-16-262cf972' },
};

const FAQS: [string, string][] = [
  [
    'Is this ADHD homework checklist really free?',
    'Yes — no account, no email wall, no watermark. The generator runs in your browser, you print the checklist or save it as PDF, and nothing you type or tick is stored or sent anywhere.',
  ],
  [
    'What makes this checklist work for a child who is easily distracted?',
    'Three things, and they are the opposite of a weekly chart. The list is short — three to six steps, because working memory gives out before homework does. The check-off is same-day: each box is ticked the moment its step is done, while the effort is still fresh, not recalled on Saturday. And a point value sits next to every step, so the score is visible tonight and your child does the adding themselves — on screen, the running total updates with every tick.',
  ],
  [
    'How does the scoring work on a printed checklist?',
    'The point value prints at the end of each row — 1 for routine steps, 2–3 for the ones your child avoids — and the sheet leaves the total blank on purpose. At a fixed evening moment, sixty seconds, same time every night, your child adds the ticked rows and reads the number out loud. What the points buy is a reward-chart question, not a checklist question: the reward chart generator handles that side, so this page stays one clean checklist.',
  ],
  [
    'Which preset should we start with?',
    'The generator loads the whole evening by default — the ADHD after school checklist from backpack-down to backpack-packed, which is the block where distraction does the most damage. If evenings stall at one moment, load just that phase instead: In the Door for the child who never gets started, Homework Block for the child facing one giant homework blob, Wrap-Up for the child whose backpack never makes it to the door. For kids who cannot read yet, the Picture Routine template in the routine checklist generator turns every row into a big picture with a two-word label.',
  ],
  [
    'Why reprint every evening instead of laminating one chart?',
    'Because the sheet is a plan for tonight, not a semester contract. A fresh print means empty boxes every evening, the rows can shrink after three hard days without anyone feeling a loss, and tomorrow’s hardest subject gets chosen tonight — which is exactly the ownership an ADHD homework planner is for. Laminated charts survive; living checklists get used.',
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
      intro="Build a printable ADHD homework checklist that fits an easily distracted brain: three to six steps through the evening — in the door, the homework block, wrap-up — each row carrying one checkbox and one point value, with a running total that climbs as your child ticks. The generator below loads the whole ADHD after school checklist by default; edit any step or score, tick on screen, or print a fresh sheet every evening. Free, no account, no email wall."
      jsonLd={toolJsonLd({
        path: PATH,
        name: 'ADHD Homework Checklist Generator',
        description:
          'Free printable ADHD homework checklist: three to six steps through in-the-door, homework and wrap-up, one checkbox and a point value per step, a running total on screen and empty boxes on paper — edit, tick, print, no signup.',
        faqs: FAQS,
        howToName: 'How to make an ADHD homework checklist',
        steps: [
          ['Pick the phase', 'Start from the whole-evening preset — in the door, homework block, wrap-up — or load just the phase where the evening keeps stalling.'],
          ['Set the steps and points', 'Keep three to six steps, each finishable tonight: 1 point for routine rows, 2–3 for the ones your child avoids, hardest work paying the most.'],
          ['Print it where homework happens', 'Print straight from the browser or save as PDF and post the sheet at the desk — one page, empty boxes, a fresh print every evening.'],
          ['Tick and total the same evening', 'Your child ticks the box the moment a step is done — on paper, or on screen where the running total updates — and reads the point total out loud at a fixed evening moment.'],
        ],
      })}
      generator={<AdhdHomeworkChecklistGeneratorLazy />}
    >
      <section className="section" id="filled-example">
        <div className="section-heading narrow">
          <h2>A filled example: a completed ADHD homework checklist</h2>
        </div>
        <p>
          Here is a filled-in printable ADHD homework checklist for a real nine-year-old — six steps across the
          evening’s three phases, each ticked the moment it was done, with the points the row carried. Two rows did
          not happen tonight; that is what a real evening looks like, and the sheet still scored:
        </p>
        <ul>
          <li><strong>✓ Backpack on its hook, shoes away — 1 point</strong> (ticked at 3:32, before the snack even started)</li>
          <li><strong>✓ Snack and water at the table, screens off — 1 point</strong></li>
          <li><strong>✓ Hardest subject first: one page of math, timer on — 3 points</strong> (the avoided subject, worth the most)</li>
          <li><strong>✓ Five-minute movement break, timer on again — 1 point</strong></li>
          <li><strong>☐ Finish the reading chapter — 2 points</strong> (ran out of evening; tomorrow’s first row)</li>
          <li><strong>✓ Homework folder back in the backpack — 2 points</strong></li>
          <li><strong>☐ Desk clear, chair pushed in — 1 point</strong> (missed — a shrug, not a fight)</li>
        </ul>
        <p>
          <strong>Tonight’s total: 8 of 11 points</strong>, added by the child at seven o’clock and read out loud —
          the fixed evening scoring moment. Notice the shape: three to six rows, no row longer than one sitting of
          work, one checkbox and one score per row, hardest work worth the most, and the two unticked rows already
          written into tomorrow instead of argued about tonight. Rebuild this exact list in the generator above in
          about a minute: it loads the whole evening by default, every step and score is editable, and Print hands
          you the same one-page sheet with empty boxes.
        </p>
      </section>

      <section className="section section-alt" id="step-by-step">
        <div className="section-heading narrow">
          <h2>Step by step: in the door, homework, wrap-up</h2>
        </div>
        <p>
          The checklist follows the evening’s own order, because an ADHD after school checklist only works when the
          rows arrive in the sequence the evening actually happens in. Three phases, in order, every day:
        </p>
        <div className="problem-grid">
          <div>
            <h3>1 · In the door — the first ten minutes</h3>
            <p>
              The entry ramp, and it is deliberately cheap: backpack lands on the same hook, shoes go away, snack
              and water land at the table with screens off. The goal is not productivity — it is arrival. Two or
              three rows that cannot fail put the first ticks on the sheet before any real work starts, so momentum
              is already moving when the hard row appears.
            </p>
          </div>
          <div>
            <h3>2 · Homework block — hardest first, one block at a time</h3>
            <p>
              One row per block of work, and the hardest subject gets the biggest score — it is the row the brain
              will route around, so it pays the most and goes first while the evening still has fuel. A timer bounds
              each block, one five-minute movement break sits in the middle, and every row is small enough to finish
              in one sitting: “finish the math page” ticks; “do math” never does.
            </p>
          </div>
          <div>
            <h3>3 · Wrap-up — stage tomorrow tonight</h3>
            <p>
              The closing rows make tomorrow morning cheap: finished work back in the folder, folder in the bag,
              backpack by the door, desk clear. Then the loop closes — the points are added out loud at the same
              fixed moment every evening, and tomorrow’s first row gets named tonight, so the next day starts with a
              row instead of a decision.
            </p>
          </div>
        </div>
        <p>
          Keep the phases even when the rows change — that fixed sequence is the structure an easily distracted
          brain is leaning on. For the research behind it and the room setup that supports it, the{' '}
          <Link href="/guides/adhd-homework-guide">ADHD homework guide</Link> covers the environment around the
          checklist, and the <Link href="/guides/homework-by-age">homework by age guide</Link> shows how the rows
          themselves should change from kindergarten to middle school.
        </p>
      </section>

      <section className="section" id="checkbox-and-points">
        <div className="section-heading narrow">
          <h2>One checkbox and a point value per step</h2>
        </div>
        <p>
          The whole mechanics is one rule: every row carries exactly one checkbox and one score. One checkbox,
          because a row needs a single definition of done — “the page is finished,” not “worked on it” — so the tick
          is a fact and not a negotiation. One score, because the weight tells your child which rows matter without
          a word from you: 1 point for the routine rows, 2–3 for the ones your child avoids, hardest first paying
          the most.
        </p>
        <p>
          In the generator, ticking a box updates the running total underneath the preview, so the score climbs
          while the evening happens — visible proof that finished work pays tonight. On paper, the boxes print
          empty and the sheet leaves the total blank on purpose: at the fixed evening moment, your child adds the
          ticked rows by hand and reads the number out loud. Either way, the child does the counting — that
          ownership is the point.
        </p>
        <p>
          What the points buy is a reward-chart question, not a checklist question. Keep them on separate pages: the
          checklist earns the points, and the{' '}
          <Link href="/tools/reward-chart-generator">reward chart generator</Link> sets what they trade for — a
          small payout reachable the same evening and a bigger one worth a good week — so this page stays one clean
          checklist.
        </p>
      </section>

      <section className="section section-alt" id="print-and-reprint">
        <div className="section-heading narrow">
          <h2>Print setup and the daily reprint</h2>
        </div>
        <p>
          Click Print / Save as PDF and the browser’s print dialog opens on a layout that strips everything except
          the checklist itself — no controls, no instructions, no page furniture. What comes out is one page: the
          title (your child’s name fits underneath), a date line to fill in, the steps in the order they happen —
          each with its empty checkbox and its point value — and a total line to add by hand tonight. Choosing “Save
          as PDF” in the same dialog gives you a file copy for a shared folder or a second printer.
        </p>
        <p>
          Then do the part most families skip: reprint it tomorrow. The sheet is a plan for tonight, not a semester
          contract — an ADHD homework planner you reprint daily beats a chart you laminate once, because empty
          boxes every evening are what make a bad day recoverable. Three evenings where nothing gets ticked? Shrink
          the rows, drop the scores back to 1, print a fresh sheet the same evening — the reset is an edit, not a
          defeat. One distinction: if the boxes stay empty because your{' '}
          <Link href="/guides/child-refuses-to-do-homework">child refuses to do homework</Link> — rather than
          forgets — the fix is sharing control, not lengthening the list; that guide unpacks the power struggle
          behind a stalled checklist. Post the print at the desk rather than the fridge: distance is distraction’s
          best friend, and the checklist that has to be found is the one that gets skipped.
        </p>
        <p>
          Need a different layout for another part of the day? The{' '}
          <Link href="/tools/routine-checklist-generator">routine checklist generator</Link> prints the same style
          of one-page sheet for morning, bedtime, and picture routines — this page holds the ADHD variant.
        </p>
      </section>

      <ToolFaq faqs={FAQS} />

      <section className="section" id="build-tonights">
        <div className="section-heading narrow">
          <h2>Build tonight’s ADHD homework checklist</h2>
        </div>
        <p>
          The generator at the top of this page is the whole tool, and it is free: load the whole-evening preset or
          just the phase that keeps stalling, set each step’s score, tick the boxes on screen while the evening
          runs — the running total updates with every tick — or print the one-page sheet with empty boxes and tick
          with a pen at the table. Reprint it fresh tomorrow; nothing is stored, nothing is sent, no account
          anywhere.
        </p>
        <p>
          <a className="btn btn-primary" href="#generator">Open the ADHD homework checklist generator</a>
        </p>
      </section>
    </ToolPage>
  );
}
