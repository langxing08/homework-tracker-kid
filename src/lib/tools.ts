/**
 * Shared data for the free tool pages under /tools.
 *
 * Everything a generator needs lives here so that:
 *  - the server-rendered marketing page can describe the ready-made templates
 *    (SEO content) without loading the client component,
 *  - the client generator loads presets from the same single source,
 *  - vitest can assert preset integrity (labels, points, costs).
 */

// ---------------------------------------------------------------- reward chart

export type ChartMode = 'stars' | 'points';

export type ChartPreset = {
  id: string;
  name: string;
  ages: string;
  blurb: string;
  mode: ChartMode;
  /** ISO weekday numbers: 1 = Monday … 7 = Sunday */
  days: number[];
  behaviors: { label: string; points: number }[];
  rewards: { daily: { label: string; cost: number }; weekly: { label: string; cost: number } };
};

export const DAY_LABELS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;
export const DAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
/** 1..7 (ISO) → index into DAY_LABELS */
export const dayIndex = (iso: number) => iso - 1;

export const CHART_PRESETS: ChartPreset[] = [
  {
    id: 'starter-5-7',
    name: 'Starter Chart',
    ages: 'Ages 5–7',
    blurb: 'Three tiny behaviors, stars instead of points, and a reward reachable within a day — the version that survives week one.',
    mode: 'stars',
    days: [1, 2, 3, 4, 5],
    behaviors: [
      { label: 'Put homework on the table after school', points: 1 },
      { label: 'Start homework by 4:30', points: 2 },
      { label: 'Put finished homework in the backpack', points: 1 },
    ],
    rewards: {
      daily: { label: 'Extra bedtime story', cost: 5 },
      weekly: { label: 'Pick the family movie', cost: 15 },
    },
  },
  {
    id: 'two-tier-8-9',
    name: 'Two-Tier Chart',
    ages: 'Ages 8–9',
    blurb: 'Points weighted by difficulty, a same-day tier and a weekly tier — the classic setup for second and third graders.',
    mode: 'points',
    days: [1, 2, 3, 4, 5],
    behaviors: [
      { label: 'Write every assignment in the planner', points: 1 },
      { label: 'Start homework by 4:30 without reminders', points: 3 },
      { label: "Finish the day's list before dinner", points: 2 },
      { label: 'Pack the backpack for tomorrow', points: 1 },
    ],
    rewards: {
      daily: { label: '15 extra minutes of screen time', cost: 10 },
      weekly: { label: 'Friend sleepover or family outing', cost: 40 },
    },
  },
  {
    id: 'independence-10-12',
    name: 'Independence Builder',
    ages: 'Ages 10–12',
    blurb: 'Rewards shift toward autonomy — later bedtimes and weekend plans — and the hardest behavior pays double.',
    mode: 'points',
    days: [1, 2, 3, 4, 5],
    behaviors: [
      { label: "Plan tomorrow's homework at bedtime", points: 1 },
      { label: 'Start the hardest subject first', points: 3 },
      { label: 'Finish all assigned work for the day', points: 2 },
      { label: 'Check the school portal for new assignments', points: 1 },
    ],
    rewards: {
      daily: { label: '30 minutes of earned screen time', cost: 7 },
      weekly: { label: 'Later weekend bedtime (+30 min) or weekend plans pick', cost: 35 },
    },
  },
];

// ------------------------------------------------------------------- routines

export type RoutinePreset = {
  id: string;
  /** Tab name, e.g. "Morning Routine" */
  name: string;
  /** Short tag under the tab name, e.g. "School days · before school" */
  tag: string;
  blurb: string;
  /** Default printed chart title */
  title: string;
  /** ISO weekday numbers: 1 = Monday … 7 = Sunday */
  days: number[];
  steps: { time: string; label: string }[];
};

export const ROUTINE_PRESETS: RoutinePreset[] = [
  {
    id: 'morning',
    name: 'Morning Routine',
    tag: 'School days · out the door',
    blurb: 'Six steps from alarm to front door, anchored to clock times — the routine that ends the chaotic school-morning scramble.',
    title: 'Morning Routine Checklist',
    days: [1, 2, 3, 4, 5],
    steps: [
      { time: '6:45', label: 'Wake up and make the bed' },
      { time: '7:00', label: 'Get dressed' },
      { time: '7:15', label: 'Eat breakfast' },
      { time: '7:35', label: 'Brush teeth and hair' },
      { time: '7:45', label: 'Backpack check: homework, lunch, water bottle' },
      { time: '7:55', label: 'Shoes on — out the door' },
    ],
  },
  {
    id: 'after-school',
    name: 'After-School Routine',
    tag: 'School days · homework built in',
    blurb: 'The classic after-school sequence: snack and decompress first, then the homework list — hardest subject first — then the day is done.',
    title: 'After-School Routine Checklist',
    days: [1, 2, 3, 4, 5],
    steps: [
      { time: '3:30', label: 'Backpack down, shoes away, snack' },
      { time: '3:45', label: 'Decompress time (no screens)' },
      { time: '4:15', label: 'Check planner — write today’s homework list' },
      { time: '4:25', label: 'Hardest subject first' },
      { time: '4:50', label: 'Five-minute break, then finish the list' },
      { time: '5:15', label: 'Pack backpack for tomorrow' },
    ],
  },
  {
    id: 'bedtime',
    name: 'Bedtime Routine',
    tag: 'Every night · lights out',
    blurb: 'A short wind-down that ends the bedtime stall: pajamas, teeth, backpack by the door, reading, lights out — same order every night.',
    title: 'Bedtime Routine Checklist',
    days: [1, 2, 3, 4, 5, 6, 7],
    steps: [
      { time: '7:30', label: 'Pajamas on' },
      { time: '7:40', label: 'Brush teeth, toilet, wash up' },
      { time: '7:50', label: 'Backpack packed and by the door' },
      { time: '8:00', label: 'Reading time (20 minutes)' },
      { time: '8:20', label: 'Lights out' },
    ],
  },
];

// -------------------------------------------------------------------- contract

export type ContractPreset = {
  id: string;
  name: string;
  blurb: string;
  kidClauses: string[];
  parentClauses: string[];
  rewards: string[];
  consequences: string[];
};

export const CONTRACT_PRESETS: ContractPreset[] = [
  {
    id: 'new-semester-reset',
    name: 'New Semester Reset Pack',
    blurb: 'A full restart deal for the week a new semester begins: the routine is renegotiated in daylight, signed by both sides, and reviewed after two weeks.',
    kidClauses: [
      'I will write down every assignment before I leave class.',
      'I will start homework by 4:30 p.m. on school days.',
      "I will finish the day's homework list before screen time.",
      'I will put finished homework in my backpack the night before.',
      'I will ask for help when I get stuck instead of giving up.',
    ],
    parentClauses: [
      'I will set up a quiet homework spot with everything you need.',
      'I will remind you once, then let the routine do the talking.',
      'I will help when you ask, without lecturing.',
      'I will count points with you every evening at the same time.',
      'I will not bring up old mistakes during homework time.',
    ],
    rewards: [
      'Reach the weekly point goal and choose the Friday family movie.',
      'Finish a full week without reminders and earn a later weekend bedtime.',
    ],
    consequences: [
      'Screen time starts after unfinished homework is finished — the next day starts fresh.',
      'If the plan stops working, we rewrite this contract together instead of arguing.',
    ],
  },
  {
    id: 'daily-homework-deal',
    name: 'Daily Homework Deal',
    blurb: 'A one-page agreement for families who just need the evening to stop being a fight: short, concrete, and reviewable in a week.',
    kidClauses: [
      'I will start homework right after my afternoon snack.',
      'I will work through my list without complaining.',
      'I will check off each task as I finish it.',
    ],
    parentClauses: [
      'I will have the list ready before you sit down.',
      'I will check the list with you at bedtime and pay points the same evening.',
    ],
    rewards: ["Finish the day's list and earn 10 points toward your reward menu."],
    consequences: ['Unfinished work is finished before screens — calmly, and without a lecture.'],
  },
];

// ------------------------------------------------------------------ validation

/** Invariants every chart preset must hold (asserted in tools.test.ts). */
export function chartPresetIssues(p: ChartPreset): string[] {
  const issues: string[] = [];
  if (!p.name || !p.ages || !p.blurb) issues.push(`${p.id}: missing name/ages/blurb`);
  if (p.mode !== 'stars' && p.mode !== 'points') issues.push(`${p.id}: bad mode`);
  if (p.behaviors.length < 3 || p.behaviors.length > 5) issues.push(`${p.id}: behaviors must be 3-5`);
  for (const b of p.behaviors) {
    if (!b.label.trim()) issues.push(`${p.id}: empty behavior label`);
    if (!Number.isInteger(b.points) || b.points < 1 || b.points > 5) issues.push(`${p.id}: behavior points must be 1-5`);
  }
  if (!p.days.length || p.days.length > 7) issues.push(`${p.id}: days 1-7 required`);
  if ([...p.days].sort().join() !== p.days.join()) issues.push(`${p.id}: days not sorted`);
  for (const [tier, r] of [['daily', p.rewards.daily], ['weekly', p.rewards.weekly]] as const) {
    if (!r.label.trim()) issues.push(`${p.id}: empty ${tier} reward label`);
    if (!Number.isInteger(r.cost) || r.cost < 1) issues.push(`${p.id}: ${tier} reward cost must be >= 1`);
  }
  if (p.rewards.daily.cost >= p.rewards.weekly.cost) issues.push(`${p.id}: weekly reward must cost more than daily`);
  return issues;
}

/** Invariants every routine preset must hold (asserted in tools.test.ts). */
export function routinePresetIssues(p: RoutinePreset): string[] {
  const issues: string[] = [];
  if (!p.name || !p.tag || !p.blurb || !p.title) issues.push(`${p.id}: missing name/tag/blurb/title`);
  if (p.steps.length < 4 || p.steps.length > 8) issues.push(`${p.id}: steps must be 4-8`);
  const TIME = /^\d{1,2}:\d{2}$/;
  let prev = -1;
  for (const s of p.steps) {
    if (!s.label.trim()) issues.push(`${p.id}: empty step label`);
    if (!TIME.test(s.time)) issues.push(`${p.id}: step time must look like h:mm (got "${s.time}")`);
    const [h, m] = s.time.split(':').map(Number);
    const mins = h * 60 + m;
    if (mins < prev) issues.push(`${p.id}: step times must be non-decreasing`);
    prev = mins;
  }
  if (!p.days.length || p.days.length > 7) issues.push(`${p.id}: days 1-7 required`);
  if ([...p.days].sort().join() !== p.days.join()) issues.push(`${p.id}: days not sorted`);
  return issues;
}

/** Invariants every contract preset must hold. */
export function contractPresetIssues(p: ContractPreset): string[] {
  const issues: string[] = [];
  if (!p.name || !p.blurb) issues.push(`${p.id}: missing name/blurb`);
  if (p.kidClauses.length < 3) issues.push(`${p.id}: kidClauses must have >= 3`);
  if (p.parentClauses.length < 2) issues.push(`${p.id}: parentClauses must have >= 2`);
  if (p.rewards.length < 1) issues.push(`${p.id}: rewards must have >= 1`);
  if (p.consequences.length < 1) issues.push(`${p.id}: consequences must have >= 1`);
  for (const list of [p.kidClauses, p.parentClauses, p.rewards, p.consequences]) {
    if (list.some((c) => !c.trim())) issues.push(`${p.id}: empty clause`);
  }
  return issues;
}
