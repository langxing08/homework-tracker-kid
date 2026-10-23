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
  it('has exactly three templates with unique ids', () => {
    expect(CHART_PRESETS).toHaveLength(3);
    expect(new Set(CHART_PRESETS.map((p) => p.id)).size).toBe(3);
  });

  it('covers the preschool / 6-8 / 9-12 age bands', () => {
    expect(CHART_PRESETS.map((p) => p.ages).join('|')).toBe('Ages 3–5|Ages 6–8|Ages 9–12');
    expect(CHART_PRESETS.map((p) => p.id)).toEqual(['preschool-3-5', 'early-grades-6-8', 'independence-9-12']);
  });

  it('every preset holds all invariants', () => {
    for (const p of CHART_PRESETS) expect(chartPresetIssues(p)).toEqual([]);
  });

  it('point scale grows with age: 2 / 3 / 5', () => {
    expect(CHART_PRESETS.map((p) => p.scale)).toEqual([2, 3, 5]);
    for (const p of CHART_PRESETS) {
      for (const b of [...p.behaviors, ...p.library]) expect(b.points).toBeLessThanOrEqual(p.scale);
    }
  });

  it('preschool uses stars, older presets use points', () => {
    expect(CHART_PRESETS[0].mode).toBe('stars');
    expect(CHART_PRESETS[1].mode).toBe('points');
    expect(CHART_PRESETS[2].mode).toBe('points');
  });

  it('every preset ships a quick-add behavior library', () => {
    for (const p of CHART_PRESETS) {
      expect(p.library.length).toBeGreaterThanOrEqual(4);
      const labels = [...p.behaviors, ...p.library].map((b) => b.label.trim().toLowerCase());
      expect(new Set(labels).size).toBe(labels.length);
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
  it('has exactly three templates (morning / after-school / bedtime) with unique ids', () => {
    expect(ROUTINE_PRESETS).toHaveLength(3);
    expect(ROUTINE_PRESETS.map((p) => p.id)).toEqual(['morning', 'after-school', 'bedtime']);
  });

  it('every preset holds all invariants', () => {
    for (const p of ROUTINE_PRESETS) expect(routinePresetIssues(p)).toEqual([]);
  });

  it('school-day routines run Mon–Fri, bedtime runs nightly', () => {
    expect(ROUTINE_PRESETS[0].days).toEqual([1, 2, 3, 4, 5]);
    expect(ROUTINE_PRESETS[1].days).toEqual([1, 2, 3, 4, 5]);
    expect(ROUTINE_PRESETS[2].days).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it('after-school preset includes the homework steps', () => {
    const labels = ROUTINE_PRESETS[1].steps.map((s) => s.label).join(' ');
    expect(labels).toMatch(/homework list/);
    expect(labels).toMatch(/Hardest subject first/);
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
