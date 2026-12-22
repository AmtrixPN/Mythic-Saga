import type { ContentDB } from '../data/content';
import type { AbilityDef, AbilityEffect, Element, ItemDef, StageDef, StatKey, Stats } from '../data/types';
import { STAT_KEYS } from '../data/types';
import type { Rng } from '../core/rng';
import { pick } from '../core/rng';
import type { OwnedHero } from '../systems/player';
import { heroStats } from '../systems/progression';
import { matchup, matchupMultiplier, type Matchup } from './elements';

/**
 * Turn-based battle engine. Pure logic: no DOM. Every call returns a list of BattleEvents
 * which the UI plays back as animations, so the same engine drives auto-battle, tests and
 * (later) server-side verification.
 */

export const GAUGE_MAX = 100;
const GAUGE_PER_HIT_DEALT = 8;
const GAUGE_PER_HIT_TAKEN = 4;
const CRIT_CHANCE = 0.1;
const CRIT_MULT = 1.5;
const COMPANION_POWER_PER_HIT = 0.12;
const RANDOM_HIT_BONUS = 1.5;
export const ENEMY_SCALE_PER_LEVEL = 0.15;

export type Side = 'hero' | 'enemy';
export type ActionKind = 'attack' | 'skill' | 'ultimate';

export interface Buff { stat: StatKey; amount: number; turns: number }

export interface Unit {
  id: string;
  side: Side;
  defId: string;
  name: string;
  element: Element;
  tier?: number;
  level: number;
  boss: boolean;
  stats: Stats;
  maxHp: number;
  hp: number;
  buffs: Buff[];
  gauge: number;
  cooldown: number;
  acted: boolean;
  abilities: { attack: string; skill: string | null; ultimate: string | null; pool: string[] };
  /** Gauge gained at the start of each player turn (from passives). */
  gaugePerTurn: number;
  /** Extra damage multiplier from leader skills. */
  damageBoost: number;
  companionHits: number;
  patternIndex: number;
  /** Boss phases entered so far. */
  phase: number;
}

export type BattleEvent =
  | { type: 'wave_start'; wave: number; totalWaves: number; enemies: Unit[] }
  | { type: 'turn_start'; side: Side; turn: number }
  | { type: 'action'; actor: string; abilityId: string; name: string; kind: ActionKind | 'enemy'; targets: string[]; vfx?: string }
  | { type: 'hit'; actor: string; target: string; damage: number; crit: boolean; matchup: Matchup; hp: number }
  | { type: 'heal'; target: string; amount: number; hp: number }
  | { type: 'buff'; target: string; stat: StatKey; amount: number; turns: number }
  | { type: 'gauge'; target: string; gauge: number }
  | { type: 'ko'; target: string }
  | { type: 'item'; itemId: string; name: string; targets: string[] }
  | { type: 'revive'; target: string; hp: number }
  | { type: 'victory' }
  | { type: 'defeat' };

export type BattlePhase = 'player' | 'enemy' | 'victory' | 'defeat';

/** One hit: elements, defence, a chance to crit and a little variance. Shared with the open world. */
export function rollDamage(rng: Rng, from: { atk: number; element: Element; boost: number }, to: { def: number; element: Element }, power: number): { damage: number; crit: boolean; matchup: Matchup } {
  const m = matchup(from.element, to.element);
  const crit = rng() < CRIT_CHANCE;
  const variance = 0.92 + rng() * 0.16;
  const raw = from.atk * power * (300 / (300 + to.def)) * matchupMultiplier(m) * (crit ? CRIT_MULT : 1) * variance * (1 + from.boost);
  return { damage: Math.max(1, Math.round(raw)), crit, matchup: m };
}

export class Battle {
  readonly heroes: Unit[];
  enemies: Unit[] = [];
  wave = 0;
  turn = 1;
  phase: BattlePhase = 'player';
  private readonly log: BattleEvent[] = [];
  private smithLevel = 1;

  constructor(
    private readonly db: ContentDB,
    team: OwnedHero[],
    readonly stage: StageDef,
    private readonly rng: Rng,
    /** Booster stat multipliers for this run, e.g. { atk: 0.15 }. */
    boosts: Partial<Record<'atk' | 'def', number>> & { smithLevel?: number } = {},
  ) {
    if (!team.length) throw new Error('A battle needs at least one hero');
    this.smithLevel = boosts.smithLevel ?? 1;
    this.heroes = team.map((h, i) => this.buildHero(h, i));
    this.applyLeaderSkill(team[0]);
    for (const u of this.heroes) {
      if (boosts.atk) u.stats.atk = Math.round(u.stats.atk * (1 + boosts.atk));
      if (boosts.def) u.stats.def = Math.round(u.stats.def * (1 + boosts.def));
    }
  }

  /** Units revived this mission: each unit can be revived once. */
  readonly revived = new Set<string>();

  /** Whether a battle item can be used on this unit now (target ignored for 'all' items). */
  canUseItem(item: ItemDef, targetId?: string): boolean {
    if (this.phase !== 'player' || !item.battle) return false;
    const b = item.battle;
    if (b.target === 'all') return b.effect === 'heal' && this.aliveHeroes().some((u) => u.hp < u.maxHp);
    const u = this.heroes.find((x) => x.id === targetId);
    if (!u) return false;
    if (b.effect === 'revive') return u.hp <= 0 && !this.revived.has(u.id);
    if (u.hp <= 0) return false;
    if (b.effect === 'heal') return u.hp < u.maxHp;
    if (b.effect === 'gauge') return !!u.abilities.ultimate && u.gauge < GAUGE_MAX;
    return false;
  }

  /** Uses a battle item. Items do not use up a unit's action. The caller removes it from the bag. */
  useItem(item: ItemDef, targetId?: string): BattleEvent[] {
    if (!this.canUseItem(item, targetId)) return [];
    const b = item.battle!;
    const targets = b.target === 'all' ? this.aliveHeroes() : [this.heroes.find((x) => x.id === targetId)!];
    this.emit({ type: 'item', itemId: item.id, name: item.name, targets: targets.map((t) => t.id) });
    for (const u of targets) {
      if (b.effect === 'revive') {
        this.revived.add(u.id);
        u.hp = Math.max(1, Math.round(u.maxHp * b.amount));
        u.acted = false;
        this.emit({ type: 'revive', target: u.id, hp: u.hp });
      } else if (b.effect === 'heal') {
        const amount = Math.min(u.maxHp - u.hp, Math.round(u.maxHp * b.amount));
        u.hp += amount;
        this.emit({ type: 'heal', target: u.id, amount, hp: u.hp });
      } else if (b.effect === 'gauge') {
        this.addGauge(u, b.amount);
      }
    }
    return this.flush();
  }

  /** Starts the battle; returns the opening events. */
  start(): BattleEvent[] {
    this.spawnWave(0);
    this.emit({ type: 'turn_start', side: 'hero', turn: this.turn });
    return this.flush();
  }

  unit(id: string): Unit | undefined {
    return this.heroes.find((u) => u.id === id) ?? this.enemies.find((u) => u.id === id);
  }

  get totalWaves() { return this.stage.waves.length; }

  canUse(hero: Unit, kind: ActionKind): boolean {
    if (this.phase !== 'player' || hero.side !== 'hero' || hero.hp <= 0 || hero.acted) return false;
    if (kind === 'skill') return !!hero.abilities.skill && hero.cooldown === 0;
    if (kind === 'ultimate') return !!hero.abilities.ultimate && hero.gauge >= GAUGE_MAX;
    return true;
  }

  /** A hero acts. `targetId` is the preferred enemy for single-target moves. */
  act(heroId: string, kind: ActionKind, targetId?: string): BattleEvent[] {
    const hero = this.heroes.find((h) => h.id === heroId);
    if (!hero || !this.canUse(hero, kind)) return [];
    const abilityId = kind === 'attack' ? hero.abilities.attack : kind === 'skill' ? hero.abilities.skill! : hero.abilities.ultimate!;
    const ability = this.db.ability(abilityId);
    hero.acted = true;
    if (kind === 'skill') hero.cooldown = ability.cooldown ?? 3;
    if (kind === 'ultimate') { hero.gauge = 0; this.emit({ type: 'gauge', target: hero.id, gauge: 0 }); }
    this.useAbility(hero, ability, kind, targetId);
    this.checkWaveCleared();
    return this.flush();
  }

  /** Picks sensible actions for every hero that has not acted (auto-battle). */
  autoTurn(): BattleEvent[] {
    const events: BattleEvent[] = [];
    for (const hero of this.aliveHeroes()) {
      const next = this.autoAction(hero);
      if (next) events.push(...this.act(hero.id, next.kind, next.targetId));
    }
    return events;
  }

  /** The action auto-battle would take for this hero, or null if it cannot act. */
  autoAction(hero: Unit): { kind: ActionKind; targetId?: string } | null {
    if (!this.canUse(hero, 'attack')) return null;
    const kind: ActionKind = this.canUse(hero, 'ultimate') ? 'ultimate' : this.canUse(hero, 'skill') ? 'skill' : 'attack';
    return { kind, targetId: this.bestTarget(hero)?.id };
  }

  /** Ends the player turn: enemies act, then a new player turn begins. */
  endTurn(): BattleEvent[] {
    if (this.phase !== 'player') return [];
    this.phase = 'enemy';
    this.emit({ type: 'turn_start', side: 'enemy', turn: this.turn });
    for (const enemy of this.aliveEnemies()) {
      if (!this.aliveHeroes().length) break;
      this.enemyAct(enemy);
    }
    this.tickBuffs(this.enemies);
    if (!this.aliveHeroes().length) {
      this.phase = 'defeat';
      this.emit({ type: 'defeat' });
      return this.flush();
    }
    this.turn++;
    this.phase = 'player';
    this.emit({ type: 'turn_start', side: 'hero', turn: this.turn });
    for (const h of this.aliveHeroes()) {
      h.acted = false;
      if (h.cooldown > 0) h.cooldown--;
      if (h.gaugePerTurn) this.addGauge(h, h.gaugePerTurn);
    }
    this.tickBuffs(this.heroes);
    return this.flush();
  }

  aliveHeroes() { return this.heroes.filter((u) => u.hp > 0); }
  aliveEnemies() { return this.enemies.filter((u) => u.hp > 0); }

  /** Effective stat including buffs and debuffs. */
  stat(u: Unit, k: StatKey): number {
    const mod = u.buffs.filter((b) => b.stat === k).reduce((s, b) => s + b.amount, 0);
    return u.stats[k] * Math.max(0.2, 1 + mod);
  }

  /** Prefers enemies weak to the hero's element, then the lowest HP. */
  bestTarget(hero: Unit): Unit | undefined {
    const rank = (m: Matchup) => (m === 'weak' ? 0 : m === 'neutral' ? 1 : 2);
    return [...this.aliveEnemies()].sort((a, b) => rank(matchup(hero.element, a.element)) - rank(matchup(hero.element, b.element)) || a.hp - b.hp)[0];
  }

  // ---------------------------------------------------------------- internals

  private buildHero(h: OwnedHero, index: number): Unit {
    const def = this.db.hero(h.heroId);
    const tier = this.db.heroTier(h.heroId, h.tier);
    const stats = heroStats(this.db, h, this.smithLevel);
    let gaugePerTurn = 0;
    for (const p of tier.abilities.passives) {
      for (const e of this.db.ability(p).effects) {
        if (e.type === 'stat_boost') stats[e.stat] = Math.round(stats[e.stat] * (1 + e.amount));
        if (e.type === 'gauge') gaugePerTurn += e.amount;
      }
    }
    const companionHits = tier.companions.reduce((s, c) => s + (def.companions.find((x) => x.id === c)?.bonusHits ?? 0), 0);
    return {
      id: `hero_${index}`, side: 'hero', defId: def.id, name: def.name, element: def.element, tier: h.tier, level: h.level, boss: false,
      stats, maxHp: stats.hp, hp: stats.hp, buffs: [], gauge: 0, cooldown: 0, acted: false,
      abilities: { attack: tier.abilities.attack, skill: tier.abilities.skill, ultimate: tier.abilities.ultimate, pool: [] },
      gaugePerTurn, damageBoost: 0, companionHits, patternIndex: 0, phase: 0,
    };
  }

  private applyLeaderSkill(leader: OwnedHero) {
    const id = this.db.heroTier(leader.heroId, leader.tier).abilities.leader;
    if (!id) return;
    for (const e of this.db.ability(id).effects) {
      for (const u of this.heroes) {
        if ('element' in e && e.element && e.element !== u.element) continue;
        if (e.type === 'stat_boost') u.stats[e.stat] = Math.round(u.stats[e.stat] * (1 + e.amount));
        if (e.type === 'element_damage_boost') u.damageBoost += e.amount;
      }
    }
    for (const u of this.heroes) { u.maxHp = u.stats.hp; u.hp = u.maxHp; }
  }

  private spawnWave(index: number) {
    this.wave = index;
    this.enemies = this.stage.waves[index].enemies.map((e, i) => {
      const def = this.db.enemy(e.enemyId);
      const scale = 1 + ENEMY_SCALE_PER_LEVEL * (e.level - 1);
      const stats = {} as Stats;
      for (const k of STAT_KEYS) stats[k] = Math.round(def.stats[k] * scale * (k === 'def' ? 1 : k === 'atk' ? e.might ?? e.power ?? 1 : e.power ?? 1));
      return {
        id: `enemy_${index}_${i}`, side: 'enemy' as const, defId: def.id, name: def.name, element: def.element, level: e.level, boss: def.boss,
        stats, maxHp: stats.hp, hp: stats.hp, buffs: [], gauge: 0, cooldown: 0, acted: false,
        abilities: { attack: def.abilities[0], skill: null, ultimate: null, pool: def.abilities },
        gaugePerTurn: 0, damageBoost: 0, companionHits: 0, patternIndex: 0, phase: 0,
      };
    });
    this.emit({ type: 'wave_start', wave: index + 1, totalWaves: this.totalWaves, enemies: this.enemies.map((e) => ({ ...e })) });
  }

  private checkWaveCleared() {
    if (this.aliveEnemies().length) return;
    if (this.wave + 1 < this.totalWaves) {
      this.spawnWave(this.wave + 1);
    } else {
      this.phase = 'victory';
      this.emit({ type: 'victory' });
    }
  }

  private enemyAct(enemy: Unit) {
    const def = this.db.enemy(enemy.defId);
    // A boss that dropped below its next threshold spends this turn on the phase move. One phase per turn,
    // so a huge hit never skips one.
    const next = def.phases?.[enemy.phase];
    if (next && enemy.hp < enemy.maxHp * next.below) {
      enemy.phase++;
      enemy.patternIndex = 0;
      enemy.abilities.pool = next.abilities;
      this.useAbility(enemy, this.db.ability(next.ability), 'enemy');
      return;
    }
    const pool = enemy.abilities.pool;
    let abilityId: string;
    if (def.pattern === 'cycle') {
      abilityId = pool[enemy.patternIndex % pool.length];
      enemy.patternIndex++;
    } else {
      // Basic attack most of the time, specials sometimes.
      abilityId = pool.length > 1 && this.rng() < 0.3 ? pick(this.rng, pool.slice(1)) : pool[0];
    }
    this.useAbility(enemy, this.db.ability(abilityId), 'enemy');
  }

  private opponents(u: Unit) { return u.side === 'hero' ? this.aliveEnemies() : this.aliveHeroes(); }
  private allies(u: Unit) { return u.side === 'hero' ? this.aliveHeroes() : this.aliveEnemies(); }

  private resolveTargets(actor: Unit, ability: AbilityDef, preferred?: string): Unit[] {
    const foes = this.opponents(actor);
    switch (ability.target) {
      case 'single_enemy': {
        const chosen = foes.find((f) => f.id === preferred);
        return chosen ? [chosen] : actor.side === 'hero' ? [this.bestTarget(actor)!].filter(Boolean) : foes.length ? [pick(this.rng, foes)] : [];
      }
      case 'all_enemies':
      case 'random_enemies':
        return foes;
      case 'self':
        return [actor];
      case 'single_ally':
      case 'all_allies':
        return this.allies(actor);
    }
  }

  private useAbility(actor: Unit, ability: AbilityDef, kind: ActionKind | 'enemy', preferred?: string) {
    const targets = this.resolveTargets(actor, ability, preferred);
    this.emit({ type: 'action', actor: actor.id, abilityId: ability.id, name: ability.name, kind, targets: targets.map((t) => t.id), vfx: ability.vfx });

    if (ability.power > 0 && ability.hits > 0) {
      const bonusHits = kind === 'skill' || kind === 'ultimate' ? actor.companionHits : 0;
      const hits = ability.hits + bonusHits;
      const power = ability.power * (1 + bonusHits * COMPANION_POWER_PER_HIT);
      const isAttackTarget = ability.target === 'single_enemy' || ability.target === 'all_enemies' || ability.target === 'random_enemies';
      if (isAttackTarget) {
        for (let i = 0; i < hits; i++) {
          const pool = ability.target === 'random_enemies' ? this.opponents(actor) : targets.filter((t) => t.hp > 0);
          const hitTargets = ability.target === 'random_enemies' ? (pool.length ? [pick(this.rng, pool)] : []) : pool;
          // Random-target hits are individually stronger because they spread across enemies.
          const perHit = (power / hits) * (ability.target === 'random_enemies' ? RANDOM_HIT_BONUS : 1);
          for (const t of hitTargets) this.hit(actor, t, perHit, kind);
        }
      }
    }
    for (const effect of ability.effects) this.applyEffect(actor, effect, targets);
  }

  private hit(actor: Unit, target: Unit, power: number, kind: ActionKind | 'enemy') {
    if (target.hp <= 0) return;
    const { damage, crit, matchup: m } = rollDamage(this.rng, { atk: this.stat(actor, 'atk'), element: actor.element, boost: actor.damageBoost }, { def: this.stat(target, 'def'), element: target.element }, power);
    target.hp = Math.max(0, target.hp - damage);
    this.emit({ type: 'hit', actor: actor.id, target: target.id, damage, crit, matchup: m, hp: target.hp });
    if (actor.side === 'hero' && kind !== 'ultimate') this.addGauge(actor, GAUGE_PER_HIT_DEALT);
    if (target.side === 'hero') this.addGauge(target, GAUGE_PER_HIT_TAKEN);
    if (target.hp === 0) this.emit({ type: 'ko', target: target.id });
  }

  private addGauge(u: Unit, amount: number) {
    if (u.side !== 'hero' || u.hp <= 0 || !u.abilities.ultimate) return;
    const before = u.gauge;
    u.gauge = Math.min(GAUGE_MAX, u.gauge + amount);
    if (u.gauge !== before) this.emit({ type: 'gauge', target: u.id, gauge: u.gauge });
  }

  private applyEffect(actor: Unit, e: AbilityEffect, targets: Unit[]) {
    switch (e.type) {
      case 'buff': {
        const list = e.target === 'self' ? [actor] : this.allies(actor);
        for (const u of list) this.addBuff(u, e.stat, e.amount, e.turns);
        break;
      }
      case 'debuff': {
        const list = e.target === 'target' ? targets.filter((t) => t.hp > 0 && t.side !== actor.side) : this.opponents(actor);
        for (const u of list) this.addBuff(u, e.stat, -e.amount, e.turns);
        break;
      }
      case 'heal': {
        const allies = this.allies(actor);
        const list = e.target === 'self' ? [actor] : e.target === 'lowest_ally' ? [...allies].sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp).slice(0, 1) : allies;
        const amount = Math.round(this.stat(actor, 'rec') * e.power * 1.6);
        for (const u of list) {
          if (u.hp <= 0) continue;
          const healed = Math.min(amount, u.maxHp - u.hp);
          u.hp += healed;
          this.emit({ type: 'heal', target: u.id, amount: healed, hp: u.hp });
        }
        break;
      }
      case 'gauge': {
        const list = e.target === 'self' ? [actor] : this.allies(actor);
        for (const u of list) this.addGauge(u, e.amount);
        break;
      }
      default:
        break; // stat_boost / element_damage_boost are passive and leader effects, applied at setup.
    }
  }

  private addBuff(u: Unit, stat: StatKey, amount: number, turns: number) {
    // Same stat and direction refreshes rather than stacks, but never cuts a stronger, longer one short.
    const same = u.buffs.find((b) => b.stat === stat && Math.sign(b.amount) === Math.sign(amount));
    if (same && Math.abs(same.amount) >= Math.abs(amount) && same.turns > turns) return;
    u.buffs = u.buffs.filter((b) => !(b.stat === stat && Math.sign(b.amount) === Math.sign(amount)));
    u.buffs.push({ stat, amount, turns });
    this.emit({ type: 'buff', target: u.id, stat, amount, turns });
  }

  private tickBuffs(units: Unit[]) {
    for (const u of units) u.buffs = u.buffs.map((b) => ({ ...b, turns: b.turns - 1 })).filter((b) => b.turns > 0);
  }

  private emit(e: BattleEvent) { this.log.push(e); }
  private flush(): BattleEvent[] { return this.log.splice(0); }
}
