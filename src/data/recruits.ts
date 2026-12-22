import type { AbilityDef, Element, EnemyDef, HeroClass, HeroDef, HeroTierDef, Stats, TierNumber } from './types';
import { ELEMENTS, STAT_KEYS } from './types';

/**
 * Turns every non-boss enemy into a unit the player can own (data/recruits/recruits.json). A recruit is
 * a normal HeroDef with id `foe_<enemyId>`, so levelling, gear, battles and saves treat it like any hero.
 * Its strength follows the average hero of the same tier, bent towards what the enemy is good at.
 */
export interface RecruitConfig {
  drops: { chance: number; roll: 'quest' | 'enemy'; maxPerQuest: number; tierByAct: number[] };
  units: { power: number; burstFromTier: number; rankNames: string[] };
  /** Base XP for feeding a recruit to another unit, by the recruit's tier. */
  feedXp: number[];
  feedElementMatch: number;
  /** Share of the XP already put into a recruit that is passed on when it is fed. */
  feedXpReturn: number;
  disenchantOrbs: number[];
  /** Soul orbs to evolve a recruit out of tier 1, 2, ... Its length sets the final tier. */
  evolveOrbs: number[];
  questOrbsByAct: number[];
  storage: { start: number; step: number; max: number; orbsPerStep: number };
}

export const RECRUIT_PREFIX = 'foe_';
export const recruitId = (enemyId: string) => `${RECRUIT_PREFIX}${enemyId}`;
export const isRecruitId = (heroId: string) => heroId.startsWith(RECRUIT_PREFIX);
/** The enemy a recruit used to be, or null for heroes. */
export const recruitEnemyId = (heroId: string) => (isRecruitId(heroId) ? heroId.slice(RECRUIT_PREFIX.length) : null);

const abilityId = (id: string) => `recruit_${id}`;
const burstId = (el: Element) => `recruit_burst_${el}`;

/** Enemy moves are written from the enemy's side ("Hits all heroes"), so recruits get a reworded copy. */
export function buildRecruitAbilities(enemies: EnemyDef[], abilities: AbilityDef[]): AbilityDef[] {
  const byId = new Map(abilities.map((a) => [a.id, a]));
  const used = new Set(enemies.filter((e) => !e.boss).flatMap((e) => e.abilities));
  const moves = [...used].flatMap((id) => {
    const a = byId.get(id);
    if (!a) return [];
    const description = a.description.replace(/one hero and lowers their/g, 'one enemy and lowers its').replace(/heroes/g, 'enemies').replace(/hero/g, 'enemy');
    return [{ ...a, id: abilityId(id), description, ...(a.kind === 'skill' ? { cooldown: a.cooldown ?? 3 } : {}) }];
  });
  const bursts = ELEMENTS.map((el): AbilityDef => ({
    id: burstId(el), name: 'Wild Burst', kind: 'ultimate', target: 'all_enemies', power: 1.8, hits: 4, effects: [],
    description: 'Hits all enemies 4 times with everything it has.',
  }));
  return [...moves, ...bursts];
}

function classOf(e: EnemyDef): HeroClass {
  if (e.abilities.includes('enemy_mend')) return 'cleric';
  if (e.abilities.includes('enemy_hex')) return 'sorcerer';
  if (e.abilities.includes('enemy_barrage')) return 'ranger';
  if (e.abilities.includes('enemy_brace')) return 'guardian';
  if (e.stats.hp < 400) return 'rogue';
  return 'warrior';
}

/** Stat leaning of an enemy: 1 is average, softened so nobody is hopeless at anything. */
function shapeOf(e: EnemyDef): Stats {
  const typical = { hp: 460, atk: 122, def: 58 };
  const raw = { hp: e.stats.hp / typical.hp, atk: e.stats.atk / typical.atk, def: e.stats.def / typical.def };
  const mean = Math.cbrt(raw.hp * raw.atk * raw.def); // early enemies are weak all round: only the leaning counts
  const lean = (x: number) => Math.sqrt(x / mean);
  return { hp: lean(raw.hp), atk: lean(raw.atk), def: lean(raw.def), rec: e.stats.rec > 0 ? 1.2 : 0.6 };
}

export function buildRecruits(enemies: EnemyDef[], heroes: HeroDef[], cfg: RecruitConfig): HeroDef[] {
  const tierCount = cfg.evolveOrbs.length + 1;
  const average = (tier: number, key: 'baseStats' | 'maxStats'): Stats => {
    const out = {} as Stats;
    for (const k of STAT_KEYS) out[k] = heroes.reduce((n, h) => n + h.tiers[tier - 1][key][k], 0) / heroes.length;
    return out;
  };
  const curve = Array.from({ length: tierCount }, (_, i) => ({ base: average(i + 1, 'baseStats'), max: average(i + 1, 'maxStats'), like: heroes[0].tiers[i] }));

  return enemies.filter((e) => !e.boss).map((e) => {
    const shape = shapeOf(e);
    const scaled = (s: Stats) => { const out = {} as Stats; for (const k of STAT_KEYS) out[k] = Math.round(s[k] * shape[k] * cfg.units.power); return out; };
    const [attack, ...specials] = e.abilities;
    return {
      id: recruitId(e.id), enemyId: e.id, name: e.name, epithet: 'Won over in battle', element: e.element, heroClass: classOf(e), lore: e.description,
      palette: { hair: e.palette.secondary, primary: e.palette.primary, secondary: e.palette.secondary, accent: e.palette.accent, skin: e.palette.primary },
      companions: [],
      tiers: curve.map((c, i): HeroTierDef => ({
        tier: (i + 1) as TierNumber,
        name: `${e.name} ${cfg.units.rankNames[i] ?? ''}`.trim(),
        maxLevel: c.like.maxLevel,
        baseStats: scaled(c.base), maxStats: scaled(c.max),
        abilities: { attack: abilityId(attack), skill: specials[0] ? abilityId(specials[0]) : null, ultimate: i + 1 >= cfg.units.burstFromTier ? burstId(e.element) : null, leader: null, passives: [] },
        companions: [],
        evolution: i + 1 < tierCount ? { gold: c.like.evolution!.gold, materials: [], orbs: cfg.evolveOrbs[i] } : null,
        visual: e.description,
      })),
    };
  });
}
