import type { ContentDB } from '../data/content';
import type { ItemStack, StageDef } from '../data/types';
import type { Rng } from '../core/rng';
import type { PlayerState } from './player';
import { addXp } from './progression';
import { grantRecruitDrops, questOrbs, type RecruitDrop } from './recruits';
import { rollSoulDrops } from './soulstones';

export interface StageRewards {
  gold: number;
  gems: number;
  heroXp: number;
  items: ItemStack[];
  /** Soul stones dropped by the monsters (already in `items`). */
  souls: ItemStack[];
  /** Soul orbs earned (already added). */
  orbs: number;
  /** Beaten enemies that joined the player. */
  recruits: RecruitDrop[];
  firstClear: boolean;
  levelUps: { uid: string; levelsGained: number }[];
}

/** Rolls and applies the rewards for clearing a stage with the given team. */
/** `boost` adds booster bonuses, e.g. { gold: 0.5 } for +50% gold. */
export function grantStageRewards(db: ContentDB, player: PlayerState, stage: StageDef, teamUids: string[], rng: Rng, boost: { gold?: number; xp?: number } = {}): StageRewards {
  const gold = Math.round(stage.rewards.gold * (1 + (boost.gold ?? 0)));
  const heroXp = Math.round(stage.rewards.heroXp * (1 + (boost.xp ?? 0)));
  const firstClear = !player.progress.clearedStages.includes(stage.id);
  const items: ItemStack[] = [];
  for (const d of stage.rewards.drops) if (rng() < d.chance) items.push({ itemId: d.itemId, qty: d.qty });
  if (firstClear) items.push(...stage.rewards.firstClear.items);
  const gems = firstClear ? stage.rewards.firstClear.gems : 0;
  const souls = rollSoulDrops(db, stage, rng);
  items.push(...souls);

  player.currencies.gold += gold;
  player.currencies.gems += gems;
  const orbs = questOrbs(db, stage);
  player.currencies.orbs += orbs;
  for (const it of items) player.inventory[it.itemId] = (player.inventory[it.itemId] ?? 0) + it.qty;
  if (firstClear) player.progress.clearedStages.push(stage.id);

  const levelUps = teamUids.flatMap((uid) => {
    const hero = player.heroes.find((h) => h.uid === uid);
    return hero ? [{ uid, ...addXp(db, hero, heroXp) }] : [];
  });
  const recruits = grantRecruitDrops(db, player, stage, rng);
  return { gold, gems, heroXp, items, souls, orbs, recruits, firstClear, levelUps };
}

export function isStageUnlocked(player: PlayerState, stage: StageDef): boolean {
  return !stage.requires || player.progress.clearedStages.includes(stage.requires);
}

/** Battle items the player brings into a quest: up to this many of each kind. */
export const ITEM_CARRY_MAX = 5;
/** Boosters that can be equipped for one run. */
export const BOOSTER_SLOTS = 2;
