import type { Metadata } from 'next';
import Link from 'next/link';
import { CONTRACT_PRESETS } from '@/lib/tools';
import ContractGeneratorLazy from './generator-lazy';
import { ToolFaq, ToolPage, toolJsonLd, toolMetadata } from '../tool-template';

const PATH = '/tools/homework-contract-generator';
const TITLE = 'Homework Contract Generator for Kids — Free & Printable';

export const metadata: Metadata = toolMetadata({
  path: PATH,
  title: TITLE,
  description:
    'Free homework contract generator for kids: child clauses, parent clauses, rewards, consequences, and signatures — preview live and print a contract both sides keep. No signup.',
  ogImage: '/og/homework-contract-generator.png',
});

const FAQS: [string, string][] = [
  [
    'What is a homework contract?',
    'A short written agreement between you and your child about homework: what your child commits to, what you commit to, what earns rewards, and what happens when the deal is missed. Because both sides sign it — and parents sign real promises, not just rules — it changes homework from a nightly argument into a deal both people chose.',
  ],
  [
    'Is this homework contract template free?',
    'Yes. The generator is free, needs no account, and prints on one page. Nothing you type leaves your browser. The New Semester Reset Pack and the Daily Homework Deal are built in as starting points.',
  ],
  [
    'What should a homework contract for kids include?',
    'Four things: 3–5 specific kid commitments ("start homework by 4:30"), 2–4 parent commitments ("remind once, then stop"), calm consequences (work finishes before screens — never taking away earned points), and signatures. Keep it to one page; a contract nobody rereads is decoration.',
  ],
  [
    'What age is a homework contract right for?',
    'Roughly 6–12. Younger children need it short, visual, and read aloud at signing. From about 8, involve your child in drafting the clauses — a deal they negotiated is a deal they honor. Past 12, shift toward a shared planner plus this contract as a quarterly reset.',
  ],
  [
    'Do homework contracts actually work?',
    'They work when three things are true: both sides sign real obligations, the consequences are calm and automatic, and the contract is reviewed after two weeks instead of forgotten. School districts and parenting resources commonly recommend writing a homework contract as the standard step when homework becomes a battle — it works because it removes the nightly renegotiation.',
  ],
  [
    'How do I restart homework habits for a new semester?',
    'Use the New Semester Reset Pack: it preloads a full restart deal — planner use, a fixed start time, screen time after the list, parent-side reminders and evening scoring — built for the week a new semester begins. Print it, sign it together on a calm weekend morning, and set a review date two weeks out.',
  ],
];

export default function Page() {
  return (
    <ToolPage
      h1="Homework Contract Generator"
      intro="Write a homework contract both sides keep: your child's commitments, your commitments, rewards, consequences, and signatures — built step by step, previewed live, printed on one page."
      jsonLd={toolJsonLd({
        path: PATH,
        name: 'Homework Contract Generator',
        description: 'Free homework contract generator for kids: kid clauses, parent clauses, rewards, consequences and signatures — printable in one page, no account required.',
        faqs: FAQS,
        howToName: 'How to write a homework contract',
        steps: [
          ['Start from a pack', 'Load the pack closest to your situation — the New Semester Reset Pack or the Daily Homework Deal — then uncheck clauses that do not fit and add your own.'],
          ['Write both sides\u2019 clauses', 'Your child commits to the work behaviors (start time, writing assignments down); you commit to the parent side (remind once then stop, count points every evening at the same time). A contract only the kid signs is a rule sheet.'],
          ['Set rewards and consequences', 'Attach the family\u2019s existing reward system to keeping the contract, and keep consequences calm and automatic — unfinished work finishes before screens. Never take away points already earned.'],
          ['Sign it and set a review date', 'Read it aloud together on a calm weekend morning, both sign, and put a two-week review on the calendar. Contracts that get reviewed get kept.'],
        ],
      })}
      generator={<ContractGeneratorLazy />}
    >
      <section className="section" id="packs">
        <div className="section-heading">
          <h2>Start from a real contract, not a blank page</h2>
          <p>Each pack preloads clauses families actually use — uncheck what doesn&rsquo;t fit and add your own in any step.</p>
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
            <p>Prefer to write every clause yourself? The blank option gives you empty lists for both sides, rewards, and consequences — same live preview and print layout.</p>
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="section-heading narrow">
          <h2>What makes a homework contract work</h2>
        </div>
        <div className="steps">
          {[
            ['01', 'Sign it when everyone is calm', 'A contract written mid-meltdown is a ceasefire, not a deal. Draft it on a weekend morning, read it aloud together, and let your child strike one clause they think is unfair.'],
            ['02', 'Parents carry real obligations', 'If only the kid signs commitments, the paper is a rule sheet. "Remind once, then stop" and "count points every evening at the same time" are the promises that make kids hold up their side.'],
            ['03', 'Consequences stay calm and boring', 'The best consequence is automatic: unfinished work finishes before screens. Never take away points already earned — that teaches the ledger itself is unfair.'],
            ['04', 'Set a review date', 'Two weeks in, sit down and ask what should change. Contracts that get reviewed get kept; contracts that get laminated get ignored.'],
          ].map(([num, title, text]) => (
            <div className="step" key={num}>
              <div className="step-num">{num}</div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
        <p className="tool-body-more">
          A contract is the standard first step when homework turns into a battle — our{' '}
          <Link href="/guides/child-refuses-to-do-homework">guide to homework refusal</Link> covers the full playbook, the{' '}
          <Link href="/guides/new-semester-homework-reset">new semester reset guide</Link> frames the restart this pack was
          built for, and the <Link href="/guides/token-economy-for-kids">token economy guide</Link> explains the points
          side. And when week three comes and enforcing the clauses by hand gets old,{' '}
          <Link href="/signup">Homework Tracker</Link> turns the same deal into tasks, points, and redemptions that run
          themselves.
        </p>
      </section>

      <ToolFaq faqs={FAQS} />
    </ToolPage>
  );
}
