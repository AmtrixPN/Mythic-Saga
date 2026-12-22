import { Battle, rollDamage, type Unit } from '../combat/battle';
import type { Matchup } from '../combat/elements';
import type { Rng } from '../core/rng';
import { pick } from '../core/rng';
import type { ContentDB } from '../data/content';
import type { AbilityDef, Element, HeroClass } from '../data/types';
import type { OwnedHero } from '../systems/player';
import { addXp } from '../systems/progression';
import { allCamps, type AreaDef, type FoeRole } from './area';
import { emptyLoot, type Loot, type Pay } from './rewards';
import { TILE, flowField, follow, lineClear, nearestStand, openGate, standable, steps, type Flow, type World } from './world';

/**
 * The open world, moved on in small time steps (pure, no DOM). The player steers the leader; everyone attacks
 * whatever is in reach all the time. Hits drop charge orbs, and picking those up fills everybody's special.
 */
export const CHARGE_MAX = 100;
const ORB_CHARGE = 5;
const LEADER_SPEED = 172;
const SPECIAL_POWER = 1.9;
/** A special that hits "all enemies" reaches this far around the unit. */
export const SPECIAL_RADIUS = 250;
const WAKE_RANGE = 165;
const LEASH = 470;
const REVIVE_AFTER = 11;
const REACH: Record<HeroClass, number> = { warrior: 54, guardian: 50, rogue: 50, summoner: 165, sorcerer: 165, cleric: 150, ranger: 190 };
const SWING = { melee: 0.72, ranged: 0.9 };
const TURN_SECONDS = 5;

export type Act = 'idle' | 'walk' | 'attack' | 'windup' | 'dash' | 'special';
interface Body {
  id: string;
  name: string;
  element: Element;
  x: number;
  y: number;
  /** Which way it looks: a unit vector. */
  fx: number;
  fy: number;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  boost: number;
  act: Act;
  /** Seconds in the current act. */
  t: number;
  cd: number;
  moving: boolean;
  /** Seconds since it was last hit, for the flash. */
  hurtT: number;
  /** ATK and DEF changes from specials. */
  buffs: { stat: 'atk' | 'def'; amount: number; left: number }[];
}
export interface Ally extends Body {
  side: 'team';
  owned: OwnedHero;
  unit: Unit;
  reach: number;
  ranged: boolean;
  special: AbilityDef;
  charge: number;
  /** Seconds since it fell. */
  downT: number;
  calmT: number;
  target: Foe | null;
}
export interface Foe extends Body {
  side: 'foe';
  defId: string;
  role: FoeRole;
  boss: boolean;
  camp: number;
  homeX: number;
  homeY: number;
  awake: boolean;
  goX: number;
  goY: number;
  wait: number;
  pattern: number;
  helpersCalled: number;
  dashHit: boolean;
}
export interface Zone { x: number; y: number; r: number; t: number; dur: number; power: number; from: Foe }
export interface Shot { x: number; y: number; vx: number; vy: number; life: number; element: Element; from: Ally | Foe; to: Foe | null; power: number }
export interface Pickup { kind: 'charge' | 'gold' | 'heart' | 'item'; x: number; y: number; vx: number; vy: number; t: number; value: number; itemId?: string }
export interface Chest { id: string; x: number; y: number; secret: boolean; open: boolean; items: [string, number][] }

export type RoamEvent =
  | { type: 'hit'; id: string; side: 'team' | 'foe'; x: number; y: number; damage: number; crit: boolean; matchup: Matchup; element: Element; special: boolean }
  | { type: 'heal'; id: string; x: number; y: number; amount: number }
  | { type: 'special'; id: string; name: string; radius: number }
  | { type: 'ko'; id: string; side: 'team' | 'foe'; x: number; y: number; boss: boolean }
  | { type: 'slam'; x: number; y: number; r: number }
  | { type: 'wake'; camp: number }
  | { type: 'pickup'; kind: Pickup['kind']; value: number; itemId?: string; x: number; y: number }
  | { type: 'crate'; x: number; y: number }
  | { type: 'chest'; id: string; secret: boolean; x: number; y: number }
  | { type: 'level'; id: string; level: number; x: number; y: number }
  | { type: 'camp'; camp: number }
  | { type: 'helpers' }
  | { type: 'gate' }
  | { type: 'revive'; id: string }
  | { type: 'defeat' };

export class Roam {
  readonly input = { move: { x: 0, y: 0 }, auto: false, autoSpecials: false };
  team: Ally[];
  foes: Foe[] = [];
  zones: Zone[] = [];
  shots: Shot[] = [];
  pickups: Pickup[] = [];
  chests: Chest[];
  crates: { x: number; y: number }[];
  cleared: boolean[];
  /** The enemy the player tapped, attacked first by everyone. */
  focus: Foe | null = null;
  time = 0;
  fallen = false;
  private events: RoamEvent[] = [];
  private loot: Loot = emptyLoot();
  private ids = 0;
  private toLeader: Flow;
  private leaderFlowT = 0;
  private leaderCell = -1;
  private goal: { x: number; y: number; flow: Flow } | null = null;
  private readonly hunt: { foe: Foe | null; at: number; flow: Flow };
  private rest: { x: number; y: number };
  private slotX = 0;
  private slotY = 1;

  constructor(
    private readonly db: ContentDB,
    readonly area: AreaDef,
    readonly world: World,
    team: OwnedHero[],
    private readonly rng: Rng,
    private readonly pay: Pay,
    private readonly smithLevel = 1,
  ) {
    const start = { x: area.start.x * TILE, y: area.start.y * TILE };
    this.rest = start;
    this.team = this.stats(team).map((unit, i): Ally => {
      const cls = db.hero(unit.defId).heroClass;
      const a = unit.abilities;
      return {
        side: 'team', id: unit.id, name: unit.name, element: unit.element, owned: { ...team[i] }, unit, x: start.x + (i % 2 ? 26 : -26) * Math.ceil(i / 2), y: start.y + i * 9, fx: 1, fy: 0,
        hp: unit.maxHp, maxHp: unit.maxHp, atk: unit.stats.atk, def: unit.stats.def, boost: unit.damageBoost, act: 'idle', t: 0, cd: 0, moving: false, hurtT: 9, buffs: [],
        reach: REACH[cls], ranged: REACH[cls] > 100, special: db.ability(a.ultimate ?? a.skill ?? a.attack), charge: 0, downT: 0, calmT: 9, target: null,
      };
    });
    this.chests = area.chests.map((c) => ({ id: c.id, x: c.x * TILE, y: c.y * TILE, secret: !!c.secret, open: false, items: c.items }));
    this.crates = world.props.filter((p) => p.kind === 'crate').map((p) => ({ x: p.x, y: p.y }));
    this.cleared = allCamps(area).map(() => false);
    // Packs on the trails share the camp code but are numbered after the camps, so they never count as one.
    [...allCamps(area), ...area.packs].forEach((c, i) => c.foes.forEach((id, k) => {
      const angle = (k / c.foes.length) * Math.PI * 2 + 0.5, boss = db.enemy(id).boss;
      this.addFoe(id, i, c.x * TILE + (boss ? 0 : Math.cos(angle) * (c.foes.length > 3 ? 88 : 30)), c.y * TILE + (boss ? 44 : 14 + Math.sin(angle) * (c.foes.length > 3 ? 60 : 24)));
    }));
    this.toLeader = flowField(world, start.x, start.y);
    this.hunt = { foe: null, at: 0, flow: new Uint16Array(this.toLeader.length) };
  }

  /** The unit the player steers: the first in the team that is still standing. */
  get leader(): Ally { return this.team.find((u) => u.hp > 0) ?? this.team[0]; }
  get won(): boolean { return this.cleared[this.cleared.length - 1]; }
  get bossFoe(): Foe | undefined { return this.foes.find((f) => f.boss); }
  drain(): RoamEvent[] { return this.events.splice(0); }
  takeLoot(): Loot { const l = this.loot; this.loot = emptyLoot(); return l; }

  step(dt: number) {
    if (this.fallen) return;
    this.time += dt;
    for (const b of [...this.team, ...this.foes]) {
      b.t += dt; b.hurtT += dt; b.cd -= dt; b.moving = false;
      if (b.buffs.length) { for (const x of b.buffs) x.left -= dt; b.buffs = b.buffs.filter((x) => x.left > 0); }
    }
    this.updateLeaderFlow(dt);
    for (const u of this.team) this.stepAlly(u, dt);
    for (const f of [...this.foes]) if (f.hp > 0) this.stepFoe(f, dt);
    this.stepZones(dt);
    this.stepShots(dt);
    this.stepPickups(dt);
    this.separate();
    this.foes = this.foes.filter((f) => f.hp > 0);
    if (this.focus && this.focus.hp <= 0) this.focus = null;
  }

  // ---------------------------------------------------------------- team

  private stats(team: OwnedHero[]): Unit[] {
    // The battle engine already works out gear, passives and the leader skill.
    return new Battle(this.db, team, [...this.db.stages.values()][0], this.rng, { smithLevel: this.smithLevel }).heroes;
  }

  private stepAlly(u: Ally, dt: number) {
    if (u.hp <= 0) {
      u.downT += dt;
      if (u.downT > REVIVE_AFTER) {
        const p = nearestStand(this.world, this.leader.x + 20, this.leader.y + 10);
        u.x = p.x; u.y = p.y; u.hp = Math.round(u.maxHp * 0.5); u.act = 'idle'; u.calmT = 0;
        this.events.push({ type: 'revive', id: u.id });
      }
      return;
    }
    u.calmT += dt;
    if (u.calmT > 4 && u.hp < u.maxHp) u.hp = Math.min(u.maxHp, u.hp + u.maxHp * 0.07 * dt);
    if ((u.act === 'attack' && u.t > 0.42) || (u.act === 'special' && u.t > 0.6)) u.act = 'idle';

    const lead = u === this.leader;
    const steer = this.input.move, push = Math.hypot(steer.x, steer.y);
    u.target = this.chooseTarget(u, lead);
    if (lead) {
      if (push > 0.12) this.walk(u, steer.x / Math.max(1, push), steer.y / Math.max(1, push), LEADER_SPEED, dt);
      else if (this.input.auto) this.autoWalk(u, dt);
      if (u.moving) { const k = Math.min(1, dt * 6); this.slotX += (-u.fx - this.slotX) * k; this.slotY += (-u.fy - this.slotY) * k; }
    } else this.stepFollower(u, dt, push > 0.12);

    if (u.target) this.tryAttack(u, u.target);
    if (this.input.autoSpecials && u.charge >= CHARGE_MAX && this.specialUseful(u)) this.special(u.id);
  }

  private awakeFoes() { return this.foes.filter((f) => f.awake && f.hp > 0); }

  private chooseTarget(u: Ally, lead: boolean): Foe | null {
    let best: Foe | null = null, score = Infinity;
    for (const f of this.foes) {
      if (f.hp <= 0) continue;
      const d = Math.hypot(f.x - u.x, f.y - u.y);
      // The leader strikes anything in reach. The others join in once a camp is awake.
      const limit = lead ? (f.awake && this.input.auto ? 420 : u.reach + (f.boss ? 24 : 6)) : f.awake || f === this.leader.target ? 330 : 0;
      if (d > limit) continue;
      const s = d - (f === this.focus ? 1000 : 0) - (f === u.target ? 30 : 0);
      if (s < score) { score = s; best = f; }
    }
    return best;
  }

  private tryAttack(u: Ally, f: Foe) {
    const d = Math.hypot(f.x - u.x, f.y - u.y);
    if (d > u.reach + (f.boss ? 24 : 6) || u.cd > 0 || u.act === 'special') return;
    if (u.ranged && !lineClear(this.world, u.x, u.y, f.x, f.y)) return;
    u.cd = u.ranged ? SWING.ranged : SWING.melee;
    u.act = 'attack'; u.t = 0;
    this.face(u, f.x - u.x, f.y - u.y);
    if (u.ranged) {
      const len = Math.max(1, d);
      this.shots.push({ x: u.x, y: u.y - 34, vx: ((f.x - u.x) / len) * 430, vy: ((f.y - u.y) / len) * 430, life: 1.2, element: u.element, from: u, to: f, power: 1.15 });
    } else this.strike(u, f, 1, false);
  }

  private stepFollower(u: Ally, dt: number, steering: boolean) {
    const l = this.leader, away = Math.hypot(l.x - u.x, l.y - u.y);
    if (away > 540) { const p = nearestStand(this.world, l.x + this.slotX * 40, l.y + this.slotY * 40); u.x = p.x; u.y = p.y; return; }
    if (this.dodge(u, dt)) return;
    const f = u.target;
    if (f && away < (steering ? 210 : 330)) {
      const d = Math.hypot(f.x - u.x, f.y - u.y);
      if (d > u.reach - 8) { this.goTo(u, f.x, f.y, 178, dt, null); return; }
      if (lineClear(this.world, u.x, u.y, f.x, f.y)) return;
    }
    // Two pairs behind the leader, like a small march.
    const i = this.team.filter((x) => x !== l).indexOf(u), row = 50 + Math.floor(i / 2) * 48, side = (i % 2 ? 1 : -1) * 34;
    const tx = l.x + this.slotX * row - this.slotY * side, ty = l.y + (this.slotY * row + this.slotX * side) * 0.8;
    const d = Math.hypot(tx - u.x, ty - u.y);
    if (d > (l.moving ? 6 : 26)) this.goTo(u, tx, ty, Math.min(LEADER_SPEED * 1.45, LEADER_SPEED * 0.55 + d * 2.2), dt, this.toLeader);
    else if (!l.moving) return;
  }

  /** Walks out of a marked slam. Units do this by themselves; the leader only in auto mode. */
  private dodge(u: Ally, dt: number): boolean {
    for (const z of this.zones) {
      const dx = u.x - z.x, dy = (u.y - z.y) * 1.4, d = Math.hypot(dx, dy);
      if (d > z.r + 8 || z.t < 0.25) continue;
      const a = d < 2 ? 1 : dx / d, b = d < 2 ? 0 : dy / d;
      this.walk(u, a, b, LEADER_SPEED * 0.8, dt);
      return true;
    }
    return false;
  }

  /** Auto mode: fight what is awake, pick up what is close, then the nearest camp or chest, and the boss last. */
  private autoWalk(u: Ally, dt: number) {
    if (this.dodge(u, dt)) return;
    if (u.target) {
      const f = u.target, d = Math.hypot(f.x - u.x, f.y - u.y);
      if (!lineClear(this.world, u.x, u.y, f.x, f.y)) this.goTo(u, f.x, f.y, LEADER_SPEED, dt, this.huntFlow(f));
      else if (d > u.reach - 8) this.goTo(u, f.x, f.y, LEADER_SPEED, dt, null);
      else if (u.ranged && d < 95 && d > 1 && u.cd > 0.15) this.walk(u, (u.x - f.x) / d, (u.y - f.y) / d, LEADER_SPEED * 0.75, dt);
      return;
    }
    const near = this.pickups.find((p) => p.t > 0.4 && Math.hypot(p.x - u.x, p.y - u.y) < 200 && lineClear(this.world, u.x, u.y, p.x, p.y));
    if (near) { this.goTo(u, near.x, near.y, LEADER_SPEED, dt, null); return; }
    // Catch your breath before the next fight.
    if (this.team.some((x) => x.hp < x.maxHp * 0.6)) return;
    if (!this.goal) this.goal = this.nextGoal(u);
    if (this.goal) this.goTo(u, this.goal.x, this.goal.y, LEADER_SPEED, dt, this.goal.flow);
  }

  /** The way to an enemy that is out of sight, refreshed as it moves. */
  private huntFlow(f: Foe): Flow {
    if (this.hunt.foe !== f || this.time - this.hunt.at > 0.5) { flowField(this.world, f.x, f.y, this.hunt.flow); this.hunt.foe = f; this.hunt.at = this.time; }
    return this.hunt.flow;
  }

  private nextGoal(u: Ally): Roam['goal'] {
    const camps = allCamps(this.area), last = camps.length - 1;
    const from = flowField(this.world, u.x, u.y);
    const spots = [
      ...camps.flatMap((c, i) => (i < last && !this.cleared[i] ? [this.foes.find((f) => f.camp === i) ?? { x: c.x * TILE, y: c.y * TILE + 30 }] : [])),
      ...this.chests.filter((c) => !c.secret && !c.open).map((c) => ({ x: c.x, y: c.y + 14 })),
    ];
    if (!spots.length && !this.cleared[last]) spots.push(this.bossFoe ?? { x: camps[last].x * TILE, y: camps[last].y * TILE + 50 });
    let best: { x: number; y: number } | null = null, short = Infinity;
    for (const s of spots) { const p = nearestStand(this.world, s.x, s.y), n = steps(this.world, from, p.x, p.y); if (n < short) { short = n; best = p; } }
    return best && { ...best, flow: flowField(this.world, best.x, best.y) };
  }

  private specialUseful(u: Ally): boolean {
    if (u.special.power <= 0) return this.awakeFoes().length > 0;
    return this.foes.some((f) => f.awake && Math.hypot(f.x - u.x, f.y - u.y) < SPECIAL_RADIUS * 0.8);
  }

  /** Uses a unit's special. False when it is not charged or the unit is down. */
  special(id: string): boolean {
    const u = this.team.find((x) => x.id === id);
    if (!u || u.hp <= 0 || u.charge < CHARGE_MAX || this.fallen) return false;
    const a = u.special;
    u.charge = 0; u.act = 'special'; u.t = 0; u.cd = 0.5;
    const near = this.foes.filter((f) => f.hp > 0 && Math.hypot(f.x - u.x, f.y - u.y) < SPECIAL_RADIUS).sort((p, q) => Math.hypot(p.x - u.x, p.y - u.y) - Math.hypot(q.x - u.x, q.y - u.y));
    this.events.push({ type: 'special', id: u.id, name: a.name, radius: a.target === 'single_enemy' ? 0 : SPECIAL_RADIUS });
    if (near[0]) this.face(u, near[0].x - u.x, near[0].y - u.y);
    if (a.power > 0 && near.length) {
      const per = (a.power * SPECIAL_POWER) / a.hits;
      const one = this.focus && near.includes(this.focus) ? this.focus : u.target && near.includes(u.target) ? u.target : near[0];
      for (let i = 0; i < a.hits; i++) {
        const alive = near.filter((f) => f.hp > 0);
        if (!alive.length) break;
        const list = a.target === 'all_enemies' ? alive : a.target === 'random_enemies' ? [pick(this.rng, alive)] : [one.hp > 0 ? one : alive[0]];
        for (const f of list) this.strike(u, f, per * (a.target === 'random_enemies' ? 1.5 : 1), true);
      }
    }
    const standing = this.team.filter((x) => x.hp > 0);
    for (const e of a.effects) {
      if (e.type === 'heal') {
        const list = e.target === 'self' ? [u] : e.target === 'lowest_ally' ? [[...standing].sort((p, q) => p.hp / p.maxHp - q.hp / q.maxHp)[0]] : standing;
        for (const x of list) this.heal(x, Math.round(u.unit.stats.rec * e.power * 1.6));
      } else if (e.type === 'gauge') for (const x of e.target === 'self' ? [u] : standing) x.charge = Math.min(CHARGE_MAX, x.charge + e.amount * 0.5);
      else if ((e.type === 'buff' || e.type === 'debuff') && (e.stat === 'atk' || e.stat === 'def')) {
        const list: Body[] = e.type === 'debuff' ? near.filter((f) => f.hp > 0) : e.target === 'self' ? [u] : standing;
        const amount = e.type === 'debuff' ? -e.amount : e.amount, stat = e.stat;
        for (const x of list) x.buffs = [...x.buffs.filter((b) => b.stat !== stat || Math.sign(b.amount) !== Math.sign(amount)), { stat, amount, left: e.turns * TURN_SECONDS }];
      }
    }
    return true;
  }

  private strike(u: Ally, f: Foe, power: number, special: boolean) {
    if (f.hp <= 0) return;
    if (!f.awake) this.wake(f.camp);
    const roll = rollDamage(this.rng, { atk: this.stat(u, 'atk'), element: u.element, boost: u.boost }, { def: this.stat(f, 'def'), element: f.element }, power);
    f.hp = Math.max(0, f.hp - roll.damage);
    f.hurtT = 0;
    this.events.push({ type: 'hit', id: f.id, side: 'foe', x: f.x, y: f.y, ...roll, element: u.element, special });
    if (!f.boss) { const d = Math.max(1, Math.hypot(f.x - u.x, f.y - u.y)), k = special ? 5 : roll.crit ? 12 : 6; this.nudge(f, ((f.x - u.x) / d) * k, ((f.y - u.y) / d) * k); }
    // Small teams hit less often, so each of their hits is likelier to drop an orb.
    if (!special && this.rng() < Math.min(0.55, 1.15 / this.team.length)) this.drop('charge', f.x, f.y, ORB_CHARGE);
    if (f.hp === 0) this.beat(f);
  }

  private beat(f: Foe) {
    this.events.push({ type: 'ko', id: f.id, side: 'foe', x: f.x, y: f.y, boss: f.boss });
    this.zones = this.zones.filter((z) => z.from !== f);
    for (let i = 0; i < (f.boss ? 8 : 2); i++) this.drop('charge', f.x, f.y, ORB_CHARGE);
    const helper = f.camp < 0;
    if (!helper) {
      const coins = f.boss ? 10 : 3;
      for (let i = 0; i < coins; i++) this.drop('gold', f.x, f.y, Math.ceil(this.pay.killGold / coins));
      this.addXp(this.pay.killXp);
    }
    if (this.rng() < 0.22) this.drop('heart', f.x, f.y, 0.12);
    // Whoever the boss called runs off when it falls.
    if (f.boss) for (const h of this.foes) if (h.camp < 0 && h.hp > 0) { h.hp = 0; this.events.push({ type: 'ko', id: h.id, side: 'foe', x: h.x, y: h.y, boss: false }); }
    const camp = f.camp;
    if (camp >= 0 && camp < this.cleared.length && !this.foes.some((x) => x.camp === camp && x.hp > 0)) this.clearCamp(camp);
  }

  private clearCamp(camp: number) {
    this.cleared[camp] = true;
    this.goal = null;
    const last = this.cleared.length - 1, c = allCamps(this.area)[camp];
    this.addXp(camp === last ? this.pay.bossXp : this.pay.campXp);
    this.events.push({ type: 'camp', camp });
    this.rest = { x: c.x * TILE, y: c.y * TILE + 60 };
    if (camp !== last && this.cleared.slice(0, last).every(Boolean)) { openGate(this.world); this.events.push({ type: 'gate' }); }
  }

  /** Everyone gets the XP at once. Levels count straight away, and the save adds the same XP later. */
  private addXp(xp: number) {
    this.loot.xp += xp;
    const up = this.team.filter((u) => addXp(this.db, u.owned, xp).levelsGained > 0);
    if (!up.length) return;
    this.stats(this.team.map((u) => u.owned)).forEach((unit, i) => {
      const u = this.team[i], more = unit.maxHp - u.maxHp;
      u.unit = unit; u.maxHp = unit.maxHp; u.atk = unit.stats.atk; u.def = unit.stats.def; u.boost = unit.damageBoost;
      if (u.hp > 0) u.hp = Math.min(u.maxHp, u.hp + Math.max(0, more) + (up.includes(u) ? u.maxHp * 0.25 : 0));
    });
    for (const u of up) this.events.push({ type: 'level', id: u.id, level: u.owned.level, x: u.x, y: u.y });
  }

  private heal(u: Ally, amount: number) {
    const got = Math.round(Math.min(amount, u.maxHp - u.hp));
    u.hp += got;
    if (got > 0) this.events.push({ type: 'heal', id: u.id, x: u.x, y: u.y, amount: got });
  }

  /** Damage to one of the player's units. */
  hurt(u: Ally, damage: number, from?: Foe, crit = false, matchup: Matchup = 'neutral') {
    if (u.hp <= 0) return;
    u.hp = Math.max(0, u.hp - damage);
    u.hurtT = 0; u.calmT = 0;
    this.events.push({ type: 'hit', id: u.id, side: 'team', x: u.x, y: u.y, damage: Math.round(damage), crit, matchup, element: from?.element ?? 'earth', special: false });
    if (u.hp > 0) return;
    u.downT = 0; u.target = null; u.charge = 0;
    this.events.push({ type: 'ko', id: u.id, side: 'team', x: u.x, y: u.y, boss: false });
    if (!this.team.some((x) => x.hp > 0)) { this.fallen = true; this.events.push({ type: 'defeat' }); }
  }

  /** After a defeat: back to the last camp the team cleared, rested. Unfinished camps recover, but a little weaker each time. */
  regroup() {
    this.fallen = false;
    this.zones = []; this.shots = []; this.goal = null; this.focus = null;
    this.team.forEach((u, i) => {
      const p = nearestStand(this.world, this.rest.x + (i % 2 ? 26 : -26) * Math.ceil(i / 2), this.rest.y + i * 9);
      Object.assign(u, { x: p.x, y: p.y, hp: u.maxHp, act: 'idle', downT: 0, cd: 0.4, buffs: [] });
    });
    this.foes = this.foes.filter((f) => f.camp >= 0);
    for (const f of this.foes) { f.maxHp = Math.round(f.maxHp * 0.85); f.atk *= 0.82; }
    for (const f of this.foes) Object.assign(f, { x: f.homeX, y: f.homeY, hp: f.maxHp, awake: false, act: 'idle', helpersCalled: 0, buffs: [] });
    this.leaderCell = -1;
  }

  // ---------------------------------------------------------------- enemies

  /** Enemies are as strong as the team needs: this many hits to beat, this share of a unit's HP per blow. */
  private addFoe(defId: string, camp: number, x: number, y: number): Foe {
    const def = this.db.enemy(defId), role = this.area.foes[defId], n = this.team.length;
    const avg = (k: 'atk' | 'def' | 'maxHp') => this.team.reduce((s, u) => s + u[k], 0) / n;
    const guard = 60, hits = 1.3 + n * 2.6, blow = 0.027 + n * 0.0125;
    const p = nearestStand(this.world, x, y);
    const maxHp = Math.round(avg('atk') * (300 / (300 + guard)) * hits * role.hp * (role.move === 'boss' ? 0.4 + n * 0.12 : 1));
    const f: Foe = {
      side: 'foe', id: `foe_${this.ids++}`, defId, name: def.name, element: def.element, role, boss: def.boss, camp, x: p.x, y: p.y, homeX: p.x, homeY: p.y, goX: p.x, goY: p.y,
      fx: this.rng() < 0.5 ? -1 : 1, fy: 0, hp: maxHp, maxHp, atk: avg('maxHp') * blow * role.atk * ((300 + avg('def')) / 300), def: guard, boost: 0, act: 'idle', t: 0, cd: 0.5, moving: false, hurtT: 9, buffs: [],
      awake: false, wait: this.rng() * 3, pattern: 0, helpersCalled: 0, dashHit: false,
    };
    this.foes.push(f);
    return f;
  }

  private wake(camp: number) {
    let any = false;
    for (const f of this.foes) if (f.camp === camp && !f.awake) { f.awake = true; f.cd = 0.45 + this.rng() * 0.9; any = true; }
    if (any && camp >= 0 && camp < this.cleared.length) this.events.push({ type: 'wake', camp });
  }

  private stepFoe(f: Foe, dt: number) {
    const standing = this.team.filter((u) => u.hp > 0);
    let prey: Ally | undefined, d = Infinity;
    for (const u of standing) { const q = Math.hypot(u.x - f.x, u.y - f.y) - (u === this.leader ? 25 : 0); if (q < d) { d = q; prey = u; } }
    if (!prey) return;
    d = Math.hypot(prey.x - f.x, prey.y - f.y);
    if (!f.awake) {
      if (d < WAKE_RANGE && lineClear(this.world, f.x, f.y, prey.x, prey.y)) { this.wake(f.camp); return; }
      if (f.hp < f.maxHp) f.hp = Math.min(f.maxHp, f.hp + f.maxHp * 0.25 * dt);
      f.wait -= dt;
      if (f.wait <= 0) { f.wait = 2 + this.rng() * 4; f.goX = f.homeX + (this.rng() - 0.5) * 70; f.goY = f.homeY + (this.rng() - 0.5) * 50; }
      if (Math.hypot(f.goX - f.x, f.goY - f.y) > 6) this.goTo(f, f.goX, f.goY, f.role.speed * 0.4, dt, null);
      return;
    }
    // Nobody left near the camp: go home and rest.
    if (f.camp >= 0 && Math.hypot(this.leader.x - f.homeX, this.leader.y - f.homeY) > LEASH) {
      for (const x of this.foes) if (x.camp === f.camp) { x.awake = false; x.goX = x.homeX; x.goY = x.homeY; x.wait = 6; x.act = 'idle'; }
      this.zones = this.zones.filter((z) => z.from.camp !== f.camp);
      return;
    }
    if (f.act === 'dash') {
      this.nudge(f, f.fx * 330 * dt, f.fy * 330 * dt); f.moving = true;
      if (!f.dashHit) for (const u of standing) if (Math.hypot(u.x - f.x, u.y - f.y) < 26) { f.dashHit = true; this.blow(f, u, 1); break; }
      if (f.t > 0.34) f.act = 'idle';
      return;
    }
    if (f.act === 'windup') { if (f.t >= this.windup(f)) this.release(f, prey, d); return; }
    if (f.act === 'attack') { if (f.t > 0.35) f.act = 'idle'; return; }
    if (f.boss) this.callHelpers(f);
    if (d > f.role.reach - (f.role.move === 'throw' ? 30 : 6)) this.goTo(f, prey.x, prey.y, f.role.speed, dt, this.toLeader);
    else this.face(f, prey.x - f.x, prey.y - f.y);
    if (f.cd <= 0 && d < f.role.reach + (f.boss ? 50 : 0)) {
      f.act = 'windup'; f.t = 0;
      this.face(f, prey.x - f.x, prey.y - f.y);
      if (f.role.move === 'hop') this.zones.push({ x: prey.x, y: prey.y, r: 34, t: 0, dur: 0.75, power: 1, from: f });
      if (f.boss) {
        f.pattern++;
        const p = f.pattern % 3;
        if (p === 1) this.zones.push({ x: f.x + f.fx * 46, y: f.y + f.fy * 34, r: 82, t: 0, dur: 0.95, power: 1.5, from: f });
        if (p === 2) for (const u of standing.slice(0, 3)) this.zones.push({ x: u.x, y: u.y, r: 46, t: 0, dur: 1.05, power: 1.1, from: f });
      }
    }
  }

  private windup(f: Foe) { return f.boss ? (f.pattern % 3 ? 1 : 0.55) : f.role.move === 'hop' ? 0.7 : f.role.move === 'lunge' ? 0.5 : 0.45; }

  private release(f: Foe, prey: Ally, d: number) {
    f.act = 'attack'; f.t = 0; f.cd = f.role.every * (0.85 + this.rng() * 0.3);
    switch (f.role.move) {
      case 'melee': if (d < f.role.reach + 12) this.blow(f, prey, 1); break;
      case 'lunge': f.act = 'dash'; f.dashHit = false; break;
      case 'throw': {
        const len = Math.max(1, d);
        this.face(f, prey.x - f.x, prey.y - f.y);
        this.shots.push({ x: f.x, y: f.y - 30, vx: ((prey.x - f.x) / len) * 225, vy: ((prey.y - f.y) / len) * 225, life: 1.5, element: f.element, from: f, to: null, power: 1 });
        break;
      }
      case 'boss': if (f.pattern % 3 === 0 && d < f.role.reach + 24) this.blow(f, prey, 1.2); break;
      case 'hop': break; // the marked landing spot does the damage
    }
  }

  private callHelpers(f: Foe) {
    const below = this.area.boss.helpersBelow[f.helpersCalled];
    if (below === undefined || f.hp > f.maxHp * below) return;
    f.helpersCalled++;
    this.area.boss.helpers.forEach((id, i) => { const h = this.addFoe(id, -1, f.homeX + (i ? 150 : -150), f.homeY + 30); h.awake = true; h.cd = 1; });
    this.events.push({ type: 'helpers' });
  }

  private blow(f: Foe, u: Ally, power: number) {
    const r = rollDamage(this.rng, { atk: this.stat(f, 'atk'), element: f.element, boost: 0 }, { def: this.stat(u, 'def'), element: u.element }, power);
    // The leader can be steered out of trouble, so the others are hit a little softer.
    this.hurt(u, Math.max(1, Math.round(r.damage * (u === this.leader ? 1 : 0.75))), f, r.crit, r.matchup);
  }

  // ---------------------------------------------------------------- things in the air and on the ground

  private stepZones(dt: number) {
    for (const z of [...this.zones]) {
      z.t += dt;
      if (z.t < z.dur) continue;
      this.zones.splice(this.zones.indexOf(z), 1);
      this.events.push({ type: 'slam', x: z.x, y: z.y, r: z.r });
      if (z.from.role.move === 'hop') { const p = nearestStand(this.world, z.x, z.y - 14); z.from.x = p.x; z.from.y = p.y; }
      for (const u of this.team) if (u.hp > 0 && Math.hypot(u.x - z.x, (u.y - z.y) * 1.4) < z.r) this.blow(z.from, u, z.power);
    }
  }

  private stepShots(dt: number) {
    this.shots = this.shots.filter((s) => {
      s.life -= dt;
      if (s.to) {
        // The team's shots follow their target; enemy shots fly straight, so they can be dodged.
        const dx = s.to.x - s.x, dy = s.to.y - 30 - s.y, d = Math.max(1, Math.hypot(dx, dy));
        s.vx = (dx / d) * 430; s.vy = (dy / d) * 430;
        if (d < 18) { this.strike(s.from as Ally, s.to, s.power, false); return false; }
        if (s.to.hp <= 0) return false;
      }
      s.x += s.vx * dt; s.y += s.vy * dt;
      if (!s.to) for (const u of this.team) if (u.hp > 0 && Math.hypot(u.x - s.x, u.y - 30 - s.y) < 20) { this.blow(s.from as Foe, u, s.power); return false; }
      return s.life > 0;
    });
  }

  private drop(kind: Pickup['kind'], x: number, y: number, value: number, itemId?: string) {
    const a = this.rng() * Math.PI * 2, v = 50 + this.rng() * 90;
    this.pickups.push({ kind, x, y: y - 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7, t: 0, value, itemId });
  }

  private stepPickups(dt: number) {
    const l = this.leader, standing = this.team.filter((u) => u.hp > 0);
    this.pickups = this.pickups.filter((p) => {
      p.t += dt;
      if (p.t < 0.35) {
        const nx = p.x + p.vx * dt, ny = p.y + p.vy * dt;
        if (standable(this.world, nx, ny)) { p.x = nx; p.y = ny; }
        return true;
      }
      let to: Ally | null = null, near = Infinity;
      for (const u of standing) { const d = Math.hypot(u.x - p.x, u.y - 14 - p.y); if (d < (u === l ? 125 : 55) && d < near) { near = d; to = u; } }
      // Anything already flying to someone keeps flying.
      if (p.t < 90 && !to) return p.kind !== 'charge' || p.t < 25;
      if (!to) return false;
      if (near < 14) { this.collect(p, to); return false; }
      const speed = 170 + (p.t - 0.35) * 260;
      p.x += ((to.x - p.x) / near) * Math.min(speed * dt, near); p.y += ((to.y - 14 - p.y) / near) * Math.min(speed * dt, near);
      return true;
    });
    for (const c of this.chests) if (!c.open && Math.hypot(l.x - c.x, l.y - c.y) < 36) {
      c.open = true; this.goal = null;
      this.events.push({ type: 'chest', id: c.id, secret: c.secret, x: c.x, y: c.y });
      const gold = c.secret ? this.pay.secretGold : this.pay.chestGold;
      for (let i = 0; i < 5; i++) this.drop('gold', c.x, c.y + 14, Math.ceil(gold / 5));
      for (const [id, n] of c.items) this.drop('item', c.x, c.y + 14, n, id);
    }
    this.crates = this.crates.filter((c) => {
      if (!standing.some((u) => Math.hypot(u.x - c.x, u.y - c.y) < 34)) return true;
      this.events.push({ type: 'crate', x: c.x, y: c.y });
      if (this.rng() < 0.4) this.drop('heart', c.x, c.y, 0.12); else for (let i = 0; i < 2; i++) this.drop('gold', c.x, c.y, Math.ceil(this.pay.killGold / 4));
      return false;
    });
  }

  private collect(p: Pickup, by: Ally) {
    if (p.kind === 'charge') { for (const u of this.team) if (u.hp > 0) u.charge = Math.min(CHARGE_MAX, u.charge + p.value); }
    else if (p.kind === 'gold') this.loot.gold += p.value;
    else if (p.kind === 'heart') { for (const u of this.team) if (u.hp > 0) this.heal(u, u.maxHp * p.value); }
    else this.loot.items[p.itemId!] = (this.loot.items[p.itemId!] ?? 0) + p.value;
    this.events.push({ type: 'pickup', kind: p.kind, value: p.value, itemId: p.itemId, x: by.x, y: by.y });
  }

  // ---------------------------------------------------------------- moving

  private stat(b: Body, k: 'atk' | 'def') { return b[k] * Math.max(0.2, 1 + b.buffs.reduce((s, x) => s + (x.stat === k ? x.amount : 0), 0)); }

  private face(b: Body, x: number, y: number) { const d = Math.hypot(x, y); if (d > 0.01) { b.fx = x / d; b.fy = y / d; } }

  /** Moves by an offset, sliding along whatever is in the way. */
  private nudge(b: Body, dx: number, dy: number) {
    if (standable(this.world, b.x + dx, b.y)) b.x += dx;
    if (standable(this.world, b.x, b.y + dy)) b.y += dy;
  }

  private walk(b: Body, x: number, y: number, speed: number, dt: number) {
    this.nudge(b, x * speed * dt, y * speed * dt);
    b.moving = true;
    if (b.act !== 'attack' && b.act !== 'special') this.face(b, x, y);
  }

  /** Walks towards a point: straight if the way is free, else along `flow` (the way to the leader by default). */
  private goTo(b: Body, x: number, y: number, speed: number, dt: number, flow: Flow | null) {
    let tx = x, ty = y;
    if (!lineClear(this.world, b.x, b.y, x, y)) {
      const p = follow(this.world, flow ?? this.toLeader, b.x, b.y);
      if (p) { tx = p.x; ty = p.y; }
    }
    const dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy);
    if (d < 1) return;
    const v = Math.min(speed, d / dt);
    this.walk(b, dx / d, dy / d, v, dt);
  }

  private updateLeaderFlow(dt: number) {
    this.leaderFlowT -= dt;
    const l = this.leader, cell = Math.floor(l.y / 16) * this.world.cols + Math.floor(l.x / 16);
    if (this.leaderFlowT > 0 || cell === this.leaderCell) return;
    this.leaderCell = cell; this.leaderFlowT = 0.3;
    flowField(this.world, l.x, l.y, this.toLeader);
  }

  /** Keeps bodies from standing inside each other. Nobody pushes the leader around. */
  private separate() {
    const all: (Ally | Foe)[] = [...this.team.filter((u) => u.hp > 0), ...this.foes.filter((f) => f.awake && f.hp > 0)], l = this.leader;
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
      const a = all[i], b = all[j], room = (a.side === 'foe' && a.boss) || (b.side === 'foe' && b.boss) ? 44 : a.side === b.side ? 34 : 27;
      const dx = b.x - a.x, dy = (b.y - a.y) * 1.3, d = Math.hypot(dx, dy);
      if (d >= room) continue;
      const push = Math.min(3, (room - d) * 0.25), ux = d < 0.1 ? 1 : dx / d, uy = d < 0.1 ? 0 : dy / d;
      const still = (x: Ally | Foe) => x === l || (x.side === 'foe' && x.boss);
      if (!still(a)) this.nudge(a, -ux * push, -uy * push);
      if (!still(b)) this.nudge(b, ux * push, uy * push);
    }
  }
}
