import type { ActDef, SceneDef, SoulStoneConfig, StatKey, AbilityDef, BannerDef, BuildingDef, EnemyDef, EquipmentDef, ExpeditionDef, HeroDef, ItemDef, StageDef, ChapterDef } from './types';
import { ELEMENTS, GEAR_SLOTS, HERO_CLASSES, STAT_KEYS, TIER_COUNT } from './types';
import { buildChapters, buildStages, type CampaignBalance } from './campaign';
import { buildRecruitAbilities, buildRecruits, type RecruitConfig } from './recruits';
import balanceJson from '../../data/campaign/balance.json';
import recruitJson from '../../data/recruits/recruits.json';
import soulJson from '../../data/soul/soul_stones.json';

/**
 * Content database. All JSON under /data is bundled at build time through import.meta.glob,
 * so adding a hero is just dropping a new file into data/heroes and data/abilities.
 */
type JsonModule<T> = { default: T };
const flatten = <T>(mods: Record<string, unknown>): T[] =>
  Object.values(mods).flatMap((m) => {
    const v = (m as JsonModule<T | T[]>).default;
    return Array.isArray(v) ? v : [v];
  });

const heroes = flatten<HeroDef>(import.meta.glob('/data/heroes/*.json', { eager: true }));
const abilities = flatten<AbilityDef>(import.meta.glob('/data/abilities/*.json', { eager: true }));
const enemies = flatten<EnemyDef>(import.meta.glob('/data/enemies/*.json', { eager: true }));
const acts = flatten<ActDef>(import.meta.glob('/data/campaign/act_*.json', { eager: true })).sort((a, b) => a.id - b.id);
const scenes = flatten<SceneDef>(import.meta.glob('/data/story/*.json', { eager: true }));
/** Stages written by hand win over generated ones (chapter 1 opens with four of them). */
const handmade = flatten<StageDef>(import.meta.glob('/data/stages/*.json', { eager: true }));
const stages = buildStages(acts, handmade, enemies, balanceJson as CampaignBalance);
const chapters: ChapterDef[] = buildChapters(acts);
const items = flatten<ItemDef>(import.meta.glob('/data/items/*.json', { eager: true }));
const equipment = flatten<EquipmentDef>(import.meta.glob('/data/equipment/*.json', { eager: true }));
const buildings = flatten<BuildingDef>(import.meta.glob('/data/village/buildings*.json', { eager: true }));
const expeditions = flatten<ExpeditionDef>(import.meta.glob('/data/village/expeditions*.json', { eager: true }));
const banners = flatten<BannerDef>(import.meta.glob('/data/summon/*.json', { eager: true }));

export const recruitConfig = recruitJson as unknown as RecruitConfig;
export const soulConfig = soulJson as unknown as SoulStoneConfig;

/** Soul stone id for an element, size, quality and (radiant only) stat trait. */
export const soulId = (element: string, tier: number, quality: string, trait?: string) => `soul_${element}_${tier}_${quality}${trait ? `_${trait}` : ''}`;

/** Expands the compact soul stone table into one item per element, size, quality and trait. */
function soulItems(cfg: SoulStoneConfig): ItemDef[] {
  const out: ItemDef[] = [];
  for (const el of ELEMENTS) {
    const e = cfg.elements[el];
    for (const t of cfg.tiers) {
      for (const q of cfg.qualities) {
        const traits: (StatKey | undefined)[] = q.id === 'radiant' ? [...STAT_KEYS] : [undefined];
        for (const tr of traits) {
          const traitLabel = tr ? `${cfg.traits[tr].label} ` : '';
          out.push({
            id: soulId(el, t.tier, q.id, tr),
            name: `${q.id === 'clear' ? '' : `${q.label} `}${traitLabel}${e.prefix} ${t.name}`,
            kind: 'soul',
            rarity: Math.min(5, t.tier) as ItemDef['rarity'],
            element: el,
            description: `A ${e.colorName} soul stone left by a ${el} monster. ${q.note}${tr ? ` Infusing it also adds +${tr === 'hp' ? t.traitHp : t.trait} ${tr.toUpperCase()} for good.` : ''}`,
            soul: { element: el, tier: t.tier, quality: q.id, trait: tr, xp: Math.round(t.xp * q.value), gold: Math.round(t.gold * q.value), smith: Math.round(t.smith * q.value), traitAmount: tr ? (tr === 'hp' ? t.traitHp : t.trait) : 0 },
          });
        }
      }
    }
  }
  return out;
}

const byId = <T extends { id: string }>(list: T[]) => new Map(list.map((x) => [x.id, x]));

function required<T>(map: Map<string, T>, kind: string, id: string): T {
  const v = map.get(id);
  if (!v) throw new Error(`Unknown ${kind}: ${id}`);
  return v;
}

export class ContentDB {
  /** Heroes that can be summoned. */
  readonly heroes = byId(heroes);
  /** Beaten enemies that can join the player, by unit id (foe_<enemyId>). */
  readonly recruits = byId(buildRecruits(enemies, heroes, recruitConfig));
  readonly abilities = byId([...abilities, ...buildRecruitAbilities(enemies, abilities)]);
  readonly enemies = byId(enemies);
  readonly acts = new Map(acts.map((a) => [a.id, a] as const));
  readonly scenes = byId(scenes);
  readonly chapters = new Map(chapters.map((c) => [c.id, c] as const));
  readonly stages = byId(stages.sort((a, b) => a.chapter - b.chapter || a.order - b.order));
  readonly items = byId([...items, ...soulItems(soulConfig)]);
  readonly banners = byId(banners);
  readonly equipment = byId(equipment);
  readonly buildings = byId(buildings);
  readonly expeditions = byId(expeditions.sort((a, b) => a.minutes - b.minutes));

  /** Any unit the player can own: a hero or a recruit. */
  hero(id: string) { return this.recruits.get(id) ?? required(this.heroes, 'hero', id); }
  hasUnit(id: string) { return this.heroes.has(id) || this.recruits.has(id); }
  ability(id: string) { return required(this.abilities, 'ability', id); }
  enemy(id: string) { return required(this.enemies, 'enemy', id); }
  chapter(id: number) { const c = this.chapters.get(id); if (!c) throw new Error(`Unknown chapter ${id}`); return c; }
  act(id: number) { const a = this.acts.get(id); if (!a) throw new Error(`Unknown act ${id}`); return a; }
  stage(id: string) { return required(this.stages, 'stage', id); }
  item(id: string) { return required(this.items, 'item', id); }
  banner(id: string) { return required(this.banners, 'banner', id); }
  gear(id: string) { return required(this.equipment, 'equipment', id); }
  building(id: string) { return required(this.buildings, 'building', id); }
  expedition(id: string) { return required(this.expeditions, 'expedition', id); }
  heroTier(heroId: string, tier: number) {
    const t = this.hero(heroId).tiers.find((x) => x.tier === tier);
    if (!t) throw new Error(`Hero ${heroId} has no tier ${tier}`);
    return t;
  }

  /** Cross-reference check of all content. Returns human-readable problems (empty = valid). */
  validate(): string[] {
    const errors: string[] = [];
    const abil = (owner: string, id: string | null) => {
      if (id && !this.abilities.has(id)) errors.push(`${owner}: unknown ability "${id}"`);
    };
    const item = (owner: string, id: string) => {
      if (!this.items.has(id)) errors.push(`${owner}: unknown item "${id}"`);
    };
    for (const h of this.heroes.values()) {
      if (!ELEMENTS.includes(h.element)) errors.push(`${h.id}: bad element ${h.element}`);
      if (!HERO_CLASSES.includes(h.heroClass)) errors.push(`${h.id}: bad class ${h.heroClass}`);
      if (h.tiers.length !== TIER_COUNT) errors.push(`${h.id}: expected ${TIER_COUNT} tiers, has ${h.tiers.length}`);
      h.tiers.forEach((t, i) => {
        const o = `${h.id} t${t.tier}`;
        if (t.tier !== i + 1) errors.push(`${o}: tiers must be ordered 1..${TIER_COUNT}`);
        abil(o, t.abilities.attack); abil(o, t.abilities.skill); abil(o, t.abilities.ultimate); abil(o, t.abilities.leader);
        t.abilities.passives.forEach((p) => abil(o, p));
        t.companions.forEach((c) => { if (!h.companions.some((x) => x.id === c)) errors.push(`${o}: unknown companion ${c}`); });
        if ((t.evolution === null) !== (t.tier === TIER_COUNT)) errors.push(`${o}: only the final tier may have no evolution cost`);
        t.evolution?.materials.forEach((m) => item(o, m.itemId));
      });
    }
    for (const r of this.recruits.values()) {
      for (const t of r.tiers) [t.abilities.attack, t.abilities.skill, t.abilities.ultimate].forEach((a) => abil(`${r.id} t${t.tier}`, a));
    }
    const rc = recruitConfig;
    if (rc.drops.chance < 0 || rc.drops.chance > 1) errors.push('recruits: drop chance must be 0-1');
    const lastTier = rc.evolveOrbs.length + 1;
    if (lastTier > TIER_COUNT) errors.push('recruits: too many tiers');
    if (rc.feedXp.length !== lastTier || rc.disenchantOrbs.length !== lastTier) errors.push(`recruits: feedXp and disenchantOrbs need ${lastTier} entries`);
    if (rc.drops.tierByAct.some((t) => t < 1 || t > lastTier)) errors.push('recruits: tierByAct out of range');
    for (const e of this.enemies.values()) {
      e.abilities.forEach((a) => abil(e.id, a));
      e.phases?.forEach((p, i) => {
        abil(e.id, p.ability); p.abilities.forEach((a) => abil(e.id, a));
        if (p.below <= 0 || p.below >= 1 || (i && p.below >= e.phases![i - 1].below)) errors.push(`${e.id}: phases must go down from below 1`);
      });
    }
    const speakers = new Set(['narrator', 'maelis', 'amtrix', ...this.heroes.keys(), ...this.enemies.keys()]);
    for (const s of this.scenes.values()) {
      if (!this.stages.has(s.stage)) errors.push(`scene ${s.id}: unknown stage ${s.stage}`);
      s.lines.forEach((l) => { if (!speakers.has(l.who)) errors.push(`scene ${s.id}: unknown speaker ${l.who}`); });
    }
    for (const it of this.items.values()) {
      if (it.kind === 'battle' && !it.battle) errors.push(`${it.id}: battle item needs a battle effect`);
      if (it.kind === 'soul' && !it.soul) errors.push(`${it.id}: soul stone needs soul info`);
      if (it.kind === 'booster' && !it.booster) errors.push(`${it.id}: booster needs a booster effect`);
    }
    for (const s of this.stages.values()) {
      if (s.requires && !this.stages.has(s.requires)) errors.push(`${s.id}: requires unknown stage ${s.requires}`);
      if (!this.chapters.has(s.chapter)) errors.push(`${s.id}: unknown chapter ${s.chapter}`);
      if (!s.map || s.map.x < 0 || s.map.x > 100 || s.map.y < 0 || s.map.y > 100) errors.push(`${s.id}: map position must be 0-100%`);
      s.waves.forEach((w) => w.enemies.forEach((e) => { if (!this.enemies.has(e.enemyId)) errors.push(`${s.id}: unknown enemy ${e.enemyId}`); }));
      s.rewards.drops.forEach((d) => item(s.id, d.itemId));
      s.rewards.firstClear.items.forEach((d) => item(s.id, d.itemId));
    }
    for (const b of this.banners.values()) {
      [...b.pool, ...b.featured, ...(b.rotation?.features.map((f) => f.hero) ?? [])].forEach((id) => { if (!this.heroes.has(id)) errors.push(`${b.id}: unknown hero ${id}`); });
      if (b.rotation && !(b.rotation.features.length && b.rotation.days > 0 && Date.parse(b.rotation.start))) errors.push(`${b.id}: bad rotation`);
    }
    for (const g of this.equipment.values()) {
      if (!GEAR_SLOTS.includes(g.slot)) errors.push(`${g.id}: bad slot ${g.slot}`);
      g.recipe.items.forEach((s) => item(g.id, s.itemId));
    }
    const plots = new Set<string>();
    for (const b of this.buildings.values()) {
      const key = `${b.plot.x},${b.plot.y}`;
      if (plots.has(key)) errors.push(`${b.id}: plot ${key} already used`);
      plots.add(key);
      if (b.produces && b.produces !== 'gold') item(b.id, b.produces);
      b.levels.forEach((l, i) => { if (l.level !== i + 1) errors.push(`${b.id}: levels must be ordered from 1`); l.cost.items.forEach((s) => item(b.id, s.itemId)); });
    }
    if (!this.buildings.has('town_hall')) errors.push('village: missing town_hall');
    for (const e of this.expeditions.values()) {
      e.rewards.items.forEach((r) => item(e.id, r.itemId));
      if (e.rewards.rare) item(e.id, e.rewards.rare.itemId);
      if (e.requiresStage && !this.stages.has(e.requiresStage)) errors.push(`${e.id}: requires unknown stage ${e.requiresStage}`);
    }
    return errors;
  }
}

export const content = new ContentDB();
