import type { AbilityDef, BannerDef, BuildingDef, EnemyDef, EquipmentDef, ExpeditionDef, HeroDef, ItemDef, StageDef, ChapterDef } from './types';
import { ELEMENTS, GEAR_SLOTS, HERO_CLASSES, TIER_COUNT } from './types';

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
const stages = flatten<StageDef>(import.meta.glob('/data/stages/*.json', { eager: true }));
const chapters = flatten<ChapterDef>(import.meta.glob('/data/world/chapters*.json', { eager: true }));
const items = flatten<ItemDef>(import.meta.glob('/data/items/*.json', { eager: true }));
const equipment = flatten<EquipmentDef>(import.meta.glob('/data/equipment/*.json', { eager: true }));
const buildings = flatten<BuildingDef>(import.meta.glob('/data/village/buildings*.json', { eager: true }));
const expeditions = flatten<ExpeditionDef>(import.meta.glob('/data/village/expeditions*.json', { eager: true }));
const banners = flatten<BannerDef>(import.meta.glob('/data/summon/*.json', { eager: true }));

const byId = <T extends { id: string }>(list: T[]) => new Map(list.map((x) => [x.id, x]));

function required<T>(map: Map<string, T>, kind: string, id: string): T {
  const v = map.get(id);
  if (!v) throw new Error(`Unknown ${kind}: ${id}`);
  return v;
}

export class ContentDB {
  readonly heroes = byId(heroes);
  readonly abilities = byId(abilities);
  readonly enemies = byId(enemies);
  readonly chapters = new Map(chapters.map((c) => [c.id, c] as const));
  readonly stages = byId(stages.sort((a, b) => a.chapter - b.chapter || a.order - b.order));
  readonly items = byId(items);
  readonly banners = byId(banners);
  readonly equipment = byId(equipment);
  readonly buildings = byId(buildings);
  readonly expeditions = byId(expeditions.sort((a, b) => a.minutes - b.minutes));

  hero(id: string) { return required(this.heroes, 'hero', id); }
  ability(id: string) { return required(this.abilities, 'ability', id); }
  enemy(id: string) { return required(this.enemies, 'enemy', id); }
  chapter(id: number) { const c = this.chapters.get(id); if (!c) throw new Error(`Unknown chapter ${id}`); return c; }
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
    for (const e of this.enemies.values()) e.abilities.forEach((a) => abil(e.id, a));
    for (const it of this.items.values()) {
      if (it.kind === 'battle' && !it.battle) errors.push(`${it.id}: battle item needs a battle effect`);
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
      [...b.pool, ...b.featured].forEach((id) => { if (!this.heroes.has(id)) errors.push(`${b.id}: unknown hero ${id}`); });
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
