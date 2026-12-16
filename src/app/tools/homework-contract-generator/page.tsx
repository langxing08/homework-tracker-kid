import type { Metadata } from 'next';
import Link from 'next/link';
import { CONTRACT_PRESETS } from '@/lib/tools';
import ContractGeneratorLazy from './generator-lazy';
import { ToolFaq, ToolPage, toolJsonLd, toolMetadata } from '../tool-template';

const PATH = '/tools/homework-contract-generator';
const TITLE = 'Homework Contract Template Generator — Free Printable Contract';

export const metadata: Metadata = toolMetadata({
  path: PATH,
  title: TITLE,
  description:
    'Free homework contract template generator: fill in the blanks of a real homework contract template — tasks, the time limit, rewards, consequences, and signature lines — preview it live, and print a free homework contract your child signs tonight. No account needed.',
  ogImage: '/og/homework-contract-generator.png',
});

const FAQS: [string, string][] = [
  [
    'Is this homework contract template generator really free?',
    'Yes. The generator is a free homework contract builder: no account, no email, and the printout is one page. Everything you type stays in your browser — nothing is stored or sent anywhere. The built-in template packs are free starting points too.',
  ],
  [
    'What goes inside the contract this template prints?',
    'The sheet this homework contract template generator prints has six parts: the tasks your child agrees to, the time limit that anchors the afternoon, the promises you agree to, the rewards for holding up the deal, the consequences when a session is skipped, and the signature lines with an optional start date and review date. Everything fits on one printed page.',
  ],
  [
    'How do I fill in the template blanks?',
    'Tasks: 3–5 observable commitments — "homework starts by 4:30", not "be responsible" — plus 2–4 of your own promises so both sides sign real obligations. Time limit: one anchor number, the start time, with the standing rule that screens stay off until the list is done. Rewards: privileges and time your child can reach within days, set so the first payoff lands early. Consequences: calm and automatic — unfinished work finishes before screens — and never taking away what was already earned.',
  ],
  [
    'Is this the same as a homework behavior contract?',
    'Yes — a homework behavior contract is the same document, just named for what it actually targets: the behaviors around homework (starting on time, writing assignments down, finishing before screens) rather than grades. This template builds that: every task blank is a behavior anyone can check the same way twice.',
  ],
  [
    'Where should we put the signed contract, and how often do we look at it?',
    'Post it where homework actually happens — the fridge or the wall by the table, not a folder — so both of you can see it during the afternoon standoff. Then reread it on a fixed day, two weeks after signing first. At the review ask three things: what worked, what didn’t, what changes. Contracts that get reviewed get kept.',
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
      intro="This homework contract generator fills a real homework contract template with your family’s own deal: your child’s tasks, the time limit, your promises, rewards, consequences, and signature lines — previewed live and printed on one page."
      jsonLd={toolJsonLd({
        path: PATH,
        name: 'Homework Contract Generator',
        description:
          'Free homework contract template generator: fill in the blanks of a real homework contract template — tasks, time limit, rewards, consequences, signature lines — and print a free homework contract in one page. No account required.',
        faqs: FAQS,
        howToName: 'How to fill in this homework contract template',
        steps: [
          [
            'Pick a starting template',
            'Load the pack closest to your week — the New Semester Reset Pack or the Daily Homework Deal — or start blank. Uncheck clauses that don’t fit; edit anything.',
          ],
          [
            'Fill the task and time-limit blanks',
            'The student’s blanks take 3–5 observable commitments ("homework starts by 4:30", not "be responsible") plus one start-time anchor. Step two adds your own promises — a contract only the kid signs is a rule sheet.',
          ],
          [
            'Set the rewards and consequences',
            'Rewards land within days and stay deliverable every time. Consequences stay calm and automatic: unfinished work finishes before screens — never taking away what was already earned.',
          ],
          [
            'Print, sign, and set the review',
            'Read the finished sheet aloud on a calm morning, both sign at the bottom, and write a review date two weeks out on the calendar. Printing is free, as many copies as you need.',
          ],
        ],
      })}
      generator={<ContractGeneratorLazy />}
    >
      <section className="section" id="template">
        <div className="section-heading">
          <h2>A real homework contract template example (fill in the blanks)</h2>
          <p>The document itself, not advice about the document: every blank is a field, and the filled template prints on one page.</p>
        </div>
        <p>
          Most search results for a homework contract template hand you a list of tips. This page hands you the paper.
          The fillable version sits at the top of this page, inside the generator: blank fields for the student&rsquo;s
          name and yours, 3–5 task lines, the time limit that anchors the afternoon (&ldquo;homework starts by
          ____&rdquo;), the reward for keeping the deal, the consequence when a session gets skipped, and the two
          signature lines. Type into any blank and the printable preview updates in the same breath — no download, no
          email, nothing stored.
        </p>
        <p>The skeleton, so you know what you are filling before you scroll up:</p>
        <div style={{ border: '1px dashed #94a3b8', borderRadius: 8, padding: '14px 18px', margin: '0 0 14px', fontSize: 15 }}>
          <p style={{ textAlign: 'center', fontWeight: 700, letterSpacing: 1, margin: '0 0 10px' }}>HOMEWORK CONTRACT (TEMPLATE)</p>
          <p style={{ margin: '0 0 8px' }}>Between ____________________ (the student) and ____________________ (the parent).</p>
          <p style={{ margin: '0 0 2px' }}>
            <strong>Tasks</strong> — the student agrees to:
          </p>
          <p style={{ margin: '0 0 8px' }}>1. ____________________&nbsp;&nbsp;2. ____________________&nbsp;&nbsp;3. ____________________</p>
          <p style={{ margin: '0 0 8px' }}>
            <strong>Time limit</strong> — homework starts by ________ on school days, and screens stay off until the day&rsquo;s list is done.
          </p>
          <p style={{ margin: '0 0 8px' }}>
            <strong>Reward</strong> for keeping the deal: ____________________
          </p>
          <p style={{ margin: '0 0 8px' }}>
            <strong>Consequence</strong> if a session is skipped: ____________________
          </p>
          <p style={{ margin: 0 }}>Signed: ____________________ (student) · ____________________ (parent) · First review: __________</p>
        </div>
        <p>
          Ready to fill it for real? The <a href="#template-example">fillable template</a> is one scroll up, and the
          last section below maps every blank to the generator step that owns it.
        </p>
      </section>

      <section className="section section-alt" id="clauses">
        <div className="section-heading narrow">
          <h2>The clauses, one by one: tasks, time limits, rewards, and consequences</h2>
          <p>What belongs in each blank of the template — and what to leave out of it.</p>
        </div>
        <div className="problem-grid">
          <div>
            <h3>Task blanks — the student&rsquo;s side</h3>
            <p>
              3–5 observable commitments: &ldquo;homework starts by 4:30 at the kitchen table&rdquo;, &ldquo;assignments
              written down before starting&rdquo;. Anything you couldn&rsquo;t score the same way twice doesn&rsquo;t
              belong in a blank — the template is a scoring sheet, not a values statement.
            </p>
          </div>
          <div>
            <h3>The time-limit blank</h3>
            <p>
              One number does most of the work: the start time. &ldquo;Starts by 4:30 p.m.&rdquo; beats &ldquo;after
              school sometime&rdquo; because it can be checked from the doorway. The sheet prints it as its own line
              with the standing screen rule attached, so the anchor survives the busiest Tuesday.
            </p>
          </div>
          <div>
            <h3>Reward blanks</h3>
            <p>
              Privileges and time, not cash: picking the weekend movie, thirty extra minutes on Friday, a friend over.
              The first payoff should land within days, and everything on the sheet must be deliverable every single
              time — a reward the sheet promises and you forget costs more trust than no system at all.
            </p>
          </div>
          <div>
            <h3>Consequence blanks</h3>
            <p>
              Stated in advance (the template guarantees that), connected to the situation, delivered without a
              lecture: a skipped session means screens stay off until the work happens. Never take away what was
              already earned, and never invent a consequence mid-argument that isn&rsquo;t printed on the sheet.
            </p>
          </div>
        </div>
        <p>
          The printed sheet carries both sides: generator step two adds 2–4 of your own promises — remind once, then
          stop; sit nearby if asked; deliver every reward on time — and they print as a column equal to the
          student&rsquo;s. A contract where only the kid has obligations is a rule sheet, and kids treat it accordingly.
        </p>
      </section>

      <section className="section" id="signing-review">
        <div className="section-heading narrow">
          <h2>How to sign it, where to post it, and how often to review it</h2>
          <p>Three logistics calls that decide whether the printed template survives past week three.</p>
        </div>
        <p>
          <strong>Sign it on a calm morning, not at 4:30.</strong> Print the sheet from the generator, read it aloud
          together, and let your child strike or rewrite one clause they think is unfair before anyone signs — a deal
          they helped draft is a deal they defend. Then both of you sign at the bottom: the student line and the
          parent line carry equal weight, because your printed promises are what make theirs holdable.
        </p>
        <p>
          <strong>Post it where the standoff happens.</strong> The fridge or the wall by the homework table — not a
          folder — so the sheet answers the argument before you have to. Run it as written for the first two weeks,
          even on your worst day: the terms only carry authority if they are identical on Wednesday and on the hard
          Thursday.
        </p>
        <p>
          <strong>Review it on the date you printed.</strong> The template&rsquo;s optional review field defaults to
          two weeks out. At the review ask three questions — what worked, what didn&rsquo;t, what changes — and change
          the terms there and only there. A clause that hasn&rsquo;t come up at two reviews in a row is either already
          a habit (retire it with credit) or dead (cut it without ceremony).
        </p>
        <p className="tool-body-more">
          If signing itself turns into a standoff, that&rsquo;s the autonomy pattern — the{' '}
          <Link href="/guides/child-refuses-to-do-homework">homework refusal playbook</Link> shows how to hand over enough
          control that signing feels like their idea. For the rewards side of the sheet, the{' '}
          <Link href="/guides/homework-reward-system">homework reward system guide</Link> covers how to size rewards,
          and the <Link href="/guides/token-economy-for-kids">token economy guide</Link> explains what runs behind the
          points.
        </p>
      </section>

      <section className="section section-alt" id="generator-entry">
        <div className="section-heading narrow">
          <h2>Change the template, then use it — the generator entry</h2>
          <p>The example above is a starting point. Every clause is editable, and the preview shows the printed sheet as you type.</p>
        </div>
        <p>
          Start from a pack that already reads like a real evening at your house, uncheck what doesn&rsquo;t fit, and
          rewrite the rest in your own words — the wizard walks the blanks in order, and the sheet beside it is exactly
          what prints.
        </p>
        <div className="problem-grid">
          {CONTRACT_PRESETS.map((p) => (
            <div key={p.id}>
              <h3>{p.name}</h3>
              <p>{p.blurb}</p>
            </div>
          ))}
          <div>
            <h3>Start blank</h3>
            <p>Want every blank in your own words? The blank option gives you empty task lines, rewards, and consequences — same live preview, same print layout.</p>
          </div>
        </div>
        <p style={{ margin: '18px 0 0' }}>
          <a className="btn btn-primary" href="#generator">Open the homework contract template generator</a>
          <span className="muted" style={{ marginLeft: 12, fontSize: 13 }}>Free · no account · prints on one page</span>
        </p>
      </section>

      <ToolFaq faqs={FAQS} />
    </ToolPage>
  );
}
