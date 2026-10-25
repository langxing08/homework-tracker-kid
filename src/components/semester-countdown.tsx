'use client';

import { useEffect, useState } from 'react';
import styles from './semester-countdown.module.css';

/**
 * Evergreen new-semester countdown for the new semester schedule template.
 *
 * Freshness mechanism: the target date is computed from the visitor's clock on
 * every load (never baked at build time), so the box is always correct —
 * countdown before January, "underway" during the first two weeks, then the
 * next year's restart. Renders the same neutral line on the server and the
 * first client paint (no hydration mismatch), then swaps in the live numbers.
 */

type Phase =
  | { kind: 'underway'; start: Date }
  | { kind: 'near'; start: Date; days: number }
  | { kind: 'far'; start: Date; days: number };

/** First Monday on/after Jan 3 — the first full week of January, when most US schools resume. */
function semesterStart(year: number): Date {
  const jan3 = new Date(year, 0, 3);
  const dow = jan3.getDay(); // 0 Sun … 6 Sat
  const shift = dow === 1 ? 0 : dow === 0 ? 1 : 8 - dow + 1;
  return new Date(year, 0, 3 + shift);
}

function phase(now: Date): Phase {
  const thisYear = semesterStart(now.getFullYear());
  if (now < thisYear) {
    const days = Math.ceil((thisYear.getTime() - now.getTime()) / 86_400_000);
    return days <= 60
      ? { kind: 'near', start: thisYear, days }
      : { kind: 'far', start: thisYear, days };
  }
  if (now.getTime() - thisYear.getTime() < 14 * 86_400_000) {
    return { kind: 'underway', start: thisYear };
  }
  const next = semesterStart(now.getFullYear() + 1);
  const days = Math.ceil((next.getTime() - now.getTime()) / 86_400_000);
  return days <= 60
    ? { kind: 'near', start: next, days }
    : { kind: 'far', start: next, days };
}

const fmt = (d: Date) =>
  new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(d);

export default function SemesterCountdown() {
  const [p, setP] = useState<Phase | null>(null);

  useEffect(() => {
    setP(phase(new Date()));
  }, []);

  if (!p) {
    return (
      <aside className={styles.box} aria-hidden="true">
        <p className={styles.label}>Semester restart clock</p>
        <p className={styles.line}>Second semester starts for most US schools in the first full week of January.</p>
      </aside>
    );
  }

  if (p.kind === 'underway') {
    return (
      <aside className={styles.box}>
        <p className={styles.label}>Semester restart clock</p>
        <p className={styles.line}>
          Second semester is underway — most US schools restarted the week of <strong>{fmt(p.start)}</strong>. The grids
          below work from day one; a mid-semester course correction works any Monday.
        </p>
      </aside>
    );
  }

  if (p.kind === 'near') {
    return (
      <aside className={styles.box}>
        <p className={styles.label}>Semester restart clock</p>
        <p className={styles.big}>
          <strong>{p.days}</strong> {p.days === 1 ? 'day' : 'days'} to the January restart
        </p>
        <p className={styles.line}>
          Most US schools start second semester the week of <strong>{fmt(p.start)}</strong>. Draw this grid the weekend
          before, and the first two weeks run on re-entry sessions, not full homework loads.
        </p>
      </aside>
    );
  }

  return (
    <aside className={styles.box}>
      <p className={styles.label}>Semester restart clock</p>
      <p className={styles.line}>
        The next full semester restart is <strong>{fmt(p.start)}</strong> — {p.days} days out. Reading this in the fall?
        That is exactly when to draft the grid, while the pain points of this semester are still fresh.
      </p>
    </aside>
  );
}
