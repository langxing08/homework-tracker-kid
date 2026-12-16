import type { Metadata } from 'next';
import Link from 'next/link';
import AdhdChecklistGeneratorLazy from './generator-lazy';
import { ToolFaq, ToolPage, toolJsonLd, toolMetadata } from '../tool-template';

const PATH = '/tools/adhd-homework-checklist';
const TITLE = 'Free Printable ADHD Homework Checklist — Same-Day Check-Off & Points';

// growthRecord: strat-2026-12-16-262cf972 — the page gets its own generator
// (a stepwise variant of the routine checklist generator: arrive home /
// homework / wrap-up phases, one checkbox and a score per step, running
// total, print output) and five ordered content sections. Carries: adhd
// homework checklist, printable adhd homework checklist, adhd homework
// planner, adhd after school checklist. Supersedes the earlier reuse of the
// routine generator (strat-2026-12-14-3aa541a2). No pricing copy on this page.

export const metadata: Metadata = {
  ...toolMetadata({
    path: PATH,
    title: TITLE,
    description:
      'A free printable ADHD homework checklist for easily distracted kids: three phases — arrive home, homework, wrap-up — one checkbox and a point score per step, and a total your child counts the same evening. Works as an ADHD homework planner and an ADHD after school checklist; edit, tick on screen, or print a fresh sheet every day. No signup.',
    ogImage: '/og/routine-checklist-generator.png',
  }),
  other: { growthRecord: 'strat-2026-12-16-262cf972' },
};

const FAQS: [string, string][] = [
  [
    'Is this printable ADHD homework checklist really free?',
    'Yes — no account, no email wall, no watermark. The generator runs in your browser: edit the rows, tick on screen, or print the checklist and save it as PDF. Nothing you type is stored or sent anywhere.',
  ],
  [
    'How many rows should an ADHD homework checklist have?',
    'Six to nine rows across the three phases — arrive home, homework, wrap-up — is the ceiling. Working memory gives out before homework does: a list of fifteen rows loses a distracted child by row three. When the evening feels crowded, cut rows; do not add them.',
  ],
  [
    'What should each step be worth?',
    'One point for the routine rows, two or three for the ones your child avoids — hardest subject first pays most. The point value prints at the end of every row, and at a fixed evening moment your child totals the ticked rows and reads the number out loud. The printed sheet carries a fill-in line for the total, so the score lands tonight, on paper.',
  ],
  [
    'Which checklist preset should we start with?',
    'The generator loads the After-School Checklist by default — arrive home, homework block, wrap-up — which is the full evening where distraction does the most damage. If your arrival routine already runs itself, load the Homework-Only preset: five rows that cover the work block alone. For overwhelmed days and younger kids, the Small-Day Checklist keeps it to five low-pressure rows.',
  ],
  [
    'Do we have to print a new sheet every day?',
    'Ticking on screen works for tonight — the total updates live. For most families paper wins: the sheet taped where homework happens holds the starting line with no app to open. Reprinting takes ten seconds and the boxes print blank, so each evening starts fresh. A checklist that stays up unchanged for a month is wallpaper; the daily reprint is the feature.',
  ],
  [
    'Is the checklist enough on its own?',
    'For many families, yes — three phases, one tick and one score per row, and a same-evening total is the whole daily loop. If evenings still stall after a week, add two layers rather than more rows: the ADHD homework guide covers the environment and the routine around the checklist, and the reward chart generator gives the points somewhere to land. Do not lengthen the list.',
  ],
];

// A real evening, filled in — the worked example in section 1, rendered with
// the same sheet markup the generator prints (hidden from print output; the
// live generator owns the printable sheet).
const EXAMPLE: { phase: string; rows: [boolean, string, number][] }[] = [
  {
    phase: 'Arrive home',
    rows: [
      [true, 'Backpack on its hook — nothing comes out yet', 1],
      [true, 'Snack and water at the table', 1],
      [false, 'Move break: 15 minutes, screens stay off', 2],
    ],
  },
  {
    phase: 'Homework',
    rows: [
      [true, 'Math sheet first — one 15-minute timer', 3],
      [true, 'Reading log — 20 minutes and the title written', 2],
      [false, 'Spelling words, then finish the list', 2],
    ],
  },
  {
    phase: 'Wrap-up',
    rows: [
      [true, 'Finished pages into the backpack', 1],
      [false, 'Backpack by the door', 1],
      [false, 'Count tonight’s points out loud', 2],
    ],
  },
];

export default function Page() {
  return (
    <ToolPage
      h1="ADHD Homework Checklist Generator"
      intro="Build a printable ADHD homework checklist that fits an easily distracted brain: three phases — arrive home, homework, wrap-up — with one checkbox and a point score on every step, and a total your child counts the same evening. Edit any row, tick tonight’s rows on screen, then print a fresh blank sheet for tomorrow. Free, no account, no email wall."
      jsonLd={toolJsonLd({
        path: PATH,
        name: 'ADHD Homework Checklist Generator',
        description:
          'Free printable ADHD homework checklist: preset arrive-home, homework, and wrap-up steps, one checkbox and a point score per step, and a same-evening total — edit, tick on screen, or print, no signup.',
        faqs: FAQS,
        howToName: 'How to make an ADHD homework checklist',
        steps: [
          ['Load a preset', 'Start from the after-school ADHD checklist — arrive-home, homework, and wrap-up steps, each with its own checkbox and point score.'],
          ['Edit the rows', 'Swap in tonight’s real assignments, one finishable row each, hardest subject first — six to nine rows across the three phases.'],
          ['Print it or tick it on screen', 'Print the blank sheet and post it where homework happens, or tick the rows on screen while the evening runs — the total updates live.'],
          ['Total the points the same evening', 'At a fixed moment your child counts the ticked rows and reads the total out loud — the score lands tonight, not at the end of the week.'],
        ],
      })}
      generator={<AdhdChecklistGeneratorLazy />}
    >
      {/* 1 — 示例：一份填好的 ADHD 作业清单 */}
      <section className="section" id="filled-example">
        <div className="section-heading narrow">
          <h2>Example: a filled-in ADHD homework checklist</h2>
        </div>
        <p>
          Here is a real evening, filled in. Mia is eight; homework used to start at 5:15 after forty minutes of
          stalling. Now the sheet is on the fridge before she walks in the door, the three phases are already printed,
          and the only decisions left are which box to tick and when to count.
        </p>
        <div className="print-sheet" style={{ maxWidth: 640 }}>
          <div className="sheet-head">
            <h2>Tuesday — Mia, age 8</h2>
            <p className="sheet-for">five rows ticked by 6:40 p.m. — spelling still ahead</p>
          </div>
          {EXAMPLE.map((group) => (
            <div className="sheet-rewards" key={group.phase}>
              <h3>{group.phase}</h3>
              <ul className="ft-list">
                {group.rows.map(([done, label, points]) => (
                  <li key={label}>
                    <span
                      className="ft-check"
                      aria-hidden="true"
                      style={
                        done
                          ? {
                              display: 'grid',
                              placeItems: 'center',
                              color: 'var(--completed)',
                              fontWeight: 800,
                              background: '#edf6f0',
                              borderColor: 'var(--completed)',
                            }
                          : undefined
                      }
                    >
                      {done ? '✓' : null}
                    </span>
                    <span>
                      {label}{' '}
                      <span className="row-points">+{points} pt</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="sheet-foot">
            <p className="sheet-week-total">Ticked: 8 of 15 points</p>
            <p>
              Scoring moment 7:00 p.m. — Mia reads the total out loud; the blank rows wait for tomorrow’s fresh sheet.
            </p>
          </div>
        </div>
        <p className="tool-body-more">
          Nothing on the sheet is clever. The rows are short enough to finish, the box sits next to the row so the tick
          costs nothing, and the points stay in the open where Mia totals them herself at seven o’clock. Build the same
          sheet for your evening in the generator above, then print it blank for tomorrow.
        </p>
      </section>

      {/* 2 — 分步拆解：进门、写作业、收尾 */}
      <section className="section section-alt" id="three-phases">
        <div className="section-heading narrow">
          <h2>Three phases: arrive home, homework, wrap-up</h2>
        </div>
        <p>
          A long flat list asks a distracted brain to hold ten things at once. The checklist in the generator splits
          the evening into the three phases an ADHD after school checklist needs, in the order they actually happen,
          so the next row is always the obvious one.
        </p>
        <div className="problem-grid">
          <div>
            <h3>1 · Arrive home</h3>
            <p>
              The landing: backpack on its hook, snack at the table, fifteen minutes of moving bodies before any book
              opens. A child who walks in the door straight into homework spends the first twenty minutes still
              settling — the arrive-home rows spend five minutes to buy the twenty back.
            </p>
          </div>
          <div>
            <h3>2 · Homework</h3>
            <p>
              The work block, hardest subject first, one assignment per row, each started on a 15-minute timer. Rows
              are written so they can finish tonight — “finish the math page,” never “do math” — and every finished
              row ends with a tick and a stand-up stretch.
            </p>
          </div>
          <div>
            <h3>3 · Wrap-up</h3>
            <p>
              The close: finished pages into the backpack, the backpack staged by the door, and the evening’s points
              counted out loud. Tomorrow starts staged instead of searched for — the quietest row on the sheet and the
              one that does the most for the next evening.
            </p>
          </div>
        </div>
      </section>

      {/* 3 — 每步一个小勾选与分值 */}
      <section className="section" id="checkbox-and-score">
        <div className="section-heading narrow">
          <h2>One checkbox and one score per step</h2>
        </div>
        <p>
          Two marks live on every row, and both belong to your child. The checkbox is the unit of progress: it is
          ticked the moment the row is done, while the finished page is still on the table — same-day, not Saturday.
          The score is the weight: 1 point for the routine rows, 2–3 for the ones your child avoids, so the hardest
          subject pays the most and the numbers say which rows matter without a word from you.
        </p>
        <p>
          The total stays manual on purpose. At a fixed evening moment — sixty seconds, same time every night — your
          child adds the ticked rows and reads the number out loud; counting their own points is the part of the loop
          an easily distracted child should own. Keep six to nine rows across the three phases: a longer checklist is
          more structure for you to enforce, not for your child to follow. For the research behind the scaffolding —
          why external structure beats reminders for ADHD brains — read the{' '}
          <Link href="/guides/adhd-homework-guide">ADHD homework guide</Link>. And if the points need somewhere to
          land at the end of the week, the <Link href="/tools/reward-chart-generator">reward chart generator</Link>{' '}
          prices the rewards — this page stays a clean checklist.
        </p>
      </section>

      {/* 4 — 打印设置与每日重印 */}
      <section className="section section-alt" id="print-setup">
        <div className="section-heading narrow">
          <h2>Print setup and the daily reprint</h2>
        </div>
        <p>
          The print button hands the job to your browser’s dialog: choose your printer for paper or “Save as PDF” for
          a file. The layout strips everything except the checklist itself — no headers, no buttons, no site — so one
          sheet comes out with the three phases, the empty checkboxes, and the date and total lines waiting to be
          filled in. Tape it where the work happens: desk, fridge, the inside of the front door. A checklist your
          child has to go find is a checklist that gets skipped.
        </p>
        <p>
          Reprint it every day. A printable ADHD homework checklist only keeps working while it is fresh — dated,
          blank, one page per evening — and by Friday the stack of finished sheets reads like an ADHD homework
          planner: each page is one evening’s plan, ticks, and score, kept in a folder your child can flip through.
          Printing a fresh sheet takes ten seconds; a laminated chart nobody ticks twice is not a system. If you also
          want the whole evening as a week-long grid, morning to bedtime, the{' '}
          <Link href="/tools/routine-checklist-generator">routine checklist generator</Link> prints that version
          behind this checklist.
        </p>
      </section>

      {/* 5 — 常见问题 */}
      <ToolFaq faqs={FAQS} />

      {/* end-of-page hand-off into the generator */}
      <section className="section" id="build-tonight">
        <div className="section-heading narrow">
          <h2>Build tonight’s ADHD homework checklist</h2>
        </div>
        <p>
          The generator at the top of this page loads the after-school preset — arrive home, homework, wrap-up — with
          a checkbox and a score already on every row. Swap in tonight’s real assignments, tick on screen while the
          evening runs, and print the blank sheet for tomorrow. Ten seconds a day; no account, nothing stored.
        </p>
        <p style={{ marginTop: 18 }}>
          <a className="btn btn-primary" href="#generator">
            Open the ADHD homework checklist generator
          </a>
        </p>
      </section>
    </ToolPage>
  );
}
