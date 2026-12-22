import type { SummonResult } from './gacha';

/**
 * Pure rules for the summoning ceremony: which colours the gate shows and how long each reveal
 * lasts. The gate only announces results that were already rolled and saved, so its hint is honest.
 */
export type Omen = 'common' | 'rare' | 'mythic';

/** A tier's omen, relative to the best tier the banner can give. */
export function omenFor(tier: number, topTier: number): Omen {
  if (tier >= topTier && topTier > 1) return 'mythic';
  return tier >= 2 ? 'rare' : 'common';
}

/** Colours the sealed gate steps through before it opens. The last one is the best result's omen. */
export function gateOmens(tiers: number[], topTier: number): Omen[] {
  const steps: Omen[] = ['common', 'rare', 'mythic'];
  const best = omenFor(Math.max(1, ...tiers), topTier);
  return steps.slice(0, steps.indexOf(best) + 1);
}

/** Full reveals are kept for the moments that matter; the rest of a x10 goes by quickly. */
export function revealStyle(result: Pick<SummonResult, 'tier' | 'outcome'>, count: number, topTier: number): 'full' | 'quick' {
  return count === 1 || result.outcome === 'new' || omenFor(result.tier, topTier) === 'mythic' ? 'full' : 'quick';
}
