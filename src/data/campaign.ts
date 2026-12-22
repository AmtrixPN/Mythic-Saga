import type { ActDef, ChapterDef, Element, EnemyDef, ItemStack, StageDef, StageWave } from './types';
import { ELEMENTS } from './types';

/**
 * Turns the written campaign (data/campaign/act_N.json: acts, chapters, areas, stage names) and the
 * tuned difficulty curve (balance.json, from `npm run balance:tune`) into playable stages:
 * 6 acts x 5 chapters x 5 areas x 5 stages. Deterministic: the same data always gives the same stages.
 */
export const AREAS_PER_CHAPTER = 5;
export const STAGES_PER_AREA = 5;
export const STAGES_PER_CHAPTER = AREAS_PER_CHAPTER * STAGES_PER_AREA;

export interface CampaignBalance {
  /** Enemy stat multiplier per stage, in campaign order. */
  power: number[];
  /** Unit XP per clear for a normal stage, by act. */
  xp: number[];
  /** Gold per clear for a normal stage, by act. */
  gold: number[];
}

/** Camps zigzag up each area page, in percent of the map. */
const CAMP_SPOTS = [{ x: 30, y: 85 }, { x: 69, y: 68 }, { x: 31, y: 51 }, { x: 69, y: 34 }, { x: 42, y: 15 }];

/** Position in the whole campaign, 0 for c1_s1. */
export const campaignIndex = (chapter: number, order: number) => (chapter - 1) * STAGES_PER_CHAPTER + order - 1;
export const isAreaFinale = (order: number) => order % STAGES_PER_AREA === 0;
export const isChapterFinale = (order: number) => order === STAGES_PER_CHAPTER;

/** Enemy level climbs from 6 to 45 across the campaign, so soul stones grow a size every act and a half. */
export const campaignLevel = (index: number) => Math.round(6 + (index / 750) * 39);

/**
 * How much faster enemy ATK grows than enemy HP. Units gain DEF with every tier, so without this,
 * late fights would drag on instead of getting dangerous.
 */
export function campaignMight(index: number): number {
  const steps = [1, 1.5, 2.2, 3.2, 4.8, 6.5, 7.5];
  const at = Math.min(5.999, (index / 750) * 6), i = Math.floor(at);
  return steps[i] + (steps[i + 1] - steps[i]) * (at - i);
}

/** Small repeatable number stream so each stage's line-up is varied but fixed. */
function stream(seed: number) {
  let s = (seed * 2654435761 + 12345) >>> 0;
  return (n: number) => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return Math.floor((s / 4294967296) * n); };
}

export function buildChapters(acts: ActDef[]): ChapterDef[] {
  return acts.flatMap((a) => a.chapters.map((c) => ({
    id: c.id, act: a.id, name: c.name, region: c.region, color: c.color, map: `map.chapter.${c.id}`,
    areas: c.areas.map(({ name, text }) => ({ name, text })),
  })));
}

export function buildStages(acts: ActDef[], handmade: StageDef[], enemies: EnemyDef[], balance: CampaignBalance): StageDef[] {
  const byId = new Map(handmade.map((s) => [s.id, s]));
  const enemy = new Map(enemies.map((e) => [e.id, e]));
  const out: StageDef[] = [];
  let previous: string | null = null;
  for (const act of acts) {
    for (const ch of act.chapters) {
      for (let order = 1; order <= STAGES_PER_CHAPTER; order++) {
        const id = `c${ch.id}_s${order}`;
        const area = Math.ceil(order / STAGES_PER_AREA);
        const written = byId.get(id);
        if (written) {
          out.push({ ...written, area, requires: written.requires ?? previous });
          byId.delete(id);
        } else {
          const spec = ch.areas[area - 1];
          const index = campaignIndex(ch.id, order);
          const boss = isChapterFinale(order) ? enemy.get(ch.boss) : undefined;
          out.push({
            id, chapter: ch.id, area, order,
            name: spec.stages[(order - 1) % STAGES_PER_AREA],
            description: boss ? `${boss.rank === 'act' ? 'ACT BOSS' : 'BOSS'}: ${boss.description}` : spec.text,
            background: `bg.battle.c${ch.id}`,
            energyCost: 3 + act.id - 1 + (boss ? (boss.rank === 'act' ? 8 : 4) : isAreaFinale(order) ? 2 : 0),
            requires: previous,
            map: CAMP_SPOTS[(order - 1) % STAGES_PER_AREA],
            waves: buildWaves(act.id, ch.foes, boss?.id, order, index, balance.power[index] ?? 1),
            rewards: buildRewards(act, order, index, boss, balance),
          });
        }
        previous = id;
      }
    }
  }
  return [...out, ...byId.values()];
}

function buildWaves(act: number, foes: string[], boss: string | undefined, order: number, index: number, power: number): StageWave[] {
  const roll = stream(index + 1);
  const level = campaignLevel(index);
  const at = (p: number) => ({ power: round(p), might: round(p * campaignMight(index)) });
  const waveCount = (act === 1 ? 3 : act <= 3 ? 4 : 5) - (boss ? 1 : 0);
  // The chapter's foes are introduced one by one over its first areas.
  const pool = foes.slice(0, Math.min(foes.length, 2 + Math.ceil(order / 4)));
  const waves: StageWave[] = Array.from({ length: waveCount }, (_, w) => {
    const last = w === waveCount - 1;
    const count = w === 0 ? 2 : 3;
    const list = Array.from({ length: count }, () => ({ enemyId: pool[roll(pool.length)], level, ...at(power) }));
    // Area finales end on an elite: the area's toughest guard, well above the rest.
    if (last && !boss && isAreaFinale(order)) list[1] = { enemyId: pool[pool.length - 1], level: level + 2, ...at(power * 1.4) };
    return { enemies: list };
  });
  if (boss) waves.push({ enemies: [{ enemyId: boss, level: level + 2, ...at(power) }] });
  return waves;
}

function buildRewards(act: ActDef, order: number, index: number, boss: EnemyDef | undefined, balance: CampaignBalance): StageDef['rewards'] {
  const finale = isAreaFinale(order);
  const mult = boss ? (boss.rank === 'act' ? 4 : 2.5) : finale ? 1.5 : 1;
  const drops: (ItemStack & { chance: number })[] = [];
  const add = (itemId: string, qty: number, chance: number) => drops.push({ itemId, qty, chance });
  // Every stage leans to its act's element; the second sigil rotates, so each element has farmable stages.
  const second: Element = ELEMENTS[index % ELEMENTS.length];
  add(`sigil_${second}`, 2 + act.id, 0.7);
  if (second !== act.element) add(`sigil_${act.element}`, 1 + act.id, 0.5);
  if (finale) add('saga_crystal', Math.ceil(act.id / 2) * (boss ? 2 : 1), boss ? 1 : 0.5);
  else add('saga_crystal', 1, 0.08 + 0.04 * act.id);
  if (act.id >= 3 && finale) add('mythic_core', 1, boss ? 0.5 : 0.1);
  const tome = act.id <= 2 ? 'tome_greater' : act.id <= 4 ? 'tome_grand' : 'tome_mythic';
  add(tome, 1, finale ? 0.5 : 0.2);
  const materials = ['wood', 'stone', 'iron_ore', 'leather', 'herbs', 'crystal'];
  add(materials[index % materials.length], 2 + act.id * 2, 0.6);
  const supplies = ['herb_tonic', 'saga_ember', 'booster_gold', 'phoenix_feather', 'booster_xp', 'grand_elixir', 'booster_might', 'booster_ward'];
  add(supplies[index % supplies.length], 1, 0.12);
  const first: ItemStack[] = boss ? [{ itemId: 'mythic_core', qty: boss.rank === 'act' ? 3 : 1 }, { itemId: 'saga_crystal', qty: 2 + act.id }]
    : finale ? [{ itemId: 'saga_crystal', qty: 1 }] : [];
  return {
    gold: Math.round(((balance.gold[act.id - 1] ?? 1000) * mult) / 10) * 10,
    heroXp: Math.round(((balance.xp[act.id - 1] ?? 500) * mult) / 10) * 10,
    drops,
    // 25 stages a chapter at 10 gems each is five 50-gem summons, plus a bonus for the boss.
    firstClear: { gems: boss ? (boss.rank === 'act' ? 200 : 60) : 10, items: first },
  };
}

const round = (n: number) => Math.round(n * 1000) / 1000;
