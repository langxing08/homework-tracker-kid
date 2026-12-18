import type { Metadata } from 'next';
import Link from 'next/link';
import { DAY_SHORT, TRACKER_PRESETS, dayIndex } from '@/lib/tools';
import { ToolFaq, ToolPage, toolJsonLd, toolMetadata } from '../tool-template';

const PATH = '/tools/online-homework-tracker';
/** Content change date for this page — a fixed constant, never derived from build time. */
const LAST_MODIFIED = '2026-12-13';
const TITLE = 'Online Homework Tracker – Free for Parents, No Sign-Up';

export const metadata: Metadata = toolMetadata({
  path: PATH,
  title: TITLE,
  description:
    'A free online homework tracker for parents: record which homework tasks your child finished, day by day, right in the browser. Three ready-made trackers for ages 6–8, 9–12, and weekend catch-up — no account needed.',
  ogImage: '/og/online-homework-tracker.png',
});

const FAQS: [string, string][] = [
  [
    'Is this online homework tracker really free?',
    'Yes — the tracker runs entirely in your browser: no account, no email, no watermark, and nothing you tick is sent to a server. Pick a tracker preset, edit the tasks, and start recording tonight’s check in about two minutes.',
  ],
  [
    'How do I track my child’s homework online?',
    'Pick one of the three trackers below and keep three to five tasks your child controls tonight. At the same anchor every evening — say, right after dinner — tick each task your child actually finished. Each tick lands in that day’s column, and by Friday the week is one screen you can read together.',
  ],
  [
    'What ages is the online homework tracker for?',
    'The presets cover the two school-age bands parents ask about most: the Early Grades Tracker (ages 6–8, four checkbox tasks an evening can actually satisfy) and the Planner Years Tracker (ages 9–12, the inputs a self-managing evening needs — portal checked, hardest subject first, nothing missing at the bedtime check). A third board, the Weekend Catch-Up Tracker, works for any age digging out of missing work.',
  ],
  [
    'Does the tracker keep our records private?',
    'Yes — the week you record stays in the browser on the device you used. Nothing you type or tick is sent to a server, and there is no account holding your data. The Sunday review is just reopening the page and reading the week together.',
  ],
  [
    'How many tasks should a tracked day have?',
    'Three to five. Every task should be a fact your child controlled tonight — “finished the whole homework list”, not “had a good attitude”. A tracker with twelve rows is a chore to score and a blur to read.',
  ],
  [
    'What if we miss an evening?',
    'Leave that day’s column blank and pick the ritual back up the next night — do not reconstruct a missed evening from memory, because backfilled ticks stop being data. A blank column is itself the record: the evening the routine slipped.',
  ],
  [
    'How is an online tracker different from a printable reward chart?',
    'The tracker records; the reward chart pays. A tracker counts which tasks were finished each day; a reward chart turns the count into points your child spends on rewards you set. Both come from the same tool family: the reward chart generator prints the chart version whenever you want the fridge week, and the homework reward chart guide walks the full design.',
  ],
  [
    'Can two parents share the tracking?',
    'Yes — agree on one device of record for the week, the way you would agree on one wall for the paper chart. If the family splits evenings across houses, the printable route from the reward chart generator travels without needing a device.',
  ],
];

const HOW_TO_STEPS: [string, string][] = [
  [
    'Load a tracker preset',
    'Pick the tracker closest to your child — Early Grades (6–8), Planner Years (9–12), or the Weekend Catch-Up board — and edit any task so the rows match tonight’s real list.',
  ],
  [
    'Tick the evening check',
    'At the same anchor every evening, tick each task your child actually finished. Each tick lands in that day’s column, task by task.',
  ],
  [
    'Watch the week build',
    'Day by day the week fills one screen. The whole board stays in the browser on the device your family scores on — nothing is sent to a server.',
  ],
  [
    'Close the week together',
    'At the Sunday look-together, read the week off the board — which task earned the most ticks, which column went blank — then start the next week fresh.',
  ],
];

/** Generator slot: the registered tracker presets shipped on-page — not a button to another tool. */
function TrackerPresetBoard() {
  return (
    <section className="section" id="tracker-presets" aria-label="Homework tracker presets">
      <div className="container">
        <div className="section-heading">
          <h2>Three trackers, one week board</h2>
          <p>
            Each tracker loads as a week board — one row per task, one column per tracked day, points on every task —
            and the week you record lives in your browser. Start from the preset closest to your child and edit
            anything; the presets are a starting point, not a rule.
          </p>
        </div>
        <div className="problem-grid">
          {TRACKER_PRESETS.map((p) => (
            <div key={p.id}>
              <h3>
                {p.name} <span className="preset-ages">({p.ages})</span>
              </h3>
              <p>{p.blurb}</p>
              <ul className="preset-behaviors">
                {p.tasks.map((t) => (
                  <li key={t.label}>
                    {t.label} <strong>· {t.points} pts</strong>
                  </li>
                ))}
                <li>Tracked days: {p.days.map((d) => DAY_SHORT[dayIndex(d)]).join(' · ')}</li>
                <li>
                  + {p.library.length} more tasks in the quick-add library
                </li>
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** One-line handoff for parents arriving from the tracking guide: the daily check-in happens here, answers below the tool. */
function GuideHandoffTip() {
  return (
    <div className="container">
      <p
        className="muted"
        style={{ margin: '0.5rem 0 0', fontSize: '0.875rem', lineHeight: 1.4, maxWidth: '46rem' }}
      >
        If you came from the <Link href="/guides/track-child-homework">tracking guide</Link>, the daily check-in
        happens right here — the tracker is just below, and the answers sit underneath the tool.
      </p>
    </div>
  );
}

export default function Page() {
  return (
    <ToolPage
      h1="Online Homework Tracker for Parents"
      intro="This free online homework tracker lets a parent record which homework tasks a child actually finished, day by day, right in the browser: pick one of three ready-made trackers, tick the evening check, and the week builds on one screen — no account, no email, nothing to install."
      jsonLd={toolJsonLd({
        path: PATH,
        name: 'Online Homework Tracker for Parents',
        description:
          'Free online homework tracker for parents: three ready-made trackers that record which tasks a child finished each day, week board in the browser, nothing sent to a server.',
        faqs: FAQS,
        howToName: 'How to track homework online',
        steps: HOW_TO_STEPS,
      })}
      generator={
        <>
          <GuideHandoffTip />
          <TrackerPresetBoard />
        </>
      }
    >
      <section className="section" id="how-to-track">
        <div className="section-heading narrow">
          <h2>How to track homework day by day</h2>
        </div>
        <p>
          The tracker records one thing: which tasks on tonight’s list were actually finished. Keep three to five
          tasks your child controls tonight — “wrote every assignment down”, “finished the whole list”, “read my 20
          minutes” — and at the same anchor every evening, tick what got done. Each tick lands in that day’s column,
          and by Friday the week is a single screen you can read together instead of a memory argument about who did
          what on Wednesday.
        </p>
        <p>
          Record facts, not feelings. “Zero missing at the bedtime check” is a tick; “had a good attitude” is not. If
          an evening falls apart, leave the column blank — the blank column is the data — and start the next evening
          fresh.
        </p>
      </section>

      <section className="section section-alt" id="week-in-your-browser">
        <div className="section-heading narrow">
          <h2>The week lives in your browser</h2>
        </div>
        <p>
          Nothing you tick is sent anywhere: the tasks, the points, and the evening checks stay in the browser on the
          device your family scores on. That is what makes the ritual sustainable — the tablet that lives on the
          homework desk or the phone propped by the homework spot becomes the one device of record, reopened at the
          same minute every night for a sixty-second check. The Sunday review is just opening the week and reading it
          off the screen together: which task earned the most ticks, which column went blank, whether the first reward
          is landing fast enough to keep the system alive.
        </p>
      </section>

      <section className="section" id="online-vs-paper">
        <div className="section-heading narrow">
          <h2>Online tracker or paper chart?</h2>
        </div>
        <p>
          An online tracker wins whenever paper is the bottleneck: no printer or ink to hunt down, nothing to lose
          under a stack of homework, and the totals are always current. Paper still wins in two cases — little kids,
          where pressing a sticker onto the fridge is part of the reward, and weeks that travel, where the chart goes
          along without needing a device. Both routes come from the same family of tools: the{' '}
          <Link href="/tools/reward-chart-generator">reward chart generator</Link> prints the chart version any
          morning it is needed, and the <Link href="/guides/homework-reward-chart">homework reward chart guide</Link>{' '}
          walks the full design — pricing rewards fairly, keeping the first one close, and phasing the chart out once
          habits stick.
        </p>
      </section>

      <section className="section section-alt" id="from-records-to-rewards">
        <div className="section-heading narrow">
          <h2>From records to rewards</h2>
        </div>
        <p>
          Recording is half the loop; the other half is paying the record. A tracker counts which tasks were finished;
          a reward chart turns the count into points your child spends on rewards you set — one small daily reward
          reachable within a day or two, and one weekly reward worth saving for, priced above the daily one. Run both
          on the same task list and the evening check doubles as the scoring moment.
        </p>
        <p>
          New to the whole system? The <Link href="/">Homework Tracker home page</Link> lays out the loop end to end —
          trackers, charts, routines, and the guides that go with them.
        </p>
      </section>

      <p className="tool-body-more muted">Last updated: {LAST_MODIFIED}.</p>
      <ToolFaq faqs={FAQS} />
    </ToolPage>
  );
}
