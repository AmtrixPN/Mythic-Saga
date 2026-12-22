import type { ContentDB } from '../data/content';
import type { BuildingDef, BuildingLevelDef, ItemStack } from '../data/types';
import type { PlayerState } from './player';

/**
 * Village: buildings with levels, passive producers and upgrade costs. Pure functions over
 * PlayerState; `now` is passed in so timers are testable and could be checked server-side.
 */
export const DEFAULT_CAP_HOURS = 6;

export function buildingLevel(p: PlayerState, id: string): number {
  return p.village.buildings[id]?.level ?? 0;
}

export function levelDef(b: BuildingDef, level: number): BuildingLevelDef | undefined {
  return b.levels[level - 1];
}

export function townHallLevel(p: PlayerState) { return buildingLevel(p, 'town_hall'); }

/** Hours of producer output kept while the player is away. */
export function capHours(db: ContentDB, p: PlayerState): number {
  const lvl = buildingLevel(p, 'storehouse');
  const b = db.buildings.get('storehouse');
  return (b && lvl ? levelDef(b, lvl)?.capHours : undefined) ?? DEFAULT_CAP_HOURS;
}

export function expeditionSlots(db: ContentDB, p: PlayerState): number {
  const lvl = buildingLevel(p, 'expedition_hall');
  return lvl ? levelDef(db.building('expedition_hall'), lvl)?.slots ?? 1 : 0;
}

/** Output waiting to be collected from a producer. */
export function pendingOutput(db: ContentDB, p: PlayerState, id: string, now: number): { amount: number; cap: number; rate: number; full: boolean } {
  const b = db.building(id);
  const st = p.village.buildings[id];
  const rate = st?.level ? levelDef(b, st.level)?.rate ?? 0 : 0;
  if (b.kind !== 'producer' || !st?.level || !rate) return { amount: 0, cap: 0, rate: 0, full: false };
  const cap = Math.floor(rate * capHours(db, p));
  const hours = Math.max(0, now - st.collectedAt) / 3_600_000;
  const amount = Math.min(cap, Math.floor(rate * hours));
  return { amount, cap, rate, full: amount >= cap };
}

export function collect(db: ContentDB, p: PlayerState, id: string, now: number): number {
  const { amount, full, rate } = pendingOutput(db, p, id, now);
  if (amount <= 0) return 0;
  const b = db.building(id);
  const st = p.village.buildings[id];
  if (b.produces === 'gold') p.currencies.gold += amount;
  else if (b.produces) p.inventory[b.produces] = (p.inventory[b.produces] ?? 0) + amount;
  // Keep the fractional remainder so frequent collecting never loses output.
  st.collectedAt = full ? now : st.collectedAt + Math.round((amount / rate) * 3_600_000);
  return amount;
}

export function collectAll(db: ContentDB, p: PlayerState, now: number): Record<string, number> {
  const out: Record<string, number> = {};
  for (const b of db.buildings.values()) {
    if (b.kind !== 'producer') continue;
    const n = collect(db, p, b.id, now);
    if (n > 0) out[b.produces!] = (out[b.produces!] ?? 0) + n;
  }
  return out;
}

export type UpgradeCheck =
  | { ok: true; next: BuildingLevelDef }
  | { ok: false; reason: 'max_level' | 'town_hall' | 'gold' | 'materials'; next?: BuildingLevelDef; missing?: { itemId: string; have: number; need: number }[] };

export function missingItems(p: PlayerState, items: ItemStack[]) {
  return items.map((m) => ({ itemId: m.itemId, have: p.inventory[m.itemId] ?? 0, need: m.qty })).filter((m) => m.have < m.need);
}

export function canUpgrade(db: ContentDB, p: PlayerState, id: string): UpgradeCheck {
  const b = db.building(id);
  const next = levelDef(b, buildingLevel(p, id) + 1);
  if (!next) return { ok: false, reason: 'max_level' };
  if (id !== 'town_hall' && next.townHall > townHallLevel(p)) return { ok: false, reason: 'town_hall', next };
  if (p.currencies.gold < next.cost.gold) return { ok: false, reason: 'gold', next };
  const missing = missingItems(p, next.cost.items);
  if (missing.length) return { ok: false, reason: 'materials', next, missing };
  return { ok: true, next };
}

/** Builds (level 0 to 1) or upgrades a building, paying its cost. Upgrades are instant in the slice. */
export function upgrade(db: ContentDB, p: PlayerState, id: string, now: number): UpgradeCheck {
  const check = canUpgrade(db, p, id);
  if (!check.ok) return check;
  // Bank producer output at the old rate before the rate changes.
  if (db.building(id).kind === 'producer') collect(db, p, id, now);
  p.currencies.gold -= check.next.cost.gold;
  for (const m of check.next.cost.items) p.inventory[m.itemId] -= m.qty;
  const st = p.village.buildings[id] ?? { level: 0, collectedAt: now };
  if (st.level === 0) st.collectedAt = now;
  st.level = check.next.level;
  p.village.buildings[id] = st;
  return check;
}
