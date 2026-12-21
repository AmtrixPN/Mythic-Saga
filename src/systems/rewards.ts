import type { ContentDB } from '../data/content';
import type { ItemStack, StageDef } from '../data/types';
import type { Rng } from '../core/rng';
import type { PlayerState } from './player';
import { addXp } from './progression';

export interface StageRewards {
  gold: number;
  gems: number;
  heroXp: number;
  items: ItemStack[];
  firstClear: boolean;
  levelUps: { uid: string; levelsGained: number }[];
}

/** Rolls and applies the rewards for clearing a stage with the given team. */
export function grantStageRewards(db: ContentDB, player: PlayerState, stage: StageDef, teamUids: string[], rng: Rng): StageRewards {
  const firstClear = !player.progress.clearedStages.includes(stage.id);
  const items: ItemStack[] = [];
  for (const d of stage.rewards.drops) if (rng() < d.chance) items.push({ itemId: d.itemId, qty: d.qty });
  if (firstClear) items.push(...stage.rewards.firstClear.items);
  const gems = firstClear ? stage.rewards.firstClear.gems : 0;

  player.currencies.gold += stage.rewards.gold;
  player.currencies.gems += gems;
  for (const it of items) player.inventory[it.itemId] = (player.inventory[it.itemId] ?? 0) + it.qty;
  if (firstClear) player.progress.clearedStages.push(stage.id);

  const levelUps = teamUids.flatMap((uid) => {
    const hero = player.heroes.find((h) => h.uid === uid);
    return hero ? [{ uid, ...addXp(db, hero, stage.rewards.heroXp) }] : [];
  });
  return { gold: stage.rewards.gold, gems, heroXp: stage.rewards.heroXp, items, firstClear, levelUps };
}

export function isStageUnlocked(player: PlayerState, stage: StageDef): boolean {
  return !stage.requires || player.progress.clearedStages.includes(stage.requires);
}
