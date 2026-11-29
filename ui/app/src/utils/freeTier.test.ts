import { describe, expect, it } from 'vitest';
import {
  alertTimingText,
  canDirectApply,
  canSeeFitScore,
  savedJobsRemaining,
  splitShortlist,
  tierAccess,
} from './freeTier';
import { FREE_TIER, type FreeTier } from '@design/brand';

const limits: FreeTier = {
  visibleMatches: 3,
  lockedPreview: 6,
  alertDelayHours: 48,
  savedJobsLimit: 10,
  directApply: false,
  fitScore: false,
};
const free = tierAccess('none', limits);
const paid = tierAccess('active', limits);
const items = Array.from({ length: 12 }, (_, i) => `m${i}`);

describe('tierAccess', () => {
  it('treats active, past_due and trial as paid; everything else as free', () => {
    for (const s of ['active', 'past_due', 'trial']) expect(tierAccess(s, limits).paid).toBe(true);
    for (const s of ['none', 'cancelled', 'pending', '', null, undefined])
      expect(tierAccess(s, limits).paid).toBe(false);
  });

  it('defaults to the shipped config (ui/data/free_tier.json)', () => {
    expect(tierAccess('none').limits).toEqual(FREE_TIER);
  });
});

describe('splitShortlist', () => {
  it('free: first N in full, the next M locked, the rest not shown', () => {
    const s = splitShortlist(items, free);
    expect(s.visible).toEqual(['m0', 'm1', 'm2']);
    expect(s.lockedCount).toBe(6);
    expect(s.hiddenCount).toBe(3);
  });

  it('free with fewer matches than the visible limit: all shown, nothing locked', () => {
    expect(splitShortlist(['a', 'b'], free)).toEqual({
      visible: ['a', 'b'],
      lockedCount: 0,
      hiddenCount: 0,
    });
  });

  it('free with a few extra matches: locks only what exists', () => {
    expect(splitShortlist(['a', 'b', 'c', 'd'], free)).toEqual({
      visible: ['a', 'b', 'c'],
      lockedCount: 1,
      hiddenCount: 0,
    });
  });

  it('empty list stays empty', () => {
    expect(splitShortlist([], free)).toEqual({ visible: [], lockedCount: 0, hiddenCount: 0 });
  });

  it('paid: everything visible, nothing locked', () => {
    expect(splitShortlist(items, paid)).toEqual({ visible: items, lockedCount: 0, hiddenCount: 0 });
  });

  it('config changes flow through (limits are not hard-coded)', () => {
    const s = splitShortlist(
      items,
      tierAccess('none', { ...limits, visibleMatches: 5, lockedPreview: 2 })
    );
    expect(s.visible).toHaveLength(5);
    expect(s.lockedCount).toBe(2);
    expect(s.hiddenCount).toBe(5);
  });

  it('a zero or negative limit never shows or locks a negative count', () => {
    const s = splitShortlist(
      items,
      tierAccess('none', { ...limits, visibleMatches: -1, lockedPreview: 0 })
    );
    expect(s.visible).toEqual([]);
    expect(s.lockedCount).toBe(0);
    expect(s.hiddenCount).toBe(12);
  });
});

describe('per-feature gates', () => {
  it('direct apply and fit score are paid-only unless the config allows them', () => {
    expect(canDirectApply(free)).toBe(false);
    expect(canDirectApply(paid)).toBe(true);
    expect(canDirectApply(tierAccess('none', { ...limits, directApply: true }))).toBe(true);
    expect(canSeeFitScore(free)).toBe(false);
    expect(canSeeFitScore(paid)).toBe(true);
  });

  it('saved-job allowance counts down for free users and never goes negative', () => {
    expect(savedJobsRemaining(0, free)).toBe(10);
    expect(savedJobsRemaining(9, free)).toBe(1);
    expect(savedJobsRemaining(10, free)).toBe(0);
    expect(savedJobsRemaining(14, free)).toBe(0);
    expect(savedJobsRemaining(500, paid)).toBeNull();
  });

  it('alert timing names the delay in days or hours', () => {
    expect(alertTimingText(free)).toMatch(/2 days after paid members/);
    expect(alertTimingText(tierAccess('none', { ...limits, alertDelayHours: 24 }))).toMatch(
      /1 day after/
    );
    expect(alertTimingText(tierAccess('none', { ...limits, alertDelayHours: 6 }))).toMatch(
      /6 hours after/
    );
    expect(alertTimingText(paid)).toMatch(/as soon as/);
  });
});
