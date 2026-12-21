import type { TierNumber } from '../data/types';

/** A hero the player owns. `uid` is unique per copy; `heroId` points at data/heroes. */
export interface OwnedHero {
  uid: string;
  heroId: string;
  tier: TierNumber;
  level: number;
  xp: number;
  obtainedAt: number;
}

export interface PlayerState {
  profile: { id: string; name: string; createdAt: number };
  currencies: { gems: number; gold: number };
  heroes: OwnedHero[];
  /** Up to 5 hero uids. The first is the leader. */
  team: string[];
  inventory: Record<string, number>;
  progress: { clearedStages: string[] };
  summon: { pity: Record<string, number>; totalPulls: number };
  settings: { battleSpeed: 1 | 2; autoBattle: boolean };
}

export const TEAM_SIZE = 5;

let uidCounter = 0;
export function makeUid(prefix = 'h'): string {
  uidCounter = (uidCounter + 1) % 1e6;
  return `${prefix}_${Date.now().toString(36)}_${uidCounter.toString(36)}_${Math.floor(Math.random() * 1e6).toString(36)}`;
}

export function newPlayer(name = 'Summoner'): PlayerState {
  const starter: OwnedHero = { uid: makeUid(), heroId: 'aurelle', tier: 1, level: 1, xp: 0, obtainedAt: Date.now() };
  return {
    profile: { id: makeUid('p'), name, createdAt: Date.now() },
    currencies: { gems: 500, gold: 2000 },
    heroes: [starter],
    team: [starter.uid],
    inventory: { tome_minor: 5, sigil_earth: 3 },
    progress: { clearedStages: [] },
    summon: { pity: {}, totalPulls: 0 },
    settings: { battleSpeed: 1, autoBattle: false },
  };
}
