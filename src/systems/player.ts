import { recruitConfig } from '../data/content';
import type { GearSlot, StatKey, TierNumber } from '../data/types';

/** A hero the player owns. `uid` is unique per copy; `heroId` points at data/heroes. */
export interface OwnedHero {
  uid: string;
  heroId: string;
  tier: TierNumber;
  level: number;
  xp: number;
  obtainedAt: number;
  /** Equipped gear ids by slot. */
  gear?: Partial<Record<GearSlot, string>>;
  /** Permanent stat bonuses from infused radiant soul stones. */
  infused?: Partial<Record<StatKey, number>>;
  /** Protected from being fed or disenchanted. */
  locked?: boolean;
}

export interface BuildingState { level: number; /** Producers: last time output was collected (ms). */ collectedAt: number }

export interface ActiveExpedition { id: string; expeditionId: string; unitUid: string; startedAt: number; endsAt: number }

export interface PlayerState {
  profile: { id: string; name: string; createdAt: number };
  currencies: { gems: number; gold: number; /** Soul orbs: from quests and disenchanting; evolve recruits, expand storage. */ orbs: number };
  /** How many recruited enemies fit in storage. Heroes do not take up room. */
  storage: { capacity: number };
  heroes: OwnedHero[];
  /** Up to 5 hero uids. The first is the leader. */
  team: string[];
  inventory: Record<string, number>;
  progress: { clearedStages: string[]; /** Story scenes already watched. */ seenScenes: string[]; summonerLevel: number; summonerXp: number; /** Forge mastery from soul stones. */ smithing: { level: number; xp: number } };
  summon: { pity: Record<string, number>; totalPulls: number };
  settings: { battleSpeed: 1 | 2; autoBattle: boolean; effects: boolean };
  village: { buildings: Record<string, BuildingState> };
  expeditions: { active: ActiveExpedition[]; completed: number };
  /** Crafted equipment counts, equipped copies included. */
  gear: Record<string, number>;
  /** Quest energy, settled lazily: see systems/energy.ts. */
  energy: { value: number; at: number };
}

/** Buildings a new settlement starts with. Others start at level 0 (an empty plot). */
export function newVillage(now = Date.now()): PlayerState['village'] {
  const b = (level: number): BuildingState => ({ level, collectedAt: now });
  return { buildings: { town_hall: b(1), gold_mine: b(1), lumber_mill: b(1), expedition_hall: b(1) } };
}

export const TEAM_SIZE = 5;

/** Units a new player can choose from, one per public element. */
export const STARTER_IDS = ['brann', 'nerissa', 'aurelle', 'talon', 'cassian', 'nyx'] as const;

let uidCounter = 0;
export function addStarter(player: PlayerState, heroId: string): OwnedHero {
  const hero: OwnedHero = { uid: makeUid(), heroId, tier: 1, level: 1, xp: 0, obtainedAt: Date.now() };
  player.heroes.push(hero);
  player.team = [hero.uid, ...player.team].slice(0, TEAM_SIZE);
  return hero;
}

export function makeUid(prefix = 'h'): string {
  uidCounter = (uidCounter + 1) % 1e6;
  return `${prefix}_${Date.now().toString(36)}_${uidCounter.toString(36)}_${Math.floor(Math.random() * 1e6).toString(36)}`;
}

/** A fresh save. Without a starter the player picks one on the starter screen. */
/** Battle items and boosters every new summoner starts with (older saves get them in migration 3 to 4). */
export const STARTER_SUPPLIES: Record<string, number> = { herb_tonic: 10, grand_elixir: 2, phoenix_feather: 5, saga_ember: 3, booster_gold: 2, booster_xp: 2, booster_might: 1, booster_ward: 1 };

export function newPlayer(name = 'Summoner', starterId?: string): PlayerState {
  const starter: OwnedHero | null = starterId ? { uid: makeUid(), heroId: starterId, tier: 1, level: 1, xp: 0, obtainedAt: Date.now() } : null;
  return {
    profile: { id: makeUid('p'), name, createdAt: Date.now() },
    currencies: { gems: 500, gold: 2000, orbs: 0 },
    storage: { capacity: recruitConfig.storage.start },
    heroes: starter ? [starter] : [],
    team: starter ? [starter.uid] : [],
    inventory: { tome_minor: 5, ...STARTER_SUPPLIES },
    progress: { clearedStages: [], seenScenes: [], summonerLevel: 1, summonerXp: 0, smithing: { level: 1, xp: 0 } },
    summon: { pity: {}, totalPulls: 0 },
    settings: { battleSpeed: 1, autoBattle: false, effects: true },
    village: newVillage(),
    expeditions: { active: [], completed: 0 },
    gear: {},
    energy: { value: 30, at: Date.now() },
  };
}
