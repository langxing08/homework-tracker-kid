import { describe, it, expect } from 'vitest';
import { planOf } from './workspace-context';

describe('planOf expiry semantics (money guard)', () => {
  it('paid sub active + period in future -> paid tier', () => {
    expect(planOf('2020-01-01', 'plus', true)).toBe('plus');
  });
  it('trial future, no sub -> basic', () => {
    expect(planOf(new Date(Date.now() + 864e5).toISOString(), null, false)).toBe('basic');
  });
  it('trial expired, no sub -> free', () => {
    expect(planOf('2020-01-01', null, false)).toBe('free');
  });
});
