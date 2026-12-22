import type { ContentDB } from '../data/content';
import type { StageDef } from '../data/types';
import type { Rng } from '../core/rng';
import type { PlayerState } from '../systems/player';
import { addXp } from '../systems/progression';
import { grantStageRewards, type StageRewards } from '../systems/rewards';
import { currentStage } from '../systems/story';
import { allCamps, type AreaDef } from './area';

/** What the area pays, worked out from the quest the player is on, so it fits any save. */
export interface Pay { killGold: number; killXp: number; campXp: number; bossXp: number; chestGold: number; secretGold: number }

export function payFor(area: AreaDef, quest: StageDef): Pay {
  const foes = [...allCamps(area), ...area.packs].reduce((n, c) => n + c.foes.length, 0);
  const { gold, heroXp } = quest.rewards;
  return { killGold: Math.ceil((gold * area.pay.killsGold) / foes), killXp: Math.ceil((heroXp * area.pay.killsXp) / foes), campXp: Math.round(heroXp * area.pay.campXp), bossXp: Math.round(heroXp * area.pay.bossXp), chestGold: Math.round(gold * area.pay.chestGold), secretGold: Math.round(gold * area.pay.secretGold) };
}

/** Things picked up since the last save. Charge orbs are used up in the fight and never end up here. */
export interface Loot { gold: number; xp: number; items: Record<string, number> }
export const emptyLoot = (): Loot => ({ gold: 0, xp: 0, items: {} });

/** Puts picked up loot and XP in the save. */
export function bank(db: ContentDB, p: PlayerState, loot: Loot, teamUids: string[]) {
  p.currencies.gold += loot.gold;
  for (const [id, n] of Object.entries(loot.items)) p.inventory[id] = (p.inventory[id] ?? 0) + n;
  for (const u of p.heroes) if (teamUids.includes(u.uid)) addXp(db, u, loot.xp);
}

/**
 * Clearing a camp pays like a small quest through the same rules: soul orbs, soul stones and the chance that a
 * beaten enemy joins. Unit XP is left out here because the running game adds it (see Roam.addXp).
 */
export function grantCampSpoils(db: ContentDB, p: PlayerState, area: AreaDef, camp: number, rng: Rng): StageRewards {
  const quest = currentStage(db, p);
  const def = allCamps(area)[camp], boss = camp === area.camps.length;
  const level = quest.waves[0].enemies[0].level;
  const stage: StageDef = {
    ...quest, id: `roam_${area.id}_${def.id}`, name: def.name, order: 1, energyCost: 0, requires: null,
    waves: [{ enemies: def.foes.map((enemyId) => ({ enemyId, level })) }],
    rewards: {
      gold: Math.round(quest.rewards.gold * (boss ? area.pay.bossGold : area.pay.campGold)), heroXp: 0,
      drops: boss ? area.bossDrops : area.campDrops,
      firstClear: boss ? area.bossFirstClear : { gems: 0, items: [] },
    },
  };
  return grantStageRewards(db, p, stage, [], rng);
}
