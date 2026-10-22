import { describe, expect, it } from 'vitest';
import { CHART_PRESETS, CONTRACT_PRESETS, ROUTINE_PRESETS, chartPresetIssues, contractPresetIssues, routinePresetIssues } from './tools';
import sitemap from '../app/sitemap';

describe('reward chart presets', () => {
  it('has exactly three templates with unique ids', () => {
    expect(CHART_PRESETS).toHaveLength(3);
    expect(new Set(CHART_PRESETS.map((p) => p.id)).size).toBe(3);
  });

  it('covers the 5-7 / 8-9 / 10-12 age bands', () => {
    expect(CHART_PRESETS.map((p) => p.ages).join('|')).toBe('Ages 5–7|Ages 8–9|Ages 10–12');
  });

  it('every preset holds all invariants', () => {
    for (const p of CHART_PRESETS) expect(chartPresetIssues(p)).toEqual([]);
  });

  it('starter template uses stars, older templates use points', () => {
    expect(CHART_PRESETS[0].mode).toBe('stars');
    expect(CHART_PRESETS[1].mode).toBe('points');
    expect(CHART_PRESETS[2].mode).toBe('points');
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
