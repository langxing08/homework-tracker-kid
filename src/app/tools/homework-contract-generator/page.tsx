import type { Metadata } from 'next';
import Link from 'next/link';
import { CONTRACT_PRESETS } from '@/lib/tools';
import ContractGeneratorLazy from './generator-lazy';
import { ToolFaq, ToolPage, toolJsonLd, toolMetadata } from '../tool-template';

const PATH = '/tools/homework-contract-generator';
const TITLE = 'Homework Contract Generator — Free Homework Contract, Printable';

export const metadata: Metadata = toolMetadata({
  path: PATH,
  title: TITLE,
  description:
    'Free homework contract generator: fill in tasks, rewards, consequences, and signature lines, preview it live, and print a free homework contract your child signs tonight. No account needed.',
  ogImage: '/og/homework-contract-generator.png',
});

const FAQS: [string, string][] = [
  [
    'Is this homework contract generator really free?',
    'Yes. The generator is a free homework contract builder: no account, no email, and the printout is one page. Everything you type stays in your browser — nothing is stored or sent anywhere. The built-in packs are free starting points too.',
  ],
  [
    'What goes inside the contract this generator prints?',
    'The sheet this homework contract generator prints has five parts: the tasks your child agrees to, the promises you agree to, the rewards for holding up the deal, the consequences when a session is skipped, and the signature lines with an optional start date and review date. Everything fits on one printed page.',
  ],
  [
    'How do I fill the tasks, rewards, and consequences columns?',
    'Tasks: 3–5 observable commitments — "homework starts by 4:30", not "be responsible" — plus 2–4 of your own promises so both sides sign real obligations. Rewards: privileges and time your child can reach within days, priced so the first payoff lands early. Consequences: calm and automatic — unfinished work finishes before screens — and never taking away points already earned.',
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
      intro="This homework contract generator turns your choices into a free homework contract: your child&rsquo;s tasks, your promises, rewards, consequences, and signature lines — previewed live and printed on one page."
      jsonLd={toolJsonLd({
        path: PATH,
        name: 'Homework Contract Generator',
        description: 'Free homework contract generator: fill in tasks, rewards, consequences and signature lines, print a free homework contract in one page. No account required.',
        faqs: FAQS,
        howToName: 'How to build a contract with this homework contract generator',
        steps: [
          ['Pick a starting pack', 'Load the pack closest to your week — the New Semester Reset Pack or the Daily Homework Deal — or start blank. Uncheck clauses that don&rsquo;t fit; edit anything.'],
          ['Fill the two task columns', 'The left side is your child&rsquo;s tasks (start time, assignments written down); the right side is yours (remind once, then stop; count the evening check at the same time). A contract only the kid signs is a rule sheet.'],
          ['Price the rewards and consequences', 'Rewards land within days and stay deliverable every time. Consequences stay calm and automatic: unfinished work finishes before screens — never taking away what was already earned.'],
          ['Print, sign, and set the review', 'Read the finished sheet aloud on a calm morning, both sign at the bottom, and write a review date two weeks out on the calendar. Printing is free, as many copies as you need.'],
        ],
      })}
      generator={<ContractGeneratorLazy />}
    >
      <section className="section" id="contents">
        <div className="section-heading">
          <h2>What goes in this homework contract</h2>
          <p>Five parts, one printed page: your child&rsquo;s tasks, your promises, rewards, consequences, and signatures.</p>
        </div>
        <div className="problem-grid">
          {CONTRACT_PRESETS.map((p) => (
            <div key={p.id}>
              <h3>{p.name}</h3>
              <p>{p.blurb}</p>
            </div>
          ))}
          <div>
            <h3>Start blank</h3>
            <p>Want every clause in your own words? The blank option gives you empty lists for both sides, rewards, and consequences — same live preview, same print layout.</p>
          </div>
        </div>
      </section>

      <section className="section section-alt" id="columns">
        <div className="section-heading narrow">
          <h2>Filling the tasks, rewards, and consequences columns</h2>
          <p>Each column of the generator asks for a different kind of sentence. Here&rsquo;s what belongs in each.</p>
        </div>
        <div className="steps">
          {[
            ['01', 'Tasks your child checks off', '3–5 observable commitments: "homework starts by 4:30 at the kitchen table", "assignments written down before starting". Anything you couldn&rsquo;t score the same way twice doesn&rsquo;t belong in a column.'],
            ['02', 'Promises you check off too', '2–4 of your own: remind once, then stop; sit nearby if asked; deliver every reward on time. A contract with only kid tasks teaches them contracts are things other people impose.'],
            ['03', 'Rewards that pay early', 'Privileges and time, not money: picking the weekend movie, thirty extra minutes on Friday, a friend over. The first payoff should land within days or the currency stops meaning anything.'],
            ['04', 'Consequences that stay boring', 'Stated in advance, connected to the situation, delivered without a lecture: a skipped session means screens stay off until the work happens. Never take away points already earned.'],
          ].map(([num, title, text]) => (
            <div className="step" key={num}>
              <div className="step-num">{num}</div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section" id="signing">
        <div className="section-heading narrow">
          <h2>Signature lines: sign it together, not at each other</h2>
          <p>The signature block is the part that makes the sheet a contract instead of a chore list — so don&rsquo;t rush it.</p>
        </div>
        <p>
          Print the sheet, sit down on a calm morning, and read it aloud together. Let your child strike or rewrite one clause they think is unfair before anyone signs — a deal they helped draft is a deal they defend. Then both of you sign at the bottom: the student line and the parent line carry equal weight, because the parent promises on the sheet are what make the kid promises holdable.
        </p>
        <p className="tool-body-more">
          If signing itself turns into a standoff, that&rsquo;s the autonomy pattern — the{' '}
          <Link href="/guides/child-refuses-to-do-homework">homework refusal playbook</Link> shows how to hand over enough
          control that signing feels like their idea. For the rewards side of the sheet, the{' '}
          <Link href="/guides/homework-reward-system">homework reward system guide</Link> covers pricing, and the{' '}
          <Link href="/guides/token-economy-for-kids">token economy guide</Link> explains what runs behind the points.
        </p>
      </section>

      <section className="section section-alt" id="posting">
        <div className="section-heading narrow">
          <h2>Where to post it, and how often to reread it</h2>
          <p>A contract in a folder is a contract nobody checks. Put it where the argument usually happens.</p>
        </div>
        <p>
          The fridge or the wall by the homework table — wherever the 4:30 standoff actually plays out, so the sheet answers the argument before you have to. Run it as written for the first two weeks, even on your worst day, because the terms only carry authority if they are identical on Wednesday and on the hard Thursday.
        </p>
        <p>
          Then reread it on the review date printed at the bottom — two weeks out is the default. Ask three questions: what worked, what didn&rsquo;t, what changes. A clause that hasn&rsquo;t come up at two reviews in a row is either already a habit (retire it with credit) or dead (cut it without ceremony). Never renegotiate mid-argument — the review is the only place terms change.
        </p>
      </section>

      <ToolFaq faqs={FAQS} />
    </ToolPage>
  );
}
