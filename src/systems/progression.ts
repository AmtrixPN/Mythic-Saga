import type { ContentDB } from '../data/content';
import type { Stats, TierNumber } from '../data/types';
import { STAT_KEYS } from '../data/types';
import type { OwnedHero, PlayerState } from './player';
import { gearBonus } from './crafting';

/**
 * XP cost of each tier. Tiers 1-3 are quick; from tier 4 on, one tier is about one act of the campaign,
 * matched to the bigger soul stones and quest XP found there (see tools/balance).
 */
const TIER_XP = [1, 1.3, 3, 8, 20, 50, 80, 300];

/** XP needed to go from `level` to `level + 1` in a given tier. */
export function xpToNext(level: number, tier: number): number {
  return Math.round(30 * Math.pow(level, 1.35) * (TIER_XP[tier - 1] ?? 1));
}

/**
 * Stats for a hero at its current tier and level: linear from baseStats (Lv1) to maxStats (max Lv),
 * plus flat bonuses from equipped gear (scaled by forge mastery) and infused soul stone traits.
 */
export function heroStats(db: ContentDB, hero: Pick<OwnedHero, 'heroId' | 'tier' | 'level' | 'gear' | 'infused'>, smithLevel = 1): Stats {
  const t = db.heroTier(hero.heroId, hero.tier);
  const f = t.maxLevel <= 1 ? 1 : (hero.level - 1) / (t.maxLevel - 1);
  const bonus = gearBonus(db, hero, smithLevel);
  const out = {} as Stats;
  for (const k of STAT_KEYS) out[k] = Math.round(t.baseStats[k] + (t.maxStats[k] - t.baseStats[k]) * f) + bonus[k] + (hero.infused?.[k] ?? 0);
  return out;
}

/** Adds XP, levelling up until the tier's max level. Excess XP at max level is discarded. */
export function addXp(db: ContentDB, hero: OwnedHero, amount: number): { levelsGained: number } {
  const max = db.heroTier(hero.heroId, hero.tier).maxLevel;
  let levelsGained = 0;
  hero.xp += Math.max(0, Math.floor(amount));
  while (hero.level < max && hero.xp >= xpToNext(hero.level, hero.tier)) {
    hero.xp -= xpToNext(hero.level, hero.tier);
    hero.level++;
    levelsGained++;
  }
  if (hero.level >= max) hero.xp = 0;
  return { levelsGained };
}

/** A unit's final tier: 8 for heroes, fewer for recruits. */
export const maxTier = (db: ContentDB, heroId: string) => db.hero(heroId).tiers.length;

export type EvolveCheck =
  | { ok: true }
  | { ok: false; reason: 'max_tier' | 'level' | 'gold' | 'orbs' | 'materials'; missing?: { itemId: string; have: number; need: number }[] };

export function canEvolve(db: ContentDB, player: PlayerState, hero: OwnedHero): EvolveCheck {
  if (hero.tier >= maxTier(db, hero.heroId)) return { ok: false, reason: 'max_tier' };
  const t = db.heroTier(hero.heroId, hero.tier);
  const cost = t.evolution!;
  if (hero.level < t.maxLevel) return { ok: false, reason: 'level' };
  if (player.currencies.gold < cost.gold) return { ok: false, reason: 'gold' };
  if (player.currencies.orbs < (cost.orbs ?? 0)) return { ok: false, reason: 'orbs' };
  const missing = cost.materials
    .map((m) => ({ itemId: m.itemId, have: player.inventory[m.itemId] ?? 0, need: m.qty }))
    .filter((m) => m.have < m.need);
  if (missing.length) return { ok: false, reason: 'materials', missing };
  return { ok: true };
}

/** Spends the cost and moves the hero to the next tier at level 1. */
export function evolve(db: ContentDB, player: PlayerState, hero: OwnedHero): EvolveCheck {
  const check = canEvolve(db, player, hero);
  if (!check.ok) return check;
  const cost = db.heroTier(hero.heroId, hero.tier).evolution!;
  player.currencies.gold -= cost.gold;
  player.currencies.orbs -= cost.orbs ?? 0;
  for (const m of cost.materials) player.inventory[m.itemId] -= m.qty;
  hero.tier = (hero.tier + 1) as TierNumber;
  hero.level = 1;
  hero.xp = 0;
  return check;
}

/** Uses XP consumables on a hero. Returns how many were consumed. */
export function useTomes(db: ContentDB, player: PlayerState, hero: OwnedHero, itemId: string, count: number): number {
  const item = db.item(itemId);
  if (!item.xp) return 0;
  const max = db.heroTier(hero.heroId, hero.tier).maxLevel;
  let used = 0;
  while (used < count && (player.inventory[itemId] ?? 0) > 0 && hero.level < max) {
    player.inventory[itemId]--;
    addXp(db, hero, item.xp);
    used++;
  }
  return used;
}
