import type { Metadata } from 'next';
import Link from 'next/link';
import ContractGeneratorLazy from './generator-lazy';
import { ToolFaq, ToolPage, toolJsonLd, toolMetadata } from '../tool-template';

const PATH = '/tools/homework-contract-generator';
const TITLE = 'Homework Contract Generator — Free Homework Contract Template, Printable';

export const metadata: Metadata = toolMetadata({
  path: PATH,
  title: TITLE,
  description:
    'A real homework contract template, free and printable: fill in the task, time-limit, reward, and consequence blanks in the generator, preview it live, and print a one-page homework contract your child signs tonight. No account needed.',
  ogImage: '/og/homework-contract-generator.png',
});

const FAQS: [string, string][] = [
  [
    'Is this homework contract template really free?',
    'Yes. The homework contract template and the generator that fills it are both free: no account, no email, and the printout is one page. Everything you type stays in your browser — nothing is stored or sent anywhere. The built-in packs are free starting points too.',
  ],
  [
    'What goes inside this homework contract template?',
    'The sheet this template prints has six parts: a time-limit line (when homework starts and when it&rsquo;s finished), the tasks your child agrees to, the promises you agree to, the rewards for holding up the deal, the consequences when a session is skipped, and the signature lines with an optional start date and review date. Everything fits on one printed page.',
  ],
  [
    'How do I fill the task, time-limit, reward, and consequence blanks?',
    'Tasks: 3–5 observable commitments — "homework starts by 4:30", not "be responsible" — plus 2–4 of your own promises so both sides sign real obligations. Time limit: one anchor start time and an end your child can actually hit most days. Rewards: privileges and time your child can reach within days, so the first payoff lands early. Consequences: calm and automatic — unfinished work finishes before screens — and never taking away points already earned.',
  ],
  [
    'Is this the same as a homework behavior contract?',
    'Yes — a homework behavior contract is the same document, just named for what it actually targets: the behaviors around homework (starting on time, writing assignments down, finishing before screens) rather than grades. This generator builds that: every task on the sheet is a behavior anyone can check the same way twice.',
  ],
  [
    'Where should we put the signed contract, and how often do we look at it?',
    'Post it where homework actually happens — the fridge or the wall by the table, not a folder — so both of you can see it during the afternoon standoff. Then reread it on a fixed day, two weeks after signing first. At the review ask three things: what worked, what didn&rsquo;t, what changes. Contracts that get reviewed get kept.',
  ],
  [
    'What if the contract stops working after a few weeks?',
    'Treat it as data for the review, not a verdict. Most clauses fail for one of three reasons: a reward is out of reach, a consequence was invented on the spot instead of cited from the sheet, or the parent-side promises quietly lapsed. Renegotiate the terms in daylight at the review — never change the deal mid-argument.',
  ],
];

export default function Page() {
  return (
    <ToolPage
      h1="Homework Contract Generator"
      intro="This homework contract generator fills in a real homework contract template: your child&rsquo;s tasks, the time limit, your promises, rewards, consequences, and signature lines — edit any blank, preview it live, and print the deal on one page."
      jsonLd={toolJsonLd({
        path: PATH,
        name: 'Homework Contract Generator',
        description: 'Free homework contract template generator: fill in the task, time-limit, reward and consequence blanks, preview it live, and print a one-page homework contract your child signs tonight. No account required.',
        faqs: FAQS,
        howToName: 'How to fill in this homework contract template',
        steps: [
          ['Start from the template example', 'The generator opens on a real homework contract template — tasks, time limit, rewards, consequences already filled with a working example. Edit any line, or start blank.'],
          ['Fill the task and time-limit blanks', 'Your child&rsquo;s tasks stay observable ("assignments written down before starting"); the time limit is one anchor start time and an end they can hit most days. Add 2–4 promises of your own so both sides sign real obligations.'],
          ['Set the rewards and consequences', 'Rewards are privileges and time that land within days and stay deliverable every time. Consequences stay calm and automatic: unfinished work finishes before screens — never taking away what was already earned.'],
          ['Print, sign, and set the review', 'Read the finished sheet aloud on a calm morning, both sign at the bottom, and write a review date two weeks out on the calendar. Printing is free, as many copies as you need.'],
        ],
      })}
      generator={<ContractGeneratorLazy />}
    >
      <section className="section no-print" id="template-example">
        <div className="section-heading narrow">
          <h2>A real homework contract template example (fill in the blanks)</h2>
          <p>This is the homework contract template the generator prints, shown blank exactly as it comes out — every blank below is a field in the generator.</p>
        </div>
        <div className="print-sheet contract-sheet">
          <h2 className="contract-title">Homework Contract</h2>
          <p className="contract-intro">
            This agreement is between ____________________ (the student) and ____________________ (the parent). We both signed it calmly, and we both keep it.
          </p>
          <p className="contract-meta">Time limit: homework starts by ______:______ and is finished by ____________________ on school days.</p>
          <h3>The student agrees to:</h3>
          <ol className="contract-list">
            <li>Write every assignment down before leaving class.</li>
            <li>Start homework at the time above — one reminder, no more.</li>
            <li>____________________</li>
            <li>____________________</li>
          </ol>
          <h3>The parent agrees to:</h3>
          <ol className="contract-list">
            <li>Remind once, then let the contract do the talking.</li>
            <li>Deliver every reward below on time, without renegotiating.</li>
            <li>____________________</li>
          </ol>
          <h3>When I keep my side of the deal (rewards)</h3>
          <ul className="contract-list">
            <li>____________________</li>
            <li>____________________</li>
          </ul>
          <h3>When I don&rsquo;t (consequences)</h3>
          <ul className="contract-list">
            <li>Unfinished work is finished before screens — said once, calmly, without a lecture.</li>
            <li>____________________</li>
          </ul>
          <p className="contract-meta">We will review this contract together on ______ / ______ / ______.</p>
          <div className="contract-signatures">
            <div>
              <span className="sig-line" aria-hidden="true" />
              <span>Student</span>
            </div>
            <div>
              <span className="sig-line" aria-hidden="true" />
              <span>Parent</span>
            </div>
            <div>
              <span className="sig-line" aria-hidden="true" />
              <span>Date</span>
            </div>
          </div>
        </div>
        <p className="tool-body-more">
          Fill the blanks once in the <a href="#generator">homework contract generator</a> below and the same sheet comes out printed — your times, your task lines, your rewards and consequences, ready to sign tonight. For the clause-by-clause reasoning behind every line, the{' '}
          <Link href="/guides/homework-contract-template">homework contract template</Link> guide walks through what belongs in each blank and what to leave out. New to contracts altogether? The{' '}
          <Link href="/guides/homework-contract">what is a homework contract</Link> guide covers the concept and how to draft the clauses with your child before anything gets printed.
        </p>
      </section>

      <section className="section section-alt" id="template-clauses">
        <div className="section-heading narrow">
          <h2>The template clause by clause: tasks, time limits, rewards, and consequences</h2>
          <p>What belongs in each blank of the homework contract template — and what to leave out of it.</p>
        </div>
        <div className="steps">
          {[
            ['01', 'Task lines', 'Three to five commitments anyone can score the same way twice: "assignments written down before starting", "homework in the backpack by 5:30". Anything you couldn&rsquo;t score the same way twice — "be responsible", "try harder" — doesn&rsquo;t belong in a blank.'],
            ['02', 'Time limit', 'One anchor start time ("homework starts by 4:30") and one end your child can actually hit most days ("finished before dinner", not "finished when it&rsquo;s finished"). The time limit is what turns a task list into a contract: it is the clause both of you can point at when the afternoon drifts.'],
            ['03', 'Reward lines', 'Privileges and time your child can reach within days: picking the weekend movie, thirty extra minutes on Friday, a friend over. The first payoff should land this week, or the currency stops meaning anything.'],
            ['04', 'Consequence lines', 'Stated in advance, connected to the slip, delivered without a lecture: a skipped session means screens stay off until the work happens. Never a punishment invented mid-argument, and never taking away what was already earned.'],
          ].map(([num, title, text]) => (
            <div className="step" key={num}>
              <div className="step-num">{num}</div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
        <p className="tool-body-more">
          Add two to four promises of your own as well — remind once, then stop; check the planner once at a fixed time; deliver every reward on schedule. A contract where only the child has obligations teaches them contracts are things other people impose.
        </p>
      </section>

      <section className="section" id="sign-and-review">
        <div className="section-heading narrow">
          <h2>How to sign it, where to post it, and how often to review it</h2>
          <p>The three moves after printing that decide whether the template becomes a habit or fridge art.</p>
        </div>
        <p>
          <strong>Sign it on a calm morning.</strong> Read the finished sheet aloud together, and let your child strike or rewrite one clause they think is unfair before anyone signs — a deal they helped draft is a deal they defend. Then both of you sign at the bottom: the student line and the parent line carry equal weight, because your written promises are what make theirs holdable.
        </p>
        <p>
          <strong>Post it where the standoff happens.</strong> The fridge or the wall by the homework table — wherever the 4:30 argument actually plays out, so the sheet answers it before you have to. A contract in a folder is a contract nobody checks.
        </p>
        <p>
          <strong>Review it on the date printed at the bottom.</strong> Run it as written for the first two weeks — the terms only carry authority if they are identical on Wednesday and on the hard Thursday — then sit down for ten minutes and ask three things: what worked, what didn&rsquo;t, what changes. Never renegotiate mid-argument; the review is the only place terms change.
        </p>
        <p className="tool-body-more">
          If signing itself turns into a standoff, that&rsquo;s the autonomy pattern — the{' '}
          <Link href="/guides/child-refuses-to-do-homework">homework refusal playbook</Link> shows how to hand over enough
          control that signing feels like their idea. For pricing the reward lines, the{' '}
          <Link href="/guides/homework-reward-system">homework reward system guide</Link> covers it, and the{' '}
          <Link href="/guides/token-economy-for-kids">token economy guide</Link> explains what runs behind the points.
        </p>
      </section>

      <section className="section section-alt" id="use-the-generator">
        <div className="section-heading narrow">
          <h2>Tweak the template to fit your family, then open the generator</h2>
          <p>The example above is a starting point, not a prescription — every clause in it is editable.</p>
        </div>
        <p>
          The generator opens preloaded with this homework contract template, plus two ready-made packs: the New Semester Reset Pack for a restart week and the Daily Homework Deal for a quick evening truce. Uncheck the clauses that don&rsquo;t fit, type your own task, time-limit, reward, and consequence lines into the blanks, and the live preview reprints itself as you go. Nothing is stored or sent anywhere — when it reads like your family, print it and sign it tonight.
        </p>
        <div className="cta-actions">
          <a className="btn btn-primary" href="#generator">Fill in the template in the generator</a>
        </div>
      </section>

      <ToolFaq faqs={FAQS} />
    </ToolPage>
  );
}
