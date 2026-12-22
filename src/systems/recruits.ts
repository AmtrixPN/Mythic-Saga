import { recruitConfig as cfg, type ContentDB } from '../data/content';
import { isRecruitId, recruitId } from '../data/recruits';
import type { StageDef, TierNumber } from '../data/types';
import { pick, type Rng } from '../core/rng';
import { isAreaFinale } from '../data/campaign';
import { busyUnits } from './expeditions';
import { makeUid, type OwnedHero, type PlayerState } from './player';
import { addXp, xpToNext } from './progression';

/**
 * Beaten enemies can join the player as units (Zane, 2026-12-22). A recruit can fight in the team, be
 * disenchanted into soul orbs, or be fed to another unit for XP. All numbers live in
 * data/recruits/recruits.json. Heroes are never disenchanted or fed: they are unique.
 */
export interface RecruitDrop {
  heroId: string;
  tier: TierNumber;
  /** The player had none of this enemy before. */
  isNew: boolean;
  /** Set when storage was full: the unit was turned into this many soul orbs instead. */
  orbsInstead?: number;
}

const byTier = (list: number[], tier: number) => list[Math.min(list.length, tier) - 1] ?? 0;
const actOf = (db: ContentDB, stage: StageDef) => db.chapters.get(stage.chapter)?.act ?? 1;

export const isRecruit = (u: Pick<OwnedHero, 'heroId'>) => isRecruitId(u.heroId);
export const recruitCount = (p: PlayerState) => p.heroes.filter(isRecruit).length;
export const storageRoom = (p: PlayerState) => Math.max(0, p.storage.capacity - recruitCount(p));

/** Soul orbs for clearing a quest: more in later acts, area finales and boss fights. */
export function questOrbs(db: ContentDB, stage: StageDef): number {
  const boss = stage.waves.some((w) => w.enemies.some((e) => db.enemy(e.enemyId).boss));
  return Math.round(byTier(cfg.questOrbsByAct, actOf(db, stage)) * (boss ? 3 : isAreaFinale(stage.order) ? 1.5 : 1));
}

/** Which of the stage's enemies want to join. Bosses never do. */
export function rollRecruits(db: ContentDB, stage: StageDef, rng: Rng): string[] {
  const beaten = stage.waves.flatMap((w) => w.enemies.map((e) => recruitId(e.enemyId))).filter((id) => db.recruits.has(id));
  if (!beaten.length) return [];
  const { chance, roll, maxPerQuest } = cfg.drops;
  if (roll === 'quest') return rng() < chance ? [pick(rng, beaten)] : [];
  return beaten.filter(() => rng() < chance).slice(0, maxPerQuest);
}

/** Rolls the drops for a cleared stage and puts them in storage. */
export function grantRecruitDrops(db: ContentDB, p: PlayerState, stage: StageDef, rng: Rng): RecruitDrop[] {
  const tier = byTier(cfg.drops.tierByAct, actOf(db, stage)) as TierNumber;
  return rollRecruits(db, stage, rng).map((heroId) => {
    const isNew = !p.heroes.some((h) => h.heroId === heroId);
    if (!storageRoom(p)) {
      const orbsInstead = byTier(cfg.disenchantOrbs, tier);
      p.currencies.orbs += orbsInstead;
      return { heroId, tier, isNew, orbsInstead };
    }
    p.heroes.push({ uid: makeUid(), heroId, tier, level: 1, xp: 0, obtainedAt: Date.now() });
    return { heroId, tier, isNew };
  });
}

export type KeepReason = 'hero' | 'team' | 'expedition' | 'locked';

/** Why a unit cannot be fed or disenchanted, or null if it can. */
export function keepReason(p: PlayerState, u: OwnedHero, busy = busyUnits(p)): KeepReason | null {
  if (!isRecruit(u)) return 'hero';
  if (p.team.includes(u.uid)) return 'team';
  if (busy.has(u.uid)) return 'expedition';
  return u.locked ? 'locked' : null;
}

const spendable = (p: PlayerState, uids: string[]) => {
  const want = new Set(uids);
  const busy = busyUnits(p);
  return p.heroes.filter((u) => want.has(u.uid) && !keepReason(p, u, busy));
};
/** Gear is counted per equipped unit, so removing a unit hands its gear back by itself. */
const remove = (p: PlayerState, units: OwnedHero[]) => { const gone = new Set(units); p.heroes = p.heroes.filter((u) => !gone.has(u)); };

export const orbsFor = (u: Pick<OwnedHero, 'tier'>) => byTier(cfg.disenchantOrbs, u.tier);

/** Turns units into soul orbs. Units that must be kept are skipped. */
export function disenchant(p: PlayerState, uids: string[]): { count: number; orbs: number } {
  const units = spendable(p, uids);
  const orbs = units.reduce((n, u) => n + orbsFor(u), 0);
  remove(p, units);
  p.currencies.orbs += orbs;
  return { count: units.length, orbs };
}

/** XP that `food` gives to `eater`: its tier's base, plus part of the XP put into it, more for a shared element. */
export function feedXp(db: ContentDB, eater: Pick<OwnedHero, 'heroId'>, food: Pick<OwnedHero, 'heroId' | 'tier' | 'level' | 'xp'>): number {
  let invested = food.xp;
  for (let l = 1; l < food.level; l++) invested += xpToNext(l, food.tier);
  const match = db.hero(eater.heroId).element === db.hero(food.heroId).element ? cfg.feedElementMatch : 1;
  return Math.round((byTier(cfg.feedXp, food.tier) + invested * cfg.feedXpReturn) * match);
}

export const atMaxLevel = (db: ContentDB, u: OwnedHero) => u.level >= db.heroTier(u.heroId, u.tier).maxLevel;

/** Feeds units to another one. Stops at the eater's max level, so nothing is wasted after that. */
export function feed(db: ContentDB, p: PlayerState, eaterUid: string, uids: string[]): { count: number; xp: number; levelsGained: number } {
  const out = { count: 0, xp: 0, levelsGained: 0 };
  const eater = p.heroes.find((u) => u.uid === eaterUid);
  if (!eater) return out;
  const eaten: OwnedHero[] = [];
  for (const food of spendable(p, uids)) {
    if (food === eater) continue;
    if (atMaxLevel(db, eater)) break;
    const xp = feedXp(db, eater, food);
    out.levelsGained += addXp(db, eater, xp).levelsGained;
    out.xp += xp;
    eaten.push(food);
  }
  remove(p, eaten);
  out.count = eaten.length;
  return out;
}

/** What feeding would do, without doing it. */
export function previewFeed(db: ContentDB, p: PlayerState, eaterUid: string, uids: string[]): { level: number; xp: number; count: number } {
  const copy = { ...p, heroes: p.heroes.map((u) => (u.uid === eaterUid ? { ...u } : u)) };
  const r = feed(db, copy, eaterUid, uids);
  return { level: copy.heroes.find((u) => u.uid === eaterUid)?.level ?? 1, xp: r.xp, count: r.count };
}

/** Cost of the next batch of storage slots, or null at the maximum. */
export function storageUpgrade(p: PlayerState): { slots: number; orbs: number } | null {
  const { start, step, max, orbsPerStep } = cfg.storage;
  if (p.storage.capacity >= max) return null;
  const bought = Math.floor((p.storage.capacity - start) / step);
  return { slots: Math.min(step, max - p.storage.capacity), orbs: orbsPerStep * (bought + 1) };
}

export function expandStorage(p: PlayerState): boolean {
  const up = storageUpgrade(p);
  if (!up || p.currencies.orbs < up.orbs) return false;
  p.currencies.orbs -= up.orbs;
  p.storage.capacity += up.slots;
  return true;
}
