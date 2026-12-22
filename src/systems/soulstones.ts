import type { ContentDB } from '../data/content';
import { soulConfig, soulId } from '../data/content';
import type { ItemStack, StageDef, StatKey } from '../data/types';
import { STAT_KEYS } from '../data/types';
import type { Rng } from '../core/rng';
import type { OwnedHero, PlayerState } from './player';
import { addXp } from './progression';

/**
 * Soul stones (Zane, 2026-12-21). Every monster has an element and can drop a soul stone of that
 * colour: Fire red, Water blue, Earth green, Thunder yellow, Light white, Dark purple. Stronger
 * monsters drop bigger stones (Mote, Shard, Stone, Crystal, Heart). A stone can be Cracked (flawed),
 * Clear, or Radiant (enhanced, with a stat trait). Stones are infused into units for XP (double for
 * a matching element), sold to the guild for gold, or fed to the Blacksmith to raise forge mastery.
 */

/** Size of stone a monster of this level drops. */
export function soulTierFor(level: number, boss: boolean): number {
  const d = soulConfig.drops;
  const base = 1 + Math.floor((Math.max(1, level) - 1) / d.levelsPerTier);
  return Math.min(soulConfig.tiers.length, base + (boss ? d.bossTierBonus : 0));
}

/** Rolls soul stone drops for every monster in a cleared stage. */
export function rollSoulDrops(db: ContentDB, stage: StageDef, rng: Rng): ItemStack[] {
  const d = soulConfig.drops;
  const found = new Map<string, number>();
  for (const wave of stage.waves) {
    for (const e of wave.enemies) {
      const def = db.enemy(e.enemyId);
      if (rng() >= (def.boss ? d.bossChance : d.chance)) continue;
      const q = rng();
      const quality = q < d.cracked ? 'cracked' : q >= 1 - (def.boss ? d.bossRadiant : d.radiant) ? 'radiant' : 'clear';
      const trait = quality === 'radiant' ? STAT_KEYS[Math.floor(rng() * STAT_KEYS.length)] : undefined;
      const id = soulId(def.element, soulTierFor(e.level, def.boss), quality, trait);
      found.set(id, (found.get(id) ?? 0) + 1);
    }
  }
  return [...found].map(([itemId, qty]) => ({ itemId, qty }));
}

/** XP a unit gets from one stone: doubled when the stone matches the unit's element. */
export function soulXpFor(db: ContentDB, hero: Pick<OwnedHero, 'heroId'>, itemId: string): number {
  const s = db.item(itemId).soul;
  if (!s) return 0;
  return s.element === db.hero(hero.heroId).element ? s.xp * soulConfig.elementMatchXp : s.xp;
}

/** Trait bonuses a unit can hold: this share of its tier's max stats. Evolving makes room for more. */
export const INFUSE_CAP = 1.5;
export function infuseRoom(db: ContentDB, hero: OwnedHero, stat: StatKey): number {
  return Math.max(0, Math.round(db.heroTier(hero.heroId, hero.tier).maxStats[stat] * INFUSE_CAP) - (hero.infused?.[stat] ?? 0));
}

export interface InfuseResult { used: number; xp: number; levelsGained: number; traits: Partial<Record<StatKey, number>> }

/**
 * Infuses up to `count` stones into a unit. Stops at the tier's max level, except that radiant
 * stones can still be infused for their trait, up to INFUSE_CAP.
 */
export function infuseSoul(db: ContentDB, player: PlayerState, hero: OwnedHero, itemId: string, count = 1): InfuseResult {
  const s = db.item(itemId).soul;
  const out: InfuseResult = { used: 0, xp: 0, levelsGained: 0, traits: {} };
  if (!s) return out;
  const max = db.heroTier(hero.heroId, hero.tier).maxLevel;
  while (out.used < count && (player.inventory[itemId] ?? 0) > 0) {
    const atMax = hero.level >= max;
    const room = s.trait ? infuseRoom(db, hero, s.trait) : 0;
    if (atMax && !room) break;
    player.inventory[itemId]--;
    out.used++;
    if (!atMax) {
      const xp = soulXpFor(db, hero, itemId);
      out.xp += xp;
      out.levelsGained += addXp(db, hero, xp).levelsGained;
    }
    if (s.trait && room) {
      const amount = Math.min(room, s.traitAmount);
      hero.infused = { ...hero.infused, [s.trait]: (hero.infused?.[s.trait] ?? 0) + amount };
      out.traits[s.trait] = (out.traits[s.trait] ?? 0) + amount;
    }
  }
  return out;
}

/** Sells stones to the guild. Returns the gold earned. */
export function sellSouls(db: ContentDB, player: PlayerState, itemId: string, count: number): number {
  const s = db.item(itemId).soul;
  const n = Math.min(count, player.inventory[itemId] ?? 0);
  if (!s || n <= 0) return 0;
  player.inventory[itemId] -= n;
  const gold = s.gold * n;
  player.currencies.gold += gold;
  return gold;
}

/** Forge mastery: soul energy fed to the Blacksmith. Each level adds 5% to all equipped gear stats. */
export const SMITH_GEAR_BONUS = 0.05;
export const SMITH_MAX_LEVEL = 20;
export function smithXpToNext(level: number): number { return 20 + level * level * 15; }

/** Feeds stones to the Blacksmith. Returns mastery levels gained. */
export function temperSouls(db: ContentDB, player: PlayerState, itemId: string, count: number): number {
  const s = db.item(itemId).soul;
  const n = Math.min(count, player.inventory[itemId] ?? 0);
  if (!s || n <= 0) return 0;
  const sm = player.progress.smithing;
  if (sm.level >= SMITH_MAX_LEVEL) return 0;
  player.inventory[itemId] -= n;
  sm.xp += s.smith * n;
  let gained = 0;
  while (sm.level < SMITH_MAX_LEVEL && sm.xp >= smithXpToNext(sm.level)) { sm.xp -= smithXpToNext(sm.level); sm.level++; gained++; }
  if (sm.level >= SMITH_MAX_LEVEL) sm.xp = 0;
  return gained;
}

/** All soul stone stacks the player owns, biggest and best first. */
export function ownedSouls(db: ContentDB, player: PlayerState): { itemId: string; qty: number }[] {
  const rank = { radiant: 0, clear: 1, cracked: 2 } as const;
  return Object.entries(player.inventory)
    .filter(([id, n]) => n > 0 && db.items.get(id)?.soul)
    .map(([itemId, qty]) => ({ itemId, qty }))
    .sort((a, b) => {
      const x = db.item(a.itemId).soul!, y = db.item(b.itemId).soul!;
      return y.tier - x.tier || rank[x.quality] - rank[y.quality] || x.element.localeCompare(y.element);
    });
}
