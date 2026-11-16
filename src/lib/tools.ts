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

/**
 * Printed layout family for a preset. 'grid' (default) is the behaviors × days
 * chart; the others are lightweight variant cards rendered by the same generator.
 */
export type ChartVariant = 'grid' | 'first-then' | 'coupons' | 'punch-card';

export type ChartPreset = {
  id: string;
  name: string;
  ages: string;
  blurb: string;
  mode: ChartMode;
  /** Max points a single behavior can earn in this age band (the "points scale"). */
  scale: number;
  /** ISO weekday numbers: 1 = Monday … 7 = Sunday */
  days: number[];
  behaviors: { label: string; points: number }[];
  /** Extra ready-made behaviors for this age band — one-tap additions in the generator. */
  library: { label: string; points: number }[];
  rewards: { daily: { label: string; cost: number }; weekly: { label: string; cost: number } };
  /** Optional printed chart title for this preset (deep links load it into the title field). */
  title?: string;
  /** Printed layout variant (defaults to 'grid'). */
  variant?: ChartVariant;
  /** Coupon texts for the 'coupons' variant (4–9 cut-out coupons per sheet). */
  coupons?: string[];
  /** Punch circle count for the 'punch-card' variant (5–20). */
  punches?: number;
};

/** Pure-CSS print skins. Same chart, different printed look — zero behavior change. */
export type ChartTheme = { id: string; name: string; hint: string };

export const CHART_THEMES: ChartTheme[] = [
  { id: 'classic', name: 'Classic', hint: 'Warm cream' },
  { id: 'space', name: 'Space', hint: 'Deep blue' },
  { id: 'animals', name: 'Animals', hint: 'Forest green' },
  { id: 'sports', name: 'Sports', hint: 'Court stripes' },
];

export const DAY_LABELS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;
export const DAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
/** 1..7 (ISO) → index into DAY_LABELS */
export const dayIndex = (iso: number) => iso - 1;

export const CHART_PRESETS: ChartPreset[] = [
  {
    id: 'preschool-3-5',
    name: 'Preschool Starter',
    ages: 'Ages 3–5',
    blurb: 'Three tiny behaviors in a preschooler’s own words, stars only, and a reward reachable tomorrow — the version that survives week one.',
    mode: 'stars',
    scale: 2,
    days: [1, 2, 3, 4, 5],
    behaviors: [
      { label: 'Get my homework folder out', points: 1 },
      { label: 'Do 10 minutes of practice', points: 2 },
      { label: 'Put my folder in my backpack', points: 1 },
    ],
    library: [
      { label: 'Hang my backpack up', points: 1 },
      { label: 'Put my papers in my folder', points: 1 },
      { label: 'Put my crayons away', points: 1 },
      { label: 'Sit for a whole story', points: 2 },
      { label: 'Read a book with a grown-up', points: 2 },
    ],
    rewards: {
      daily: { label: 'Extra bedtime story', cost: 5 },
      weekly: { label: 'Pick the family movie', cost: 15 },
    },
  },
  {
    id: 'early-grades-6-8',
    name: 'Early Grades Chart',
    ages: 'Ages 6–8',
    blurb: 'First real points on a small 1–3 scale — hard behaviors pay more, and the same-day reward lands within a day and a half.',
    mode: 'points',
    scale: 3,
    days: [1, 2, 3, 4, 5],
    behaviors: [
      { label: 'Write every assignment down', points: 1 },
      { label: 'Start homework by 4:30', points: 2 },
      { label: 'Finish my list before dinner', points: 3 },
      { label: 'Pack my backpack', points: 1 },
    ],
    library: [
      { label: 'Do homework right after my snack', points: 2 },
      { label: 'Read for 20 minutes', points: 1 },
      { label: 'Study my spelling words', points: 2 },
      { label: 'Practice math facts', points: 1 },
      { label: 'Put homework in my backpack at night', points: 1 },
      { label: 'Try the hard problem before asking for help', points: 3 },
    ],
    rewards: {
      daily: { label: '15 extra minutes of screen time', cost: 10 },
      weekly: { label: 'Friend sleepover or family outing', cost: 35 },
    },
  },
  {
    id: 'independence-9-12',
    name: 'Independence Builder',
    ages: 'Ages 9–12',
    blurb: 'A grown-up 1–5 scale and rewards that shift toward autonomy — later bedtimes, weekend plans — with the hardest behavior paying most.',
    mode: 'points',
    scale: 5,
    days: [1, 2, 3, 4, 5],
    behaviors: [
      { label: "Plan tomorrow's homework at bedtime", points: 1 },
      { label: 'Start the hardest subject first', points: 4 },
      { label: 'Finish all assigned work for the day', points: 3 },
      { label: 'Check the school portal for new assignments', points: 1 },
      { label: 'Work 20 minutes on a long-term project', points: 2 },
    ],
    library: [
      { label: 'Start homework by 4:30 without reminders', points: 3 },
      { label: 'Study for Friday’s quiz', points: 4 },
      { label: 'Email the teacher a question when stuck', points: 3 },
      { label: 'Pack everything the night before', points: 1 },
      { label: 'Finish the weekly reading log', points: 2 },
      { label: 'Break a big project into tonight’s chunk', points: 5 },
    ],
    rewards: {
      daily: { label: '30 minutes of earned screen time', cost: 10 },
      weekly: { label: 'Later weekend bedtime (+30 min) or weekend plans pick', cost: 45 },
    },
  },
  {
    id: 'goal-chart',
    name: 'Weekly Goal Chart',
    ages: 'Any age · process goals',
    blurb: 'Semester goals translated into weekly process goals a child can actually earn — start speed, writing assignments down, finishing the list — with the hardest goal paying most.',
    mode: 'points',
    scale: 5,
    days: [1, 2, 3, 4, 5],
    behaviors: [
      { label: 'Start homework by my agreed time', points: 3 },
      { label: 'Write down every assignment at school', points: 2 },
      { label: 'Finish the whole list before dinner', points: 4 },
      { label: 'Bring my folder home — and back', points: 1 },
    ],
    library: [
      { label: 'Ask the teacher one question when stuck', points: 3 },
      { label: 'Work 15 minutes on the big project', points: 3 },
      { label: 'Read my 20 minutes and log it', points: 2 },
      { label: 'Check the portal for new assignments', points: 1 },
      { label: 'Study 10 minutes for Friday’s quiz', points: 3 },
      { label: 'Pack the backpack the night before', points: 1 },
    ],
    rewards: {
      daily: { label: 'Pick the weekend movie tonight', cost: 12 },
      weekly: { label: 'Choose the family weekend outing', cost: 45 },
    },
    title: 'My Weekly Goal Chart',
  },
  {
    id: 'token-board',
    name: 'Token Board',
    ages: 'Ages 4–9 · token economy',
    blurb: 'The classic token board: one token per slot for the day’s must-dos, counted together at bedtime and traded for rewards — the bridge between stickers and real points.',
    mode: 'points',
    scale: 3,
    days: [1, 2, 3, 4, 5],
    behaviors: [
      { label: 'Get my homework out — no reminders', points: 1 },
      { label: 'Work through my homework list', points: 3 },
      { label: 'Put finished work in my backpack', points: 1 },
      { label: 'Read my 20 minutes', points: 2 },
    ],
    library: [
      { label: 'Hang my backpack up after school', points: 1 },
      { label: 'Do my hardest subject first', points: 3 },
      { label: 'Practice my spelling words', points: 2 },
      { label: 'Clean up my homework spot', points: 1 },
      { label: 'Get ready for tomorrow the night before', points: 1 },
    ],
    rewards: {
      daily: { label: 'Trade 5 tokens for a small pick — sticker, treat, or 15 minutes of play', cost: 5 },
      weekly: { label: 'Trade 20 tokens for the weekend reward', cost: 20 },
    },
    title: 'My Token Board',
  },
  {
    id: 'first-then',
    name: 'First–Then Board',
    ages: 'Any age · low-friction starts',
    blurb: 'Two segments, no math: FIRST the short work list, THEN the thing your child actually wants. The board that gets a reluctant starter to the table.',
    mode: 'points',
    scale: 2,
    days: [1, 2, 3, 4, 5],
    variant: 'first-then',
    behaviors: [
      { label: 'Finish my math page', points: 1 },
      { label: 'Write my spelling words', points: 1 },
      { label: 'Read for 10 minutes', points: 2 },
    ],
    library: [
      { label: 'Finish tonight’s homework list', points: 2 },
      { label: 'Write my reading log entry', points: 1 },
      { label: 'Practice math facts for 5 minutes', points: 1 },
      { label: 'Clean out my backpack', points: 1 },
    ],
    rewards: {
      daily: { label: '15 minutes of screen time or outside play', cost: 4 },
      weekly: { label: 'Pick the family movie', cost: 12 },
    },
    title: 'First–Then Reward Board',
  },
  {
    id: 'screen-time-tokens',
    name: 'Screen Time Tokens',
    ages: 'Any age · printable coupons',
    blurb: 'Screen time becomes a currency your child earns instead of a default they demand: printable tokens handed over only after the work is done.',
    mode: 'points',
    scale: 2,
    days: [1, 2, 3, 4, 5],
    variant: 'coupons',
    behaviors: [
      { label: 'Finish the whole homework list', points: 2 },
      { label: 'Start homework by my agreed time', points: 1 },
      { label: 'Read my 20 minutes and log it', points: 1 },
    ],
    library: [
      { label: 'Do the hardest subject first', points: 2 },
      { label: 'Put finished homework in my backpack', points: 1 },
      { label: 'Study for tomorrow’s quiz', points: 2 },
      { label: 'Clean up the homework spot', points: 1 },
    ],
    rewards: {
      daily: { label: 'One screen time token', cost: 4 },
      weekly: { label: 'Two bonus tokens for a full week', cost: 15 },
    },
    coupons: [
      '15 minutes of screen time',
      '30 minutes of screen time',
      'Pick the show we watch together',
      'One episode on a school night',
      'Saturday morning screens before breakfast',
      'Movie night — I pick the movie',
    ],
    title: 'Screen Time Reward Tokens',
  },
  {
    id: 'reward-schedule',
    name: 'Daily & Weekly Rewards',
    ages: 'Any age · two-tier rhythm',
    blurb: 'A chart built around the reward rhythm itself: a small same-day payout that keeps momentum, a Friday payout that teaches waiting — and behaviors priced to fill both.',
    mode: 'points',
    scale: 4,
    days: [1, 2, 3, 4, 5],
    behaviors: [
      { label: 'Start homework by my start time', points: 2 },
      { label: 'Finish the day’s list before dinner', points: 4 },
      { label: 'Write down every assignment', points: 1 },
      { label: 'Pack the backpack at night', points: 1 },
    ],
    library: [
      { label: 'Work 15 minutes on the big project', points: 2 },
      { label: 'Study for Friday’s quiz', points: 3 },
      { label: 'Read my 20 minutes', points: 1 },
      { label: 'Check the school portal for new work', points: 1 },
      { label: 'Re-pack the pencil case', points: 1 },
    ],
    rewards: {
      daily: { label: 'Tonight’s pick — dessert choice or 15 extra minutes before bed', cost: 8 },
      weekly: { label: 'Friday’s pick — family outing, movie, or friend time', cost: 30 },
    },
    title: 'Daily & Weekly Reward Chart',
  },
  {
    id: 'homework-coupons',
    name: 'Homework Reward Coupons',
    ages: 'Ages 5–12 · coupon book',
    blurb: 'Six cut-out coupons kids love to hold: hand one over when the homework week goes well and let your child spend it like real money — the reward that never gets forgotten at scoring time.',
    mode: 'points',
    scale: 2,
    days: [1, 2, 3, 4, 5],
    variant: 'coupons',
    behaviors: [
      { label: 'Finish the whole week’s homework list', points: 2 },
      { label: 'Start without being asked', points: 1 },
      { label: 'Keep my log up to date', points: 1 },
    ],
    library: [
      { label: 'Do the hardest subject first all week', points: 2 },
      { label: 'No missing assignments this week', points: 2 },
      { label: 'Read every night', points: 1 },
      { label: 'Pack the backpack every night', points: 1 },
    ],
    rewards: {
      daily: { label: 'One coupon from the book', cost: 6 },
      weekly: { label: 'Any coupon — plus pick next week’s set', cost: 20 },
    },
    coupons: [
      'Skip one chore tonight',
      'Pick the family movie',
      '20 extra minutes before bedtime',
      'Choose Friday dinner',
      'A trip to the ice cream shop',
      'Friend over this weekend',
    ],
    title: 'Homework Reward Coupons',
  },
  {
    id: 'punch-card',
    name: 'Homework Punch Card',
    ages: 'Any age · ten sessions',
    blurb: 'The coffee-card trick, homework edition: one punch per finished session, and a full card earns the big reward. No nightly scoring — the card keeps the score itself.',
    mode: 'points',
    scale: 2,
    days: [1, 2, 3, 4, 5],
    variant: 'punch-card',
    punches: 10,
    behaviors: [
      { label: 'Finish tonight’s whole homework list', points: 1 },
      { label: 'Start by my agreed start time', points: 1 },
      { label: 'Read my 20 minutes', points: 1 },
    ],
    library: [
      { label: 'Finish the hardest subject first', points: 1 },
      { label: 'Put finished work in the backpack', points: 1 },
      { label: 'Clean up the homework spot', points: 1 },
      { label: 'Log my reading', points: 1 },
    ],
    rewards: {
      daily: { label: 'One punch on the card', cost: 1 },
      weekly: { label: 'Full card trades for the big reward', cost: 10 },
    },
    title: 'Homework Punch Reward Card',
  },
  {
    id: 'reading',
    name: 'Reading Reward Chart',
    ages: 'Ages 5–10 · nightly reading',
    blurb: 'The nightly 20-minute loop as a chart — read, log the title, get it initialed, book back in the backpack — with rewards that fund more reading.',
    mode: 'stars',
    scale: 2,
    days: [1, 2, 3, 4, 5, 6, 7],
    behaviors: [
      { label: 'Read my 20 minutes', points: 2 },
      { label: 'Write the log line (title + pages)', points: 1 },
      { label: 'Get my log initialed', points: 1 },
      { label: 'Book back in the backpack', points: 1 },
    ],
    library: [
      { label: 'Read a chapter out loud to a grown-up', points: 2 },
      { label: 'Read to a younger sibling', points: 2 },
      { label: 'Pick tomorrow’s book tonight', points: 1 },
      { label: 'Finish a chapter book this week', points: 2 },
      { label: 'Look up one new word from my reading', points: 1 },
    ],
    rewards: {
      daily: { label: 'One extra bedtime story', cost: 5 },
      weekly: { label: 'Pick the next book — store or library trip', cost: 20 },
    },
    title: 'My Reading Reward Chart',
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
  /** Optional emoji/picture per step — the non-reader mode (picture-routine). */
  steps: { time: string; label: string; icon?: string }[];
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
  {
    id: 'reading-log',
    name: 'Nightly Reading Log',
    tag: 'Every night · 20 minutes',
    blurb: 'The reading-homework loop as a checklist: pick the book, read the 20 minutes, write the log line, get it initialed, book back in the backpack.',
    title: 'Nightly Reading Log',
    days: [1, 2, 3, 4, 5, 6, 7],
    steps: [
      { time: '7:00', label: 'Pick tonight’s book — leave it on the pillow' },
      { time: '7:15', label: 'Read for 20 minutes (alone or together)' },
      { time: '7:35', label: 'Write the title and pages in my reading log' },
      { time: '7:40', label: 'Grown-up initials the log line' },
      { time: '7:45', label: 'Book back in the backpack' },
    ],
  },
  {
    id: 'subject-blocks',
    name: 'Homework by Subject',
    tag: 'School days · subject blocks',
    blurb: 'One block per subject, hardest first — the version for kids whose list is really five assignments pretending to be one.',
    title: 'Homework by Subject Checklist',
    days: [1, 2, 3, 4, 5],
    steps: [
      { time: '4:00', label: 'Check the list — put the hardest subject first' },
      { time: '4:05', label: 'Math block (the hardest one, first)' },
      { time: '4:30', label: 'Reading block + reading log entry' },
      { time: '4:50', label: 'Spelling and vocabulary block' },
      { time: '5:05', label: 'Finish the list — pack everything in the backpack' },
    ],
  },
  {
    id: 'working-parent',
    name: 'Working Parent Evenings',
    tag: 'School days · the 6–8 window',
    blurb: 'The routine for the hours between after-care pickup or the sitter handoff and bedtime: independent work first, the check-in call, then together-time on the hard parts.',
    title: 'Working Parent Evening Checklist',
    days: [1, 2, 3, 4, 5],
    steps: [
      { time: '6:00', label: 'Snack — then start the independent homework list' },
      { time: '6:20', label: 'Check-in call from the parent still at work' },
      { time: '6:45', label: 'Parent home — hard problems together' },
      { time: '7:10', label: 'Finish, fix, and sign what needs signing' },
      { time: '7:25', label: 'Pack backpack and pick tomorrow’s clothes' },
    ],
  },
  {
    id: 'two-kids',
    name: 'Two Kids, One Parent',
    tag: 'School days · staggered blocks',
    blurb: 'Staggered blocks so one parent can run two homework sessions: Kid A gets the parent while Kid B works independently, then they swap.',
    title: 'Two Kids, One Parent Checklist',
    days: [1, 2, 3, 4, 5],
    steps: [
      { time: '4:15', label: 'Both kids: snack, papers out of the backpacks' },
      { time: '4:30', label: 'Kid A with the parent — Kid B independent work' },
      { time: '4:55', label: 'Swap: Kid B with the parent — Kid A finishes solo' },
      { time: '5:20', label: 'Both: finish the lists, check the backpacks' },
      { time: '5:40', label: 'Reset the table — free time earned' },
    ],
  },
  {
    id: 'picture-routine',
    name: 'Picture Routine',
    tag: 'Ages 3–6 · non-readers',
    blurb:
      'A visual homework schedule for kids who cannot read yet: every step is a big picture with a two-word label, in the same after-school order — snack, play, homework, story — so a four-year-old can follow the chart without a single sentence on it.',
    title: 'My Picture Routine',
    days: [1, 2, 3, 4, 5],
    steps: [
      { time: '3:30', icon: '🎒', label: 'Backpack away' },
      { time: '3:40', icon: '🍎', label: 'Snack' },
      { time: '3:55', icon: '🧸', label: 'Play break' },
      { time: '4:20', icon: '✏️', label: 'Homework time' },
      { time: '4:45', icon: '📖', label: 'Story time' },
      { time: '5:00', icon: '🧺', label: 'Pack up' },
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

/** Allowed printed layout variants (default 'grid'). */
const CHART_VARIANTS: ChartVariant[] = ['grid', 'first-then', 'coupons', 'punch-card'];

/** Invariants every chart preset must hold (asserted in tools.test.ts). */
export function chartPresetIssues(p: ChartPreset): string[] {
  const issues: string[] = [];
  if (!p.name || !p.ages || !p.blurb) issues.push(`${p.id}: missing name/ages/blurb`);
  if (p.mode !== 'stars' && p.mode !== 'points') issues.push(`${p.id}: bad mode`);
  if (!Number.isInteger(p.scale) || p.scale < 2 || p.scale > 5) issues.push(`${p.id}: scale must be 2-5`);
  if (p.behaviors.length < 3 || p.behaviors.length > 5) issues.push(`${p.id}: behaviors must be 3-5`);
  for (const b of p.behaviors) {
    if (!b.label.trim()) issues.push(`${p.id}: empty behavior label`);
    if (!Number.isInteger(b.points) || b.points < 1 || b.points > p.scale)
      issues.push(`${p.id}: behavior points must be 1-${p.scale}`);
  }
  if (p.library.length < 4) issues.push(`${p.id}: library must have >= 4 items`);
  const seen = new Set<string>();
  for (const b of [...p.behaviors, ...p.library]) {
    const key = b.label.trim().toLowerCase();
    if (seen.has(key)) issues.push(`${p.id}: duplicate behavior/library label "${b.label}"`);
    seen.add(key);
  }
  for (const b of p.library) {
    if (!b.label.trim()) issues.push(`${p.id}: empty library label`);
    if (!Number.isInteger(b.points) || b.points < 1 || b.points > p.scale)
      issues.push(`${p.id}: library points must be 1-${p.scale}`);
  }
  if (p.title !== undefined && !p.title.trim()) issues.push(`${p.id}: empty preset title`);
  if (p.title !== undefined && !/reward|chart|token|coupon/i.test(p.title))
    issues.push(`${p.id}: preset title must contain a management word (reward/chart/token/coupon)`);
  if (!p.days.length || p.days.length > 7) issues.push(`${p.id}: days 1-7 required`);
  if ([...p.days].sort().join() !== p.days.join()) issues.push(`${p.id}: days not sorted`);
  for (const [tier, r] of [['daily', p.rewards.daily], ['weekly', p.rewards.weekly]] as const) {
    if (!r.label.trim()) issues.push(`${p.id}: empty ${tier} reward label`);
    if (!Number.isInteger(r.cost) || r.cost < 1) issues.push(`${p.id}: ${tier} reward cost must be >= 1`);
  }
  if (p.rewards.daily.cost >= p.rewards.weekly.cost) issues.push(`${p.id}: weekly reward must cost more than daily`);
  const variant = p.variant ?? 'grid';
  if (!CHART_VARIANTS.includes(variant)) issues.push(`${p.id}: unknown variant "${p.variant}"`);
  if (variant === 'coupons') {
    if (!p.coupons || p.coupons.length < 4 || p.coupons.length > 9)
      issues.push(`${p.id}: coupons variant needs 4-9 coupons`);
    else {
      const couponTexts = p.coupons.map((c) => c.trim().toLowerCase());
      if (couponTexts.some((c) => !c)) issues.push(`${p.id}: empty coupon text`);
      if (new Set(couponTexts).size !== couponTexts.length) issues.push(`${p.id}: duplicate coupon text`);
    }
  }
  if (variant === 'punch-card' && (!Number.isInteger(p.punches) || (p.punches as number) < 5 || (p.punches as number) > 20))
    issues.push(`${p.id}: punch-card variant needs punches 5-20`);
  if (variant !== 'coupons' && p.coupons !== undefined) issues.push(`${p.id}: coupons only allowed on the coupons variant`);
  if (variant !== 'punch-card' && p.punches !== undefined) issues.push(`${p.id}: punches only allowed on the punch-card variant`);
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
  // Icon mode is all-or-nothing per preset: a picture chart where some steps
  // have pictures and some only text defeats the non-reader it is built for.
  const iconCount = p.steps.filter((s) => (s.icon ?? '').trim()).length;
  if (iconCount > 0 && iconCount !== p.steps.length) issues.push(`${p.id}: icons must be set on every step or none`);
  for (const s of p.steps) {
    if (s.icon !== undefined && !s.icon.trim()) issues.push(`${p.id}: empty step icon`);
  }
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
