/**
 * Energy: quests cost energy, which refills over time (also while the game is closed).
 * Stored as a value plus the time it was last settled, so no timer has to run.
 */
import type { PlayerState } from './player';

export const ENERGY_BASE_MAX = 30;
/** Minutes to refill one point. */
export const ENERGY_REGEN_MIN = 3;
const REGEN_MS = ENERGY_REGEN_MIN * 60_000;

/** Max energy grows by 2 per summoner level. */
export function maxEnergy(player: PlayerState): number {
  return ENERGY_BASE_MAX + 2 * ((player.progress?.summonerLevel ?? 1) - 1);
}

/** Current energy. Regeneration stops at the cap; refills (gems, rewards) can go above it. */
export function currentEnergy(player: PlayerState, now = Date.now()): number {
  const { value, at } = player.energy;
  const max = maxEnergy(player);
  if (value >= max) return value;
  return Math.min(max, value + Math.floor(Math.max(0, now - at) / REGEN_MS));
}

/** Milliseconds until the next point, or 0 when full. */
export function nextEnergyIn(player: PlayerState, now = Date.now()): number {
  if (currentEnergy(player, now) >= maxEnergy(player)) return 0;
  return REGEN_MS - (Math.max(0, now - player.energy.at) % REGEN_MS);
}

/** Folds elapsed regeneration into the stored value, keeping the partial progress toward the next point. */
function settle(player: PlayerState, now: number) {
  const max = maxEnergy(player);
  const { value, at } = player.energy;
  if (value >= max) { player.energy = { value, at: now }; return; }
  const gained = Math.floor(Math.max(0, now - at) / REGEN_MS);
  const next = Math.min(max, value + gained);
  player.energy = { value: next, at: next >= max ? now : at + gained * REGEN_MS };
}

export function spendEnergy(player: PlayerState, cost: number, now = Date.now()): boolean {
  settle(player, now);
  if (player.energy.value < cost) return false;
  player.energy.value -= cost;
  return true;
}

export function addEnergy(player: PlayerState, amount: number, now = Date.now()) {
  settle(player, now);
  player.energy.value += amount;
}
