import { describe, expect, it } from 'vitest';
import { gateOmens, omenFor, revealStyle } from '../src/systems/summonShow';

describe('summoning ceremony rules', () => {
  it('matches the omen to the tier', () => {
    expect([1, 2, 3].map((t) => omenFor(t, 3))).toEqual(['common', 'rare', 'mythic']);
    expect(omenFor(1, 1)).toBe('common');
  });
  it('ends the gate on the best result, never higher', () => {
    expect(gateOmens([1, 1], 3)).toEqual(['common']);
    expect(gateOmens([1, 2, 1], 3)).toEqual(['common', 'rare']);
    expect(gateOmens([1, 3, 2], 3)).toEqual(['common', 'rare', 'mythic']);
  });
  it('gives full reveals to single summons, new units and the top tier', () => {
    expect(revealStyle({ tier: 1, outcome: 'duplicate' }, 1, 3)).toBe('full');
    expect(revealStyle({ tier: 1, outcome: 'new' }, 10, 3)).toBe('full');
    expect(revealStyle({ tier: 3, outcome: 'duplicate' }, 10, 3)).toBe('full');
    expect(revealStyle({ tier: 2, outcome: 'upgrade' }, 10, 3)).toBe('quick');
  });
});
