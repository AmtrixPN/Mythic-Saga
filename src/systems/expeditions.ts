import type { ContentDB } from '../data/content';
import type { Rng } from '../core/rng';
import type { ItemStack } from '../data/types';
import { makeUid, type ActiveExpedition, type PlayerState } from './player';
import { expeditionSlots } from './village';

/**
 * Resource gathering: send one owned unit on a timed expedition, then claim the haul once.
 * Units on expeditions can still fight (decided for the slice; easy to change here).
 */
export const AFFINITY_BONUS = 0.5;
export const TIER_BONUS = 0.1;

export function isUnlocked(db: ContentDB, p: PlayerState, expeditionId: string): boolean {
  const e = db.expedition(expeditionId);
  return !e.requiresStage || p.progress.clearedStages.includes(e.requiresStage);
}

export function busyUnits(p: PlayerState): Set<string> {
  return new Set(p.expeditions.active.map((a) => a.unitUid));
}

/** Yield multiplier for a unit: element affinity and evolution tier both help. */
export function yieldMultiplier(db: ContentDB, p: PlayerState, expeditionId: string, unitUid: string): number {
  const unit = p.heroes.find((x) => x.uid === unitUid);
  if (!unit) return 1;
  const e = db.expedition(expeditionId);
  const affinity = db.hero(unit.heroId).element === e.affinity ? AFFINITY_BONUS : 0;
  return 1 + affinity + TIER_BONUS * (unit.tier - 1);
}

export type StartResult = { ok: true; active: ActiveExpedition } | { ok: false; reason: 'locked' | 'no_slot' | 'busy' | 'no_unit' };

export function startExpedition(db: ContentDB, p: PlayerState, expeditionId: string, unitUid: string, now: number): StartResult {
  if (!isUnlocked(db, p, expeditionId)) return { ok: false, reason: 'locked' };
  if (!p.heroes.some((x) => x.uid === unitUid)) return { ok: false, reason: 'no_unit' };
  if (busyUnits(p).has(unitUid)) return { ok: false, reason: 'busy' };
  if (p.expeditions.active.length >= expeditionSlots(db, p)) return { ok: false, reason: 'no_slot' };
  const e = db.expedition(expeditionId);
  const active: ActiveExpedition = { id: makeUid('x'), expeditionId, unitUid, startedAt: now, endsAt: now + e.minutes * 60_000 };
  p.expeditions.active.push(active);
  return { ok: true, active };
}

export interface ExpeditionHaul { gold: number; items: ItemStack[]; rare: boolean }

/** Claims a finished expedition exactly once. Returns null if it is not finished or not found. */
export function claimExpedition(db: ContentDB, p: PlayerState, activeId: string, now: number, rng: Rng): ExpeditionHaul | null {
  const i = p.expeditions.active.findIndex((a) => a.id === activeId);
  if (i < 0) return null;
  const a = p.expeditions.active[i];
  if (now < a.endsAt) return null;
  const e = db.expedition(a.expeditionId);
  const mult = yieldMultiplier(db, p, a.expeditionId, a.unitUid);
  const items: ItemStack[] = e.rewards.items.map((r) => ({ itemId: r.itemId, qty: Math.round((r.min + Math.floor(rng() * (r.max - r.min + 1))) * mult) }));
  const rareChance = e.rewards.rare ? Math.min(1, e.rewards.rare.chance * mult) : 0;
  const rare = !!e.rewards.rare && rng() < rareChance;
  if (rare) items.push({ itemId: e.rewards.rare!.itemId, qty: e.rewards.rare!.qty });
  const gold = Math.round(e.rewards.gold * mult);
  p.currencies.gold += gold;
  for (const it of items) p.inventory[it.itemId] = (p.inventory[it.itemId] ?? 0) + it.qty;
  p.expeditions.active.splice(i, 1);
  p.expeditions.completed++;
  return { gold, items, rare };
}

/** Recalls a unit early. Nothing is gathered. */
export function recallExpedition(p: PlayerState, activeId: string): boolean {
  const before = p.expeditions.active.length;
  p.expeditions.active = p.expeditions.active.filter((a) => a.id !== activeId);
  return p.expeditions.active.length < before;
}
