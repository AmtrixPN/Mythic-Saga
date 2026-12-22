/**
 * Summoner (account) level. Quests give summoner XP equal to 10x their energy cost.
 * Each level raises max energy and refills it, like most hero-collecting RPGs.
 */
import type { PlayerState } from './player';
import { addEnergy, currentEnergy, maxEnergy } from './energy';

export const XP_PER_ENERGY = 10;

export function xpToNext(level: number): number {
  return 50 + level * 30;
}

/** Adds summoner XP and returns how many levels were gained. Level-ups refill energy. */
export function addSummonerXp(player: PlayerState, xp: number, now = Date.now()): number {
  let gained = 0;
  player.progress.summonerXp = (player.progress.summonerXp ?? 0) + xp;
  player.progress.summonerLevel = player.progress.summonerLevel ?? 1;
  while (player.progress.summonerXp >= xpToNext(player.progress.summonerLevel)) {
    player.progress.summonerXp -= xpToNext(player.progress.summonerLevel);
    player.progress.summonerLevel++;
    gained++;
  }
  if (gained) {
    const missing = maxEnergy(player) - currentEnergy(player, now);
    if (missing > 0) addEnergy(player, missing, now);
  }
  return gained;
}
