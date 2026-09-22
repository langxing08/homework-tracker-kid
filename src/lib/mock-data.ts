import type { Task } from './tasks';

/**
 * Demo data: a family that has used the tracker for ~3 weeks, so the ledger
 * (tasks, stars, streak/weekly bonuses, one redemption) is visible on first
 * open. Dates are generated relative to the REAL current week so the demo
 * never goes stale: past two weeks are fully completed (rewards earned),
 * the current week is in progress.
 */

function iso(offsetDays: number, base: string) {
  const d = new Date(`${base}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

/** Real current week's Monday. */
export function currentWeekMonday(now = new Date()) {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const dow = (d.getUTCDay() + 6) % 7; // Mon=0
  d.setUTCDate(d.getUTCDate() - dow);
  return d.toISOString().slice(0, 10);
}

const base = currentWeekMonday();

/** task factory with implicit status */
function t(offsetDays: number, id: string, subject: string, title: string, points: number, status: Task['status'] = 'completed', extra: Partial<Task> = {}): Task {
  return { id: `demo-${id}`, type: 'homework', subject, title, taskDate: iso(offsetDays, base), status, points, ...extra };
}

export const initialTasks: Task[] = [
  // ---- two full weeks ago (Mon -14 .. Sun -8): fully completed ----
  t(-14, 'w2-mon-a', 'Math', 'Fractions worksheet', 2),
  t(-14, 'w2-mon-b', 'Reading', 'Read Chapter 2', 2),
  t(-13, 'w2-tue-a', 'Science', 'Plant Cell diagram', 3),
  t(-12, 'w2-wed-a', 'Math', 'Multiplication practice', 2),
  t(-12, 'w2-wed-b', 'English', 'Vocabulary review', 2),
  t(-11, 'w2-thu-a', 'History', 'History timeline', 2),
  t(-10, 'w2-fri-a', 'Reading', 'Independent reading', 2),
  t(-9, 'w2-sat-a', 'Music', 'Piano practice', 1, 'completed', { type: 'class', taskTime: '16:30', endTime: '17:30', scheduled: true }),
  t(-8, 'w2-sun-a', 'Art', 'Sketchbook page', 2),
  // ---- last week (Mon -7 .. Sun -1): fully completed ----
  t(-7, 'w1-mon-a', 'Math', 'Fractions worksheet', 2),
  t(-7, 'w1-mon-b', 'Reading', 'Read Chapter 3', 2),
  t(-6, 'w1-tue-a', 'Science', 'Lab notes write-up', 2),
  t(-5, 'w1-wed-a', 'Math', 'Word problems set 2', 2),
  t(-5, 'w1-wed-b', 'English', 'Vocabulary quiz prep', 2),
  t(-4, 'w1-thu-a', 'History', 'Cover lessons 2.1-2.4', 2),
  t(-4, 'w1-thu-b', 'Music', 'Piano lesson', 1, 'completed', { type: 'class', taskTime: '16:30', endTime: '17:30', scheduled: true }),
  t(-3, 'w1-fri-a', 'Reading', 'Independent reading', 2),
  t(-3, 'w1-fri-b', 'Math', 'Multiplication practice', 2),
  t(-2, 'w1-sat-a', 'PE', 'Swim practice', 1, 'completed', { type: 'class', taskTime: '18:00', endTime: '19:00', scheduled: true }),
  t(-1, 'w1-sun-a', 'Art', 'Sketchbook page', 2),
  // ---- current week: in progress ----
  t(0, 'cur-mon-a', 'Math', 'Fractions worksheet', 2, 'completed', { description: 'Pages 12-14, show your work for word problems.' }),
  t(0, 'cur-mon-b', 'Reading', 'Read Chapter 4', 2, 'pending'),
  t(1, 'cur-tue-a', 'Science', 'Plant Cell diagram', 3, 'pending', { description: 'Label the organelles and color-code the mitochondria.', taskTime: '17:00' }),
  t(1, 'cur-tue-b', 'Music', 'Piano lesson', 1, 'pending', { type: 'class', taskTime: '16:30', endTime: '17:30', scheduled: true, description: 'Warm up with scales, then practice the new piece hands separately.' }),
  t(1, 'cur-tue-c', 'English', 'Vocabulary review', 2, 'pending', { description: 'Unit 3 list: say each word aloud twice before writing it.' }),
  t(2, 'cur-wed-a', 'History', 'History timeline', 2, 'pending', { description: 'Cover lessons 2.1-2.4; timeline needs at least 8 events.' }),
  t(2, 'cur-wed-b', 'Math', 'Multiplication practice', 2, 'pending'),
  t(2, 'cur-wed-c', 'Science', 'Lab notes write-up', 2, 'pending'),
  t(3, 'cur-thu-a', 'Art', 'Sketchbook page', 2, 'pending'),
  t(3, 'cur-thu-b', 'PE', 'Swim practice', 1, 'pending', { type: 'class', taskTime: '18:00', endTime: '19:00', scheduled: true }),
  t(3, 'cur-thu-c', 'Math', 'Word problems set 3', 2, 'pending'),
  t(4, 'cur-fri-a', 'Reading', 'Independent reading', 2, 'pending', { description: 'Any book you like - 20 minutes is enough.' }),
];

/** Demo stars: parent gave a star on several past days (drives +2 ledger entries
 *  and ❀ marks in the weekly strip). */
export function demoStars(): Record<string, string> {
  const days = [-13, -11, -9, -6, -4, -2, -1, 0];
  const out: Record<string, string> = {};
  for (const d of days) out[iso(d, base)] = `${iso(d, base)}T19:30:00.000Z`;
  return out;
}

/** Demo redemption from last week (shows the -N spend side). */
export function demoRedemption(id: string, date: string, points: number, note: string) {
  return { id, date, kind: 'redeem' as const, points, note };
}

export function demoRedemptions() {
  return [demoRedemption('demo-redeem-1', iso(-8, base), -15, 'Movie night')];
}

export const weekStart = iso(0, base);
export const today = iso(0, base); // real Monday of current week; child page anchors "today" here
export const weekEnd = iso(6, base);


// ---- second child (My Child 2): joined a few days ago, lighter usage ----
function t2(offsetDays: number, id: string, subject: string, title: string, points: number, status: Task['status'] = 'completed', extra: Partial<Task> = {}): Task {
  return { id: `demo2-${id}`, type: 'homework', subject, title, taskDate: iso(offsetDays, base), status, points, ...extra };
}

export function child2Tasks(): Task[] {
  // Offset of the REAL today within the current week (Mon=0), so the demo
  // always has today's tasks on today regardless of which day you open it.
  const todayOff = (new Date().getUTCDay() + 6) % 7;
  const tasks = [
    t2(-4, 'mon-a', 'Math', 'Addition worksheet', 1),
    t2(-4, 'mon-b', 'Reading', 'Read 10 minutes', 1),
    t2(-3, 'tue-a', 'English', 'Sight words', 2),
    t2(-2, 'wed-a', 'Math', 'Counting coins', 1),
    t2(-2, 'wed-b', 'Art', 'Color the rainbow', 1),
    t2(-1, 'thu-a', 'Reading', 'Read 10 minutes', 1),
    // today: both tasks completed (star button demo-able)
    t2(todayOff, 'today-a', 'Math', 'Shapes hunt', 1),
    t2(todayOff, 'today-b', 'Reading', 'Read 10 minutes', 1),
  ];
  if (todayOff < 5) tasks.push(t2(5, 'sat-a', 'PE', 'Bike ride', 1, 'pending', { type: 'class', taskTime: '10:00', scheduled: true }));
  return tasks;
}

/** Stars for child 2: parent starred a few of the past days. */
export function demoStars2(): Record<string, string> {
  const days = [-4, -2];
  const out: Record<string, string> = {};
  for (const d of days) out[iso(d, base)] = `${iso(d, base)}T20:00:00.000Z`;
  return out;
}
