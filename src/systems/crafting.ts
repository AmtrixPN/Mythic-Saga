import type { ContentDB } from '../data/content';
import { STAT_KEYS, type GearSlot, type Stats } from '../data/types';
import type { OwnedHero, PlayerState } from './player';
import { buildingLevel, missingItems } from './village';

/** Blacksmith crafting and equipping. Gear is counted per id; equipped copies are part of the count. */

export function equippedCount(p: PlayerState, gearId: string): number {
  return p.heroes.reduce((n, h) => n + Object.values(h.gear ?? {}).filter((g) => g === gearId).length, 0);
}

export function availableGear(p: PlayerState, gearId: string): number {
  return (p.gear[gearId] ?? 0) - equippedCount(p, gearId);
}

export type CraftCheck = { ok: true } | { ok: false; reason: 'blacksmith' | 'gold' | 'materials'; missing?: { itemId: string; have: number; need: number }[] };

export function canCraft(db: ContentDB, p: PlayerState, gearId: string): CraftCheck {
  const g = db.gear(gearId);
  if (buildingLevel(p, 'blacksmith') < g.blacksmith) return { ok: false, reason: 'blacksmith' };
  if (p.currencies.gold < g.recipe.gold) return { ok: false, reason: 'gold' };
  const missing = missingItems(p, g.recipe.items);
  if (missing.length) return { ok: false, reason: 'materials', missing };
  return { ok: true };
}

export function craft(db: ContentDB, p: PlayerState, gearId: string): CraftCheck {
  const check = canCraft(db, p, gearId);
  if (!check.ok) return check;
  const g = db.gear(gearId);
  p.currencies.gold -= g.recipe.gold;
  for (const m of g.recipe.items) p.inventory[m.itemId] -= m.qty;
  p.gear[gearId] = (p.gear[gearId] ?? 0) + 1;
  return check;
}

export function equip(db: ContentDB, p: PlayerState, hero: OwnedHero, gearId: string): boolean {
  const g = db.gear(gearId);
  if (hero.gear?.[g.slot] === gearId) return true;
  if (availableGear(p, gearId) <= 0) return false;
  hero.gear = { ...hero.gear, [g.slot]: gearId };
  return true;
}

export function unequip(hero: OwnedHero, slot: GearSlot) {
  if (!hero.gear) return;
  const { [slot]: _removed, ...rest } = hero.gear;
  hero.gear = rest;
}

/** Flat stat bonus from everything a unit has equipped. */
export function gearBonus(db: ContentDB, hero: Pick<OwnedHero, 'gear'>, smithLevel = 1): Stats {
  const out: Stats = { hp: 0, atk: 0, def: 0, rec: 0 };
  const mult = 1 + 0.05 * (Math.max(1, smithLevel) - 1); // forge mastery (soul stones)
  for (const id of Object.values(hero.gear ?? {})) {
    const g = id ? db.equipment.get(id) : undefined;
    if (!g) continue;
    for (const k of STAT_KEYS) out[k] += Math.round((g.stats[k] ?? 0) * mult);
  }
  return out;
}
