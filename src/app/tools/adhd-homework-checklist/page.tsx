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

      <section className="section section-alt" id="filled-example">
        <div className="section-heading narrow">
          <h2>A filled example: tonight’s checklist for a 9-year-old</h2>
        </div>
        <p>
          Here is what a good ADHD homework checklist looks like when it is filled in for a real nine-year-old — six
          rows, each one finishable tonight, hardest first:
        </p>
        <ul>
          <li><strong>Backpack down and snack started — 1 point</strong> (the entry ramp, cheap on purpose)</li>
          <li><strong>Finish the math page — 3 points</strong> (the avoided subject, priced highest)</li>
          <li><strong>Read the next chapter — 2 points</strong></li>
          <li><strong>Write the two spelling sentences — 2 points</strong></li>
          <li><strong>Pack the homework folder back in the bag — 1 point</strong></li>
          <li><strong>Tidy the desk — 1 point</strong></li>
        </ul>
        <p>
          Notice the shape: three to six rows, no row longer than one sitting of work, and every row carries a point
          value your child can total the same evening. You can rebuild this exact list in the generator above in about
          a minute — it loads the after-school routine by default, every row is editable, and each row takes its own
          point value before you print. Rename a row, drop one, or swap the points to match your child’s tonight, then
          use <Link href="/tools/routine-checklist-generator">the routine checklist generator</Link> any evening you
          want a fresh copy without retyping.
        </p>
      </section>

      <section className="section" id="rows-by-age">
        <div className="section-heading narrow">
          <h2>Rows by age: K–2, grades 3–5, middle school</h2>
        </div>
        <p>
          <strong>K–2 (ages 5–7).</strong> Three to four rows, each a single physical action: “homework page done,”
          “book read with a grown-up,” “backpack packed.” At this age the tick is the reward — keep points to 1 per
          row and let the check-off itself carry the evening. Rows are things an adult can verify by looking at the
          room, not by quizzing the child.
        </p>
        <p>
          <strong>Grades 3–5 (ages 8–10).</strong> This is the checklist’s home turf — four to six rows, one per
          assignment or subject block, hardest subject first and priced 2–3 points while routine rows earn 1. The
          nine-year-old example above lives here. Your child is old enough to do the totaling themselves, which is
          exactly the ownership you want.
        </p>
        <p>
          <strong>Middle school.</strong> Flip the authorship: your child writes the rows, sets the points, and runs
          the evening count; you only print the sheet and hold the scoring moment. Five or six rows, one per class,
          still hardest first. A checklist a middle-schooler designed for themselves survives weeks that a
          parent-imposed one does not.
        </p>
        <p>
          Whatever the age, the mechanics stay the same: the generator above holds 3–6 editable rows with per-row
          points and day picking, so an age-appropriate list is an edit-and-print job, not a redesign. For how the
          work itself should change across these years, the <Link href="/guides/homework-by-age">homework by age
          guide</Link> walks the whole range.
        </p>
      </section>

      <section className="section section-alt" id="preset-chain">
        <div className="section-heading narrow">
          <h2>How the after-school preset chains into the evening</h2>
        </div>
        <p>
          The generator above opens pre-loaded with the after-school routine, and that default is doing quiet work:
          it puts homework inside a chain rather than floating it in the evening. Decompress first (snack, movement,
          no screens), then the homework rows while the chain is already moving, then the closing rows — folder
          packed, bag by the door — that make tomorrow morning cheap. A child who has already ticked two easy rows
          arrives at the hard homework row with momentum instead of a cold start.
        </p>
        <p>
          The chain is editable like everything else. If the full routine is too much, delete the non-homework steps
          and you are left with a pure homework checklist; if evenings keep stalling at the start, keep the
          decompress row and let it carry its 1 point. The after-school preset, the subject-block preset, and every
          other template in the <Link href="/tools/routine-checklist-generator">routine checklist generator</Link>{' '}
          load with one click, keep their 3–6 editable rows and per-row points, and print the same one-page sheet —
          so tightening the chain is an edit, not a rebuild.
        </p>
      </section>

      <section className="section" id="reset-rule">
        <div className="section-heading narrow">
          <h2>When rows don’t get ticked: the reset rule</h2>
        </div>
        <p>
          Every checklist hits the week where nothing gets ticked. The instinct is to add rows, raise points, or
          nag — all three make the sheet heavier for the child who is already not using it. Run the reset rule
          instead: three unticked evenings in a row, shrink the list. Cut to the two or three rows that did happen
          even on the bad days, drop the points back to 1 each, and let the child re-tick a clean sheet for a week
          before anything is added back.
        </p>
        <p>
          The reset is cheap precisely because the checklist is generated, not precious. Open the generator above,
          delete the rows that are not happening, adjust the per-row points down, and print a fresh one-page sheet
          the same evening — the <Link href="/tools/routine-checklist-generator">routine checklist generator</Link>{' '}
          regenerates it in under a minute, and nothing was invested in the old sheet that makes shrinking feel like
          a loss. If the reset keeps failing for weeks, the problem is usually the environment or the routine around
          the list, not the list: the <Link href="/guides/adhd-homework-guide">ADHD homework guide</Link> covers
          what to change first. And when the sticking point is the standoff itself — the work is doable but the
          evening turns into a fight — the{' '}
          <Link href="/guides/child-refuses-to-do-homework">child refuses to do homework</Link> guide walks the
          refusal side of that loop.
        </p>
      </section>

      <section className="section section-alt" id="one-page-print">
        <div className="section-heading narrow">
          <h2>What it looks like printed on one page</h2>
        </div>
        <p>
          The printed sheet is deliberately spare: a title at the top (your child’s name fits underneath), the
          three-to-six rows down the page in the order they happen — each with its clock time if you kept one, its
          picture icon if you set one, and its point value — and one empty box per row per chosen day. Nothing else
          prints: no browser chrome, no instructions, no ads, no footer. The print layout strips the editing controls
          automatically, so what comes out of the printer is the checklist and only the checklist.
        </p>
        <p>
          Post it where the work happens — taped to the desk beats the fridge for homework rows — and tick with a pen
          in the moment. If you need a file instead of paper, the same print dialog offers “Save as PDF,” so the
          one-page sheet can live in a shared folder or be reprinted any evening. That is the whole loop the
          generator above hands over: edit the rows, pick the days, click Print / Save as PDF.
        </p>
      </section>

      <section className="section" id="checklist-or-app">
        <div className="section-heading narrow">
          <h2>Checklist or app for ADHD homework</h2>
        </div>
        <p>
          Start with paper. A printed checklist has no unlock screen, no notification competing for the same attention
          you are trying to direct, and no place to hide — the next row is physically in front of a child who drifts,
          and the tick happens with a hand, which is itself a small completion event. For most families in the first
          month, the free generator above plus a pen outperforms any software, because the intervention is the
          same-day check-off, not the medium.
        </p>
        <p>
          The honest failure mode of paper is that by week two or three the printing, the posting, and the evening
          sixty-second review all run on you. When the sheet is working but you are tired of being its engine, that is
          the moment an app earns its place: the same rows, the same points, but the reminders send themselves and
          the ticks come back to you without standing over the chart. Until then, print freely — the{' '}
          <Link href="/tools/routine-checklist-generator">routine checklist generator</Link> will make as many
          one-page sheets as the reset rule asks for, at no cost and with no account.
        </p>
      </section>

      <ToolFaq faqs={FAQS} />
    </ToolPage>
  );
}
