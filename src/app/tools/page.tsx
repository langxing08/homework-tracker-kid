import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '@/components/site-header';
import { Footer } from './tool-template';

export const metadata: Metadata = {
  title: 'Free Homework Tools for Parents — Reward Chart Maker & Contract Generator',
  description:
    'Free parenting tools from Homework Tracker: build a printable homework reward chart in two minutes, or generate a homework contract both you and your child sign. No account required.',
  alternates: { canonical: '/tools' },
};

const TOOLS = [
  {
    href: '/tools/reward-chart-generator',
    h: 'Homework Reward Chart Generator',
    p: 'Pick behaviors, days, stars or points, and rewards — live preview, print-ready. Three age presets for ages 3–12 plus a Weekly Goal Chart preset for semester goals.',
  },
  {
    href: '/tools/homework-contract-generator',
    h: 'Homework Contract Generator',
    p: 'Kid clauses, parent clauses, rewards, consequences, signatures — including a New Semester Reset Pack. Prints on one page.',
  },
  {
    href: '/tools/routine-checklist-generator',
    h: 'Routine & Homework Checklist Generator',
    p: 'Morning, after-school, bedtime, reading log, subject blocks, working-parent evenings, two-kids, picture, and age-based routines (age 5, ages 9–10) — editable times, steps, and pictures, pick your days, print-ready. Ten built-in templates, including a visual schedule for non-readers.',
  },
];

export default function ToolsIndex() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <SiteHeader />
      <main id="main" className="tool-main no-print">
        <header className="tool-hero">
          <div className="container">
            <nav className="tool-breadcrumb" aria-label="Breadcrumb">
              <Link href="/">Home</Link> <span aria-hidden="true">/</span> <span aria-current="page">Free tools</span>
            </nav>
            <h1>Free homework tools for parents</h1>
            <p className="muted" style={{ margin: '0.5rem 0 0', fontSize: '0.875rem', lineHeight: 1.4, maxWidth: '46rem' }}>
              Every tool below runs right on this page — the input area is at the top and usable on a phone or a
              desktop, and your generated chart, checklist, or contract appears directly under the tool.
            </p>
            <p className="tool-intro">
              Small, focused tools that solve one homework problem each — built by the team behind Homework Tracker, free to
              use without an account.
            </p>
          </div>
        </header>
        <div className="container">
          <div className="tools-grid">
            {TOOLS.map((t) => (
              <Link key={t.href} href={t.href} className="tool-card">
                <h2>{t.h}</h2>
                <p className="muted">{t.p}</p>
                <span className="tool-card-cta">Open the tool →</span>
              </Link>
            ))}
          </div>
          <p className="tool-intro">
            Want a head start? Build an <Link href="/tools/reward-chart-generator">online reward chart</Link> from a
            ready-made template — free, printable, and no account required. For one specific homework battle, the{' '}
            <Link href="/tools/adhd-homework-checklist">adhd homework checklist</Link> keeps an easily distracted kid
            moving with same-day points, and the{' '}
            <Link href="/tools/homework-chart-generator">homework chart generator</Link> turns any task list into a
            printable weekly grid that scores itself.
          </p>
          <section className="section" id="which-tool">
            <div className="section-heading">
              <h2>Which tool for which homework battle</h2>
              <p>
                Homework that never seems to finish goes to the{' '}
                <Link href="/tools/homework-chart-generator">homework chart generator</Link>, a chaotic afternoon
                goes to the{' '}
                <Link href="/tools/routine-checklist-generator">routine &amp; homework checklist generator</Link>,
                the same argument every evening goes to the{' '}
                <Link href="/tools/homework-contract-generator">homework contract generator</Link>, a child who
                stalls or forgets goes to the{' '}
                <Link href="/tools/adhd-homework-checklist">ADHD homework checklist</Link>, and points that need a
                payoff go to the{' '}
                <Link href="/tools/reward-chart-generator">homework reward chart generator</Link>. When screens are
                the currency, the <Link href="/tools/screen-time-reward-chart">screen time reward chart</Link> loads
                the Screen Time Tokens preset: price tonight&rsquo;s homework behaviors in points, settle the
                balance on screen, hand over tokens written in minutes, and print the cut-out token sheet. To keep
                the daily record, the <Link href="/tools/online-homework-tracker">online homework tracker</Link>{' '}
                ticks each finished task into a week board right in the browser.
              </p>
            </div>
          </section>
          <section className="section section-alt" id="tool-reward-chart">
            <div className="section-heading narrow">
              <h2>Homework reward chart generator</h2>
            </div>
            <p>
              The <Link href="/tools/reward-chart-generator">reward chart generator</Link> loads one of fifteen
              chart templates — star or point grids, first–then boards, coupon sheets, a punch card, a completion
              certificate — and lets you edit behaviors, points, days, and rewards in a live preview that prints on
              one page. Using the chart for the school day rather than one behavior at home? The{' '}
              <Link href="/guides/school-reward-chart">school reward chart guide</Link> covers classroom reward
              charts by grade band — what a whole-class chart tracks and how classroom rewards pair with homework
              rewards.
            </p>
          </section>
          <section className="section" id="tool-contract">
            <div className="section-heading narrow">
              <h2>Homework contract generator</h2>
            </div>
            <p>
              The <Link href="/tools/homework-contract-generator">homework contract generator</Link> walks a
              four-step wizard — your child&rsquo;s clauses, your clauses, the time limit with rewards and
              consequences, then names and signatures — from a preset pack or a blank start, and prints the
              finished contract on one page. Not sure what belongs in a contract yet? The{' '}
              <Link href="/guides/homework-contract">what is a homework contract</Link> guide covers the concept
              and the drafting conversation to have with your child before anything gets printed and signed.
            </p>
          </section>
          <section className="section section-alt" id="tool-routine-checklist">
            <div className="section-heading narrow">
              <h2>Routine &amp; homework checklist generator</h2>
            </div>
            <p>
              The <Link href="/tools/routine-checklist-generator">routine checklist generator</Link> loads one of
              ten routine templates — morning, after-school, bedtime, reading log, subject blocks, working-parent
              evenings, two kids, a picture routine for non-readers, and the age 5 and ages 9–10 templates — with
              every time, step, picture, and day editable before you print.
            </p>
          </section>
          <section className="section" id="tool-homework-chart">
            <div className="section-heading narrow">
              <h2>Homework chart generator: the self-scoring weekly grid</h2>
            </div>
            <p>
              The <Link href="/tools/homework-chart-generator">homework chart generator</Link> builds a weekly
              grid from a homework scenario preset — task rows with point values, the days you pick, a same-day and
              a weekend reward — and tapping a finished task makes the grid add the day totals and the week total
              itself, on screen and on the printed page.
            </p>
          </section>
          <section className="section section-alt" id="tool-adhd-checklist">
            <div className="section-heading narrow">
              <h2>ADHD homework checklist</h2>
            </div>
            <p>
              The <Link href="/tools/adhd-homework-checklist">ADHD homework checklist</Link> loads an evening
              phase — the whole evening, in the door, the homework block, or wrap-up — as three to six steps, each
              with one checkbox and a point value; tick them on screen for a running total, or print a fresh sheet
              with empty boxes.
            </p>
          </section>
          <section className="section" id="tool-online-tracker">
            <div className="section-heading narrow">
              <h2>Online homework tracker</h2>
            </div>
            <p>
              The <Link href="/tools/online-homework-tracker">online homework tracker</Link> loads one of three
              ready-made week boards — ages 6–8, ages 9–12, weekend catch-up — and each evening check ticks the
              tasks your child actually finished, with the whole week staying in your browser.
            </p>
          </section>
          <section className="section section-alt" id="hardest-moment">
            <div className="section-heading narrow">
              <h2>{"Start with your child's hardest moment"}</h2>
            </div>
            <p>
              If you are not sure where to begin, name the single moment tonight that always goes wrong — getting
              started, the hardest subject, the backpack that never gets packed — and open the tool above that
              targets that moment. One tool, one battle; the rest of the system can wait until this one evening
              runs itself.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
