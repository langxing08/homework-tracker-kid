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
        </div>
      </main>
      <Footer />
    </>
  );
}
