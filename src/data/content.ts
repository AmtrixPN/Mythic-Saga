import type { AbilityDef, BannerDef, EnemyDef, HeroDef, ItemDef, StageDef } from './types';
import { ELEMENTS, HERO_CLASSES, TIER_COUNT } from './types';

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
const items = flatten<ItemDef>(import.meta.glob('/data/items/*.json', { eager: true }));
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
  readonly stages = byId(stages.sort((a, b) => a.chapter - b.chapter || a.order - b.order));
  readonly items = byId(items);
  readonly banners = byId(banners);

  hero(id: string) { return required(this.heroes, 'hero', id); }
  ability(id: string) { return required(this.abilities, 'ability', id); }
  enemy(id: string) { return required(this.enemies, 'enemy', id); }
  stage(id: string) { return required(this.stages, 'stage', id); }
  item(id: string) { return required(this.items, 'item', id); }
  banner(id: string) { return required(this.banners, 'banner', id); }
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
    for (const s of this.stages.values()) {
      if (s.requires && !this.stages.has(s.requires)) errors.push(`${s.id}: requires unknown stage ${s.requires}`);
      s.waves.forEach((w) => w.enemies.forEach((e) => { if (!this.enemies.has(e.enemyId)) errors.push(`${s.id}: unknown enemy ${e.enemyId}`); }));
      s.rewards.drops.forEach((d) => item(s.id, d.itemId));
      s.rewards.firstClear.items.forEach((d) => item(s.id, d.itemId));
    }
    for (const b of this.banners.values()) {
      [...b.pool, ...b.featured].forEach((id) => { if (!this.heroes.has(id)) errors.push(`${b.id}: unknown hero ${id}`); });
    }
    return errors;
  }
}

export const content = new ContentDB();
