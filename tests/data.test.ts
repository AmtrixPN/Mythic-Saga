import { describe, expect, it } from 'vitest';
import { db } from './helpers';
import { STAT_KEYS, TIER_COUNT } from '../src/data/types';

describe('content data', () => {
  it('passes cross-reference validation', () => {
    expect(db.validate()).toEqual([]);
  });

  it('has the first hero with 8 tiers and companions from tier 6', () => {
    const a = db.hero('aurelle');
    expect(a.tiers).toHaveLength(TIER_COUNT);
    expect(a.tiers[4].companions).toEqual([]);
    expect(a.tiers[5].companions).toEqual(['thornfang']);
    expect(a.tiers[7].companions).toEqual(['thornfang', 'bramblehorn']);
  });

  it('never lets stats drop when a hero evolves', () => {
    for (const h of db.heroes.values()) {
      for (let i = 1; i < h.tiers.length; i++) {
        for (const k of STAT_KEYS) expect(h.tiers[i].baseStats[k]).toBeGreaterThanOrEqual(h.tiers[i - 1].baseStats[k]);
      }
    }
  });

  it('has one hero for every element in the starter roster', () => {
    const elements = new Set([...db.heroes.values()].map((h) => h.element));
    expect(elements.size).toBe(6);
  });
});
