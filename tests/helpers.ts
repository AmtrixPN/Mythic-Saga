import { content } from '../src/data/content';
import { Battle } from '../src/combat/battle';
import { createRng } from '../src/core/rng';
import type { OwnedHero } from '../src/systems/player';
import type { TierNumber } from '../src/data/types';

export const db = content;

export function hero(heroId: string, tier: TierNumber, level: number, uid = `${heroId}_${tier}`): OwnedHero {
  return { uid, heroId, tier, level, xp: 0, obtainedAt: 0 };
}

/** Runs a full auto-battle; returns the result and turn count. */
export function simulate(team: OwnedHero[], stageId: string, seed = 1, maxTurns = 60) {
  const battle = new Battle(db, team, db.stage(stageId), createRng(seed));
  battle.start();
  while (battle.phase === 'player' && battle.turn <= maxTurns) {
    battle.autoTurn();
    if (battle.phase === 'player') battle.endTurn();
  }
  return { result: battle.phase, turns: battle.turn, battle };
}

export function winRate(team: OwnedHero[], stageId: string, runs = 40) {
  let wins = 0;
  for (let s = 1; s <= runs; s++) if (simulate(team, stageId, s).result === 'victory') wins++;
  return wins / runs;
}
