/**
 * Content schema for Mythic Saga.
 *
 * Everything the designers tune lives in /data as JSON and is described by these types.
 * Gameplay code reads content only through `ContentDB` (src/data/content.ts) and art only
 * through the asset registry (src/assets/registry.ts), never by hardcoded paths.
 */

export const ELEMENTS = ['fire', 'water', 'earth', 'thunder', 'light', 'dark'] as const;
export type Element = (typeof ELEMENTS)[number];

/** Display names. Internal ids stay stable for saves and data ("thunder" shows as Lightning). */
export const ELEMENT_LABEL: Record<Element, string> = {
  fire: 'Fire', water: 'Water', earth: 'Earth', thunder: 'Lightning', light: 'Light Magic', dark: 'Dark Magic',
};

export const HERO_CLASSES = ['summoner', 'warrior', 'guardian', 'ranger', 'cleric', 'rogue', 'sorcerer'] as const;
export type HeroClass = (typeof HERO_CLASSES)[number];

export const STAT_KEYS = ['hp', 'atk', 'def', 'rec'] as const;
export type StatKey = (typeof STAT_KEYS)[number];
export type Stats = Record<StatKey, number>;

export const TIER_COUNT = 8;
export type TierNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

/** Item quantity pair used by costs and rewards. */
export interface ItemStack {
  itemId: string;
  qty: number;
}

export interface EvolutionCost {
  gold: number;
  materials: ItemStack[];
  /** Soul orbs, for enemies that joined the player. */
  orbs?: number;
}

/** A summoned familiar that fights beside a hero from a given tier upward (visual + bonus hits). */
export interface CompanionDef {
  id: string;
  name: string;
  description: string;
  /** Extra hits the companion adds to the owner's skill and ultimate. */
  bonusHits: number;
}

export interface HeroTierDef {
  tier: TierNumber;
  /** Evolution name, e.g. "Apprentice Summoner". */
  name: string;
  maxLevel: number;
  /** Stats at level 1 of this tier. */
  baseStats: Stats;
  /** Stats at max level of this tier. */
  maxStats: Stats;
  abilities: {
    attack: string;
    skill: string | null;
    ultimate: string | null;
    leader: string | null;
    passives: string[];
  };
  /** Companions active at this tier (ids from the hero's `companions`). */
  companions: string[];
  /** Cost to evolve from this tier into the next. null on the final tier. */
  evolution: EvolutionCost | null;
  /** Art brief for this tier; mirrored in docs/ASSET_REQUESTS.md. */
  visual: string;
}

export interface HeroDef {
  id: string;
  name: string;
  /** Short epithet shown under the name. */
  epithet: string;
  element: Element;
  heroClass: HeroClass;
  lore: string;
  /** Colours used by the placeholder renderer until final art lands. */
  palette: { hair: string; primary: string; secondary: string; accent: string; skin: string };
  companions: CompanionDef[];
  tiers: HeroTierDef[];
  /** Set on recruits: the enemy this unit was before it joined (src/data/recruits.ts). */
  enemyId?: string;
}

export type TargetKind = 'single_enemy' | 'all_enemies' | 'random_enemies' | 'self' | 'single_ally' | 'all_allies';
export type AbilityKind = 'attack' | 'skill' | 'ultimate' | 'leader' | 'passive';

export type AbilityEffect =
  | { type: 'buff'; stat: StatKey; amount: number; turns: number; target: 'self' | 'all_allies' }
  | { type: 'debuff'; stat: StatKey; amount: number; turns: number; target: 'target' | 'all_enemies' }
  | { type: 'heal'; power: number; target: 'self' | 'all_allies' | 'lowest_ally' }
  | { type: 'gauge'; amount: number; target: 'self' | 'all_allies' }
  | { type: 'stat_boost'; stat: StatKey; amount: number; element?: Element }
  | { type: 'element_damage_boost'; amount: number; element?: Element };

export interface AbilityDef {
  id: string;
  name: string;
  kind: AbilityKind;
  description: string;
  target: TargetKind;
  /** Damage multiplier against ATK. 0 for pure support moves. */
  power: number;
  hits: number;
  /** Skill cooldown in turns (skills only). */
  cooldown?: number;
  effects: AbilityEffect[];
  /** Asset registry key of the visual effect played on use. */
  vfx?: string;
}

export interface EnemyDef {
  id: string;
  name: string;
  element: Element;
  boss: boolean;
  description: string;
  stats: Stats;
  /** Ability ids the AI picks from; boss patterns cycle in order. */
  abilities: string[];
  /** Boss pattern: cycle abilities in order instead of picking randomly. */
  pattern?: 'cycle' | 'random';
  /** Boss stages of the fight, highest HP share first. Entering one uses `ability`, then swaps the attack pattern. */
  phases?: BossPhase[];
  /** 'act' bosses close an act and guard a page of the Saga; 'chapter' bosses close a chapter. */
  rank?: 'chapter' | 'act';
  /** Silhouette of the placeholder sprite until the real one is delivered. */
  shape?: EnemyShape;
  palette: { primary: string; secondary: string; accent: string };
}

export type EnemyShape = 'humanoid' | 'beast' | 'flyer' | 'spirit' | 'construct' | 'serpent';

export interface BossPhase {
  /** Starts when the boss drops below this share of its HP (0-1). */
  below: number;
  ability: string;
  abilities: string[];
}

export interface StageWave {
  /**
   * Campaign difficulty curve: `power` multiplies the enemy's level-scaled HP and REC, `might` its ATK.
   * `might` falls back to `power`, and `power` to 1.
   */
  enemies: { enemyId: string; level: number; power?: number; might?: number }[];
}

/** A chapter of the quest map: a painted map with one camp per stage. */
export interface ChapterDef {
  id: number;
  name: string;
  region: string;
  /** Asset id of the map illustration. */
  map: string;
  color: string;
  /** Campaign chapters: the act they belong to and their five areas, each with its own page of the map. */
  act?: number;
  areas?: { name: string; text: string }[];
}

/** One act of the campaign as written in data/campaign/act_N.json. src/data/campaign.ts expands it into stages. */
export interface ActDef {
  id: number;
  name: string;
  element: Element;
  /** What the settlement is called before and after the act. */
  era: { from: string; to: string };
  /** The page of the Mythic Saga its boss guards. */
  page: string;
  summary: string;
  chapters: ActChapterDef[];
}

export interface ActChapterDef {
  id: number;
  name: string;
  region: string;
  color: string;
  foes: string[];
  boss: string;
  areas: { name: string; text: string; stages: string[] }[];
}

/** A story scene (data/story/act_N.json), shown before a stage's first run or after its first clear. */
export interface SceneDef {
  id: string;
  stage: string;
  when: 'before' | 'after';
  title: string;
  /** `who` is a hero id, an enemy id, 'maelis', 'amtrix' or 'narrator'. {name} is the player's name. */
  lines: { who: string; text: string }[];
}

export interface StageDef {
  id: string;
  chapter: number;
  order: number;
  name: string;
  description: string;
  background: string;
  energyCost: number;
  /** Campaign area (1-5) inside the chapter. */
  area?: number;
  /** Stage that must be cleared first, or null. */
  requires: string | null;
  /** Camp position on the chapter map, in percent of the map's width and height. */
  map: { x: number; y: number };
  waves: StageWave[];
  rewards: {
    gold: number;
    heroXp: number;
    drops: (ItemStack & { chance: number })[];
    firstClear: { gems: number; items: ItemStack[] };
  };
}

export interface ItemDef {
  id: string;
  name: string;
  kind: 'material' | 'consumable' | 'currency' | 'battle' | 'booster' | 'soul';
  rarity: 1 | 2 | 3 | 4 | 5;
  description: string;
  /** Battle items: used from the item bar during a quest. */
  battle?: { effect: 'heal' | 'revive' | 'gauge'; amount: number; target: 'one' | 'all' | 'ko' };
  /** Boosters: equipped before a run, used up when it starts. */
  booster?: { stat: 'gold' | 'xp' | 'atk' | 'def'; amount: number };
  /** Soul stones: dropped by monsters; infuse into units, sell to the guild or feed the Blacksmith. */
  soul?: SoulInfo;
  /** For XP consumables. */
  xp?: number;
  element?: Element;
}

export interface BannerDef {
  id: string;
  name: string;
  description: string;
  costSingle: number;
  costMulti: number;
  multiCount: number;
  /** Hero ids that are featured (rate-up). */
  featured: string[];
  /** Guarantee a featured hero after this many pulls without one. */
  pity: number;
  /** Relative weights by summon tier. */
  tierRates: Partial<Record<`${TierNumber}`, number>>;
  /** Share of a tier's rate that goes to featured heroes of that tier (0-1). */
  featuredShare: number;
  pool: string[];
  background: string;
  /** Limited-time features: from `start`, each entry is featured for `days` days in turn, then the list repeats. */
  rotation?: { start: string; days: number; features: { hero: string; name: string }[] };
}

/* ---------------------------------------------------------------- Village, expeditions, gear */

export const GEAR_SLOTS = ['weapon', 'armor', 'accessory'] as const;
export type GearSlot = (typeof GEAR_SLOTS)[number];

/** A craftable piece of equipment (data/items/equipment.json). Stats are flat bonuses. */
export interface EquipmentDef {
  id: string;
  name: string;
  slot: GearSlot;
  rarity: 1 | 2 | 3 | 4 | 5;
  /** Blacksmith level needed to craft it. */
  blacksmith: number;
  stats: Partial<Stats>;
  recipe: { gold: number; items: ItemStack[] };
  description: string;
}

export interface BuildingLevelDef {
  level: number;
  /** Town Hall level needed to build or upgrade to this level. */
  townHall: number;
  cost: { gold: number; items: ItemStack[] };
  /** Producers: amount per hour. */
  rate?: number;
  /** Expedition Hall: expedition slots. */
  slots?: number;
  /** Storehouse: hours of producer output kept while away. */
  capHours?: number;
}

/** A village building (data/village/buildings.json). Level 0 means not built yet. */
export interface BuildingDef {
  id: string;
  name: string;
  kind: 'core' | 'producer' | 'expedition' | 'crafting' | 'storage';
  /** Producers: "gold" or an item id. */
  produces?: string;
  description: string;
  /** Position on the village grid (5 columns x 3 rows). */
  plot: { x: number; y: number };
  /** Placeholder block colour until building art lands. */
  color: string;
  levels: BuildingLevelDef[];
}

/** A gathering mission a unit can be sent on (data/village/expeditions.json). */
export interface ExpeditionDef {
  id: string;
  name: string;
  region: string;
  description: string;
  minutes: number;
  /** Units of this element bring back 50% more. */
  affinity: Element;
  requiresStage?: string;
  rewards: {
    gold: number;
    items: { itemId: string; min: number; max: number }[];
    rare?: { itemId: string; qty: number; chance: number };
  };
}

export type SoulQuality = 'cracked' | 'clear' | 'radiant';
export interface SoulInfo { element: Element; tier: number; quality: SoulQuality; trait?: StatKey; xp: number; gold: number; smith: number; traitAmount: number }
export interface SoulStoneConfig {
  elements: Record<Element, { prefix: string; color: string; colorName: string }>;
  tiers: { tier: number; name: string; xp: number; gold: number; smith: number; trait: number; traitHp: number }[];
  qualities: { id: SoulQuality; label: string; value: number; note: string }[];
  traits: Record<StatKey, { label: string }>;
  elementMatchXp: number;
  drops: { chance: number; bossChance: number; levelsPerTier: number; bossTierBonus: number; cracked: number; radiant: number; bossRadiant: number };
}
