import { describe, expect, it } from 'vitest';
import { planOf } from './workspace-context';

/**
 * Owner rule (2026-09-23): trial expired + no active subscription = READ-ONLY free.
 * No permanent free tier. Subscribed users keep write access through their period,
 * including cancel_at_period_end until current_period_end passes.
 */
describe('planOf — read-only derivation', () => {
  const future = new Date(Date.now() + 86_400_000).toISOString();
  const past = new Date(Date.now() - 86_400_000).toISOString();

  it('active trial -> basic (writable)', () => {
    expect(planOf(future, null, false)).toBe('basic');
  });

  it('expired trial, no subscription -> free (read-only)', () => {
    expect(planOf(past, null, false)).toBe('free');
  });

  it('active subscription overrides expired trial -> tier (writable)', () => {
    expect(planOf(past, 'basic', true)).toBe('basic');
    expect(planOf(past, 'plus', true)).toBe('plus');
  });

  it('cancel_at_period_end still counts while period active (writable)', () => {
    // subscriptionActive=true comes from the JOIN over status IN ('active','cancel_at_period_end')
    expect(planOf(past, 'plus', true)).toBe('plus');
  });

  it('unknown subscription tier with expired trial falls back to free (read-only)', () => {
    expect(planOf(past, 'unknown', true)).toBe('free');
  });

  it('subscription does not extend an unexpired trial downgrade path (trial counts as basic)', () => {
    expect(planOf(future, null, false)).toBe('basic');
  });
});
