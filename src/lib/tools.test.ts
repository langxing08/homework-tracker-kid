import { describe, expect, it } from 'vitest';
import {
  CHART_PRESETS,
  CHART_THEMES,
  CONTRACT_PRESETS,
  ROUTINE_PRESETS,
  chartPresetIssues,
  contractPresetIssues,
  routinePresetIssues,
} from './tools';
import sitemap from '../app/sitemap';

describe('reward chart presets', () => {
  it('has exactly fifteen templates with unique ids', () => {
    expect(CHART_PRESETS).toHaveLength(15);
    expect(new Set(CHART_PRESETS.map((p) => p.id)).size).toBe(15);
  });

  it('three age-band presets first, then the template family in fixed order', () => {
    expect(CHART_PRESETS.map((p) => p.id)).toEqual([
      'preschool-3-5',
      'early-grades-6-8',
      'independence-9-12',
      'grades',
      'goal-chart',
      'token-board',
      'first-then',
      'screen-time-tokens',
      'reward-schedule',
      'homework-coupons',
      'punch-card',
      'reading',
      'certificate',
      'winter-break',
      'new-semester',
    ]);
    expect(CHART_PRESETS.slice(0, 3).map((p) => p.ages).join('|')).toBe('Ages 3–5|Ages 6–8|Ages 9–12');
  });

  it('every preset holds all invariants', () => {
    for (const p of CHART_PRESETS) expect(chartPresetIssues(p)).toEqual([]);
  });

  it('point scale grows with age: 2 / 3 / 5 (grades and goal charts reuse the 1–5 scale)', () => {
    expect(CHART_PRESETS.slice(0, 3).map((p) => p.scale)).toEqual([2, 3, 5]);
    expect(CHART_PRESETS.find((p) => p.id === 'grades')!.scale).toBe(5);
    for (const p of CHART_PRESETS) {
      for (const b of [...p.behaviors, ...p.library]) expect(b.points).toBeLessThanOrEqual(p.scale);
    }
  });

  it('preschool uses stars, older presets use points', () => {
    expect(CHART_PRESETS[0].mode).toBe('stars');
    expect(CHART_PRESETS[1].mode).toBe('points');
    expect(CHART_PRESETS[2].mode).toBe('points');
    expect(CHART_PRESETS[3].mode).toBe('points');
  });

  it('every preset ships a quick-add behavior library', () => {
    for (const p of CHART_PRESETS) {
      if (p.variant === 'certificate') continue; // non-scoring template — scenarios instead of behaviors
      expect(p.library.length).toBeGreaterThanOrEqual(4);
      const labels = [...p.behaviors, ...p.library].map((b) => b.label.trim().toLowerCase());
      expect(new Set(labels).size).toBe(labels.length);
    }
  });

  it('goal-chart preset: weekly process goals, deep-linkable title', () => {
    const goal = CHART_PRESETS.find((p) => p.id === 'goal-chart')!;
    const labels = goal.behaviors.map((b) => b.label).join(' ');
    expect(labels).toMatch(/Start homework by my agreed time/);
    expect(labels).toMatch(/Write down every assignment/);
    expect(goal.title).toBe('My Weekly Goal Chart');
    // No preset may set an empty title (guard for the ?preset= deep link).
    for (const p of CHART_PRESETS) {
      if (p.title !== undefined) expect(p.title.trim().length).toBeGreaterThan(0);
    }
  });
});

describe('reward chart variant family', () => {
  const byId = (id: string) => CHART_PRESETS.find((p) => p.id === id)!;

  it('variants split: ten grid charts, one first-then, two coupon sheets, one punch card, one certificate', () => {
    const counts = { grid: 0, 'first-then': 0, coupons: 0, 'punch-card': 0, certificate: 0 } as Record<string, number>;
    for (const p of CHART_PRESETS) counts[p.variant ?? 'grid'] += 1;
    expect(counts).toEqual({ grid: 10, 'first-then': 1, coupons: 2, 'punch-card': 1, certificate: 1 });
  });

  it('coupons presets ship 4–9 unique coupons (screen-time-tokens C35, homework-coupons L18)', () => {
    for (const id of ['screen-time-tokens', 'homework-coupons']) {
      const p = byId(id);
      expect(p.variant).toBe('coupons');
      expect(p.coupons!.length).toBeGreaterThanOrEqual(4);
      expect(p.coupons!.length).toBeLessThanOrEqual(9);
      expect(new Set(p.coupons!.map((c) => c.toLowerCase())).size).toBe(p.coupons!.length);
    }
    expect(byId('screen-time-tokens').coupons!.join(' ')).toMatch(/screen time/i);
  });

  it('first-then preset prints a two-segment board (C22)', () => {
    const p = byId('first-then');
    expect(p.variant).toBe('first-then');
    expect(p.behaviors.length).toBeGreaterThanOrEqual(3);
    expect(p.behaviors.length).toBeLessThanOrEqual(4);
    expect(p.title).toBe('First–Then Reward Board');
  });

  it('punch-card preset ships a 5–20 punch count (L19)', () => {
    const p = byId('punch-card');
    expect(p.variant).toBe('punch-card');
    expect(p.punches).toBeGreaterThanOrEqual(5);
    expect(p.punches).toBeLessThanOrEqual(20);
  });

  it('reading preset exists with the deep-link id for the reading routine guide (B36/I10)', () => {
    const p = byId('reading');
    expect(p.variant ?? 'grid').toBe('grid');
    expect(p.days).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(p.title).toBe('My Reading Reward Chart');
    expect(p.behaviors.map((b) => b.label).join(' ')).toMatch(/Read my 20 minutes/);
  });

  it('seasonal templates (B42 winter break chart, K11/B43 new semester chart) are grid charts with month windows', () => {
    const winter = byId('winter-break');
    const january = byId('new-semester');
    for (const p of [winter, january]) {
      expect(p.variant ?? 'grid').toBe('grid');
      expect(p.seasonMonths!.length).toBeGreaterThanOrEqual(3);
      expect(p.days).toEqual([1, 2, 3, 4, 5]);
    }
    expect(winter.title).toBe('My Winter Break Chart');
    expect(january.title).toBe('My New Semester Chart');
    // The November→February operations window is covered by at least one of the two.
    for (const m of [10, 11, 0, 1]) {
      expect(winter.seasonMonths!.includes(m) || january.seasonMonths!.includes(m)).toBe(true);
    }
  });

  it('grades preset pays process behaviors only — no per-A cash defaults (C14)', () => {
    const p = byId('grades');
    expect(p.variant ?? 'grid').toBe('grid');
    expect(p.mode).toBe('points');
    expect(p.behaviors).toHaveLength(6);
    const labels = [...p.behaviors, ...p.library].map((b) => b.label).join(' ');
    expect(labels).toMatch(/Wrote down every assignment/);
    expect(labels).toMatch(/Zero missing at the Sunday check/);
    expect(labels).toMatch(/not the night before/);
    for (const banned of [/\bper A\b/i, /\$\s?\d/, /\bbounty\b/i, /\bcash\b/i, /pay per/i, /for each A/i])
      expect(labels).not.toMatch(banned);
    expect(p.days).toEqual([1, 2, 3, 4, 5, 6, 7]); // the Sunday check and weekly review need all seven days
  });

  it('certificate preset ships three non-scoring scenarios, B&W single page (C45/L21)', () => {
    const p = byId('certificate');
    expect(p.variant).toBe('certificate');
    expect(p.behaviors).toEqual([]);
    expect(p.scenarios).toHaveLength(3);
    const joined = p.scenarios!.join(' ');
    expect(joined).toMatch(/caught up every missing homework assignment/);
    expect(joined).toMatch(/reading log/);
    expect(joined).toMatch(/whole month/);
    expect(p.title).toBe('Homework Completion Certificate');
  });

  it('every preset title carries a management word (reward/chart/token/coupon/certificate)', () => {
    for (const p of CHART_PRESETS) {
      if (p.title !== undefined) expect(p.title).toMatch(/reward|chart|token|coupon|certificate/i);
    }
  });
});

describe('reward chart themes', () => {
  it('offers four unique print themes with classic first (the default)', () => {
    expect(CHART_THEMES).toHaveLength(4);
    expect(new Set(CHART_THEMES.map((t) => t.id)).size).toBe(4);
    expect(CHART_THEMES[0].id).toBe('classic');
    expect(CHART_THEMES.map((t) => t.id)).toEqual(['classic', 'space', 'animals', 'sports']);
    for (const t of CHART_THEMES) {
      expect(t.name.trim()).toBeTruthy();
      expect(t.hint.trim()).toBeTruthy();
    }
  });
});

describe('contract presets', () => {
  it('includes the New Semester Reset Pack first', () => {
    expect(CONTRACT_PRESETS[0].id).toBe('new-semester-reset');
    expect(CONTRACT_PRESETS[0].kidClauses.length).toBeGreaterThanOrEqual(5);
    expect(CONTRACT_PRESETS[0].parentClauses.length).toBeGreaterThanOrEqual(5);
  });

  it('every preset holds all invariants', () => {
    for (const p of CONTRACT_PRESETS) expect(contractPresetIssues(p)).toEqual([]);
  });

  it('preset ids are unique', () => {
    expect(new Set(CONTRACT_PRESETS.map((p) => p.id)).size).toBe(CONTRACT_PRESETS.length);
  });
});

describe('routine presets', () => {
  it('has exactly ten templates with unique ids', () => {
    expect(ROUTINE_PRESETS).toHaveLength(10);
    expect(ROUTINE_PRESETS.map((p) => p.id)).toEqual([
      'morning',
      'after-school',
      'bedtime',
      'reading-log',
      'subject-blocks',
      'working-parent',
      'two-kids',
      'picture-routine',
      'age-5',
      'age-10',
    ]);
  });

  it('every preset holds all invariants', () => {
    for (const p of ROUTINE_PRESETS) expect(routinePresetIssues(p)).toEqual([]);
  });

  it('school-day routines run Mon–Fri, bedtime and reading log run nightly', () => {
    expect(ROUTINE_PRESETS[0].days).toEqual([1, 2, 3, 4, 5]);
    expect(ROUTINE_PRESETS[1].days).toEqual([1, 2, 3, 4, 5]);
    expect(ROUTINE_PRESETS[2].days).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(ROUTINE_PRESETS[3].days).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(ROUTINE_PRESETS[4].days).toEqual([1, 2, 3, 4, 5]);
    expect(ROUTINE_PRESETS[5].days).toEqual([1, 2, 3, 4, 5]);
    expect(ROUTINE_PRESETS[6].days).toEqual([1, 2, 3, 4, 5]);
    expect(ROUTINE_PRESETS[7].days).toEqual([1, 2, 3, 4, 5]);
    expect(ROUTINE_PRESETS[8].days).toEqual([1, 2, 3, 4, 5]);
    expect(ROUTINE_PRESETS[9].days).toEqual([1, 2, 3, 4, 5]);
  });

  it('after-school preset includes the homework steps', () => {
    const labels = ROUTINE_PRESETS[1].steps.map((s) => s.label).join(' ');
    expect(labels).toMatch(/homework list/);
    expect(labels).toMatch(/Hardest subject first/);
  });

  it('reading-log preset covers the pick-read-log-initials loop (I09-I11/H22)', () => {
    const labels = ROUTINE_PRESETS[3].steps.map((s) => s.label).join(' ');
    expect(labels).toMatch(/Pick tonight/);
    expect(labels).toMatch(/Read for 20 minutes/);
    expect(labels).toMatch(/reading log/);
    expect(labels).toMatch(/initials/);
  });

  it('subject-blocks preset orders hardest subject first (I21)', () => {
    const labels = ROUTINE_PRESETS[4].steps.map((s) => s.label).join(' ');
    expect(labels).toMatch(/hardest subject first/);
    expect(labels).toMatch(/Math block/);
  });

  it('working-parent preset anchors the 6-to-8 evening window (J26)', () => {
    const times = ROUTINE_PRESETS[5].steps.map((s) => s.time);
    expect(times[0]).toBe('6:00');
    const labels = ROUTINE_PRESETS[5].steps.map((s) => s.label).join(' ');
    expect(labels).toMatch(/Check-in call/);
    expect(labels).toMatch(/Parent home/);
  });

  it('two-kids preset swaps parent attention between kids', () => {
    const labels = ROUTINE_PRESETS[6].steps.map((s) => s.label).join(' ');
    expect(labels).toMatch(/Swap/);
    expect(labels).toMatch(/Kid A with the parent/);
  });

  it('picture-routine preset is a picture schedule a non-reader can follow (D26/B26-adjacent/L29)', () => {
    const p = ROUTINE_PRESETS[7];
    expect(p.id).toBe('picture-routine');
    // every step carries a picture — icons are all-or-nothing by invariant
    for (const s of p.steps) expect((s.icon ?? '').trim().length).toBeGreaterThan(0);
    // labels stay two-word short so the picture, not the sentence, carries the step
    for (const s of p.steps) expect(s.label.split(/\s+/).length).toBeLessThanOrEqual(3);
    // the after-school arc is recognizable: snack, homework, story
    const labels = p.steps.map((s) => s.label).join(' ');
    expect(labels).toMatch(/Snack/);
    expect(labels).toMatch(/Homework time/);
    expect(labels).toMatch(/Story time/);
  });

  it('icon invariants reject half-pictured presets and empty icons', () => {
    const base = ROUTINE_PRESETS[7];
    const halfPictured = { ...base, steps: base.steps.map((s, i) => (i === 0 ? { ...s, icon: undefined } : s)) };
    expect(routinePresetIssues(halfPictured as (typeof ROUTINE_PRESETS)[number])).toContain(
      'picture-routine: icons must be set on every step or none',
    );
    const emptyIcon = { ...base, steps: [...base.steps, { time: '5:10', label: 'Extra', icon: '  ' }] };
    expect(routinePresetIssues(emptyIcon as (typeof ROUTINE_PRESETS)[number])).toContain(
      'picture-routine: empty step icon',
    );
  });

  it('age-5 preset is a five-step picture sequence with no clock times (H37)', () => {
    const p = ROUTINE_PRESETS[8];
    expect(p.id).toBe('age-5');
    expect(p.name).toBe('Age 5 (K)');
    // five steps, every step pictured, no times — order, not clock, carries the routine
    expect(p.steps).toHaveLength(5);
    for (const s of p.steps) {
      expect((s.icon ?? '').trim().length).toBeGreaterThan(0);
      expect(s.time).toBe('');
      expect(s.weekly).toBeUndefined();
    }
    // the kindergarten evening arc: snack → one page → book → backpack
    const labels = p.steps.map((s) => s.label).join(' ');
    expect(labels).toMatch(/Snack/);
    expect(labels).toMatch(/One page/);
    expect(labels).toMatch(/Backpack by the door/);
    // the ceiling note ships with the preset
    expect(p.note).toMatch(/Five steps is the ceiling at five/);
  });

  it('age-10 preset is a six-step planner routine with a Sunday review row (H38)', () => {
    const p = ROUTINE_PRESETS[9];
    expect(p.id).toBe('age-10');
    expect(p.name).toBe('Ages 9–10');
    expect(p.steps).toHaveLength(6);
    // five timed steps, ascending from the 3:30 unpack
    const timed = p.steps.filter((s) => !s.weekly);
    expect(timed).toHaveLength(5);
    expect(timed[0].time).toBe('3:30');
    // step 6 is the weekly ritual: badge row, no clock time
    const weekly = p.steps.filter((s) => s.weekly);
    expect(weekly).toHaveLength(1);
    expect(weekly[0].time).toBe('');
    expect(weekly[0].label).toMatch(/Weekly review/);
    // the handoff note ships with the preset
    expect(p.note).toMatch(/handing off/);
  });

  it('time invariants reject half-timed presets and timed weekly rows', () => {
    const base = ROUTINE_PRESETS[9];
    const halfTimed = {
      ...base,
      steps: base.steps.map((s, i) => (i === 2 ? { ...s, time: '' } : s)),
    };
    expect(routinePresetIssues(halfTimed as (typeof ROUTINE_PRESETS)[number])).toContain(
      'age-10: times must be set on every step or none',
    );
    const timedWeekly = {
      ...base,
      steps: base.steps.map((s) => (s.weekly ? { ...s, time: '5:00' } : s)),
    };
    expect(routinePresetIssues(timedWeekly as (typeof ROUTINE_PRESETS)[number])).toContain(
      'age-10: weekly rows carry a day badge, not a clock time',
    );
  });
});

describe('tool pages are in the sitemap', () => {
  it('sitemap lists /tools and all three generators', () => {
    const urls = sitemap().map((e) => e.url);
    for (const path of ['/tools', '/tools/reward-chart-generator', '/tools/homework-contract-generator', '/tools/routine-checklist-generator']) {
      expect(urls).toContain(`https://homework-kid.online${path}`);
    }
  });
});
