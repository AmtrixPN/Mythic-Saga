import { describe, expect, it } from 'vitest';
import { createRng } from '../src/core/rng';
import { newPlayer, type OwnedHero } from '../src/systems/player';
import { currentStage } from '../src/systems/story';
import { wilds } from '../src/roam/area';
import { bank, grantCampSpoils, payFor } from '../src/roam/rewards';
import { CHARGE_MAX, Roam } from '../src/roam/sim';
import { TILE, buildWorld, flowField, openGate, reachable, standable } from '../src/roam/world';
import { push } from '../src/ui/roam/stick';
import { db, hero } from './helpers';

const five = () => ['brann', 'nerissa', 'aurelle', 'talon', 'cassian'].map((id) => hero(id, 1, 5));
const make = (team: OwnedHero[] = five(), seed = 1) => new Roam(db, wilds, buildWorld(wilds), team, createRng(seed), payFor(wilds, currentStage(db, newPlayer('t', 'brann'))));
const DT = 1 / 30;
function run(r: Roam, seconds: number, until?: () => boolean) {
  const events = [];
  for (let t = 0; t < seconds; t += DT) { r.step(DT); events.push(...r.drain()); if (until?.()) break; }
  return events;
}
/** Puts the team next to a camp's first enemy. */
function drop(r: Roam, camp: number, dist = 40) {
  const foe = r.foes.find((f) => f.camp === camp)!;
  for (const u of r.team) { u.x = foe.x; u.y = foe.y + dist; }
  return foe;
}

describe('forest map', () => {
  it('lets the team walk to every camp and chest, but not to the boss until the gate opens', () => {
    const w = buildWorld(wilds);
    const from = flowField(w, wilds.start.x * TILE, wilds.start.y * TILE);
    for (const p of [...wilds.camps, ...wilds.chests]) expect(reachable(w, from, p.x * TILE, p.y * TILE + 30), p.id).toBe(true);
    expect(reachable(w, from, wilds.boss.x * TILE, wilds.boss.y * TILE + 60)).toBe(false);
    openGate(w);
    expect(reachable(w, flowField(w, wilds.start.x * TILE, wilds.start.y * TILE), wilds.boss.x * TILE, wilds.boss.y * TILE + 60)).toBe(true);
  });

  it('only uses enemies and items that exist', () => {
    for (const id of Object.keys(wilds.foes)) expect(db.enemies.has(id), id).toBe(true);
    for (const c of [...wilds.camps, wilds.boss]) for (const f of c.foes) expect(wilds.foes[f], f).toBeDefined();
    for (const id of [...wilds.chests.flatMap((c) => c.items.map((i) => i[0])), ...[...wilds.campDrops, ...wilds.bossDrops, ...wilds.bossFirstClear.items].map((d) => d.itemId)]) expect(db.items.has(id), id).toBe(true);
  });
});

describe('moving', () => {
  it('walks the leader with the joystick and brings the team along', () => {
    const r = make();
    r.foes = [];
    const y = r.leader.y;
    r.input.move = { x: 0, y: -1 };
    run(r, 2);
    expect(r.leader.y).toBeLessThan(y - 200);
    for (const u of r.team) expect(Math.hypot(u.x - r.leader.x, u.y - r.leader.y)).toBeLessThan(170);
  });

  it('never walks into trees or water', () => {
    const r = make();
    for (const [x, y] of [[-1, 0], [0, 1], [1, 0.2], [-0.4, -1]]) {
      r.input.move = { x, y };
      for (let t = 0; t < 4; t += DT) { r.step(DT); for (const u of r.team) expect(standable(r.world, u.x, u.y)).toBe(true); }
    }
  });
});

describe('fighting', () => {
  it('keeps attacking enemies in reach without a button, also while walking', () => {
    const r = make([hero('brann', 1, 5)]);
    drop(r, 1);
    const hits: number[] = [];
    let side = 1;
    for (let i = 0; i < 90; i++) { if (i % 10 === 0) side = -side; r.input.move = { x: side * 0.4, y: 0 }; r.step(DT); hits.push(...r.drain().filter((e) => e.type === 'hit' && e.side === 'foe').map(() => i)); }
    expect(hits.length).toBeGreaterThanOrEqual(3);
  });

  it('drops charge orbs from hits, and picking them up charges the whole team', () => {
    const r = make();
    drop(r, 1);
    run(r, 6);
    for (const u of r.team.filter((x) => x.hp > 0)) expect(u.charge).toBeGreaterThan(0);
  });

  it('fires a special only when it is fully charged, then empties it', () => {
    const r = make();
    const foe = drop(r, 1);
    expect(r.special(r.leader.id)).toBe(false);
    r.leader.charge = CHARGE_MAX;
    const before = foe.hp;
    expect(r.special(r.leader.id)).toBe(true);
    expect(r.leader.charge).toBe(0);
    expect(foe.hp).toBeLessThan(before);
  });

  it('leaves specials to the player unless they are set to automatic', () => {
    const go = (auto: boolean) => { const r = make(); r.input.autoSpecials = auto; drop(r, 1); r.leader.charge = CHARGE_MAX; return run(r, 1.5).some((e) => e.type === 'special'); };
    expect(go(false)).toBe(false);
    expect(go(true)).toBe(true);
  });

  it('shows a slam before it lands, so walking away avoids it', () => {
    const slam = (dodge: boolean) => {
      const r = make([hero('cassian', 1, 5)]);
      r.zones.push({ x: r.leader.x, y: r.leader.y, r: 60, t: 0, dur: 0.9, power: 1, from: r.foes[0] });
      r.input.move = dodge ? { x: 0, y: -1 } : { x: 0, y: 0 };
      run(r, 1.2);
      return r.leader.hp < r.leader.maxHp;
    };
    expect(slam(false)).toBe(true);
    expect(slam(true)).toBe(false);
  });

  it('hands control to the next unit when the leader falls, and the fallen unit gets back up', () => {
    const r = make();
    const first = r.leader;
    r.hurt(first, first.maxHp * 2);
    expect(r.leader).not.toBe(first);
    run(r, 20);
    expect(first.hp).toBeGreaterThan(0);
    expect(r.leader).toBe(first);
  });

  it('regroups the team at a safe spot after everyone falls, with the camp restored', () => {
    const r = make();
    const foe = drop(r, 1);
    foe.hp = 1;
    for (const u of r.team) r.hurt(u, u.maxHp * 2);
    expect(r.drain().some((e) => e.type === 'defeat')).toBe(true);
    r.regroup();
    expect(r.team.every((u) => u.hp === u.maxHp)).toBe(true);
    expect(foe.hp).toBe(foe.maxHp);
    expect(Math.hypot(r.leader.x - foe.x, r.leader.y - foe.y)).toBeGreaterThan(300);
  });
});

describe('auto mode', () => {
  it.each([1, 2, 3])('clears every camp, then the boss (seed %i)', (seed) => {
    const r = make(five(), seed);
    r.input.auto = r.input.autoSpecials = true;
    const ev = run(r, 600, () => r.won);
    expect(r.won).toBe(true);
    const order = ev.filter((e) => e.type === 'camp').map((e) => (e as { camp: number }).camp);
    expect(order).toHaveLength(6);
    expect(order[5]).toBe(5);
    expect(ev.filter((e) => e.type === 'defeat')).toHaveLength(0);
  });

  it.each(['brann', 'nerissa', 'aurelle', 'talon', 'cassian', 'nyx'])('is possible for a new player with only %s', (id) => {
    const r = make([hero(id, 1, 1)], 4);
    r.input.auto = r.input.autoSpecials = true;
    let falls = 0;
    for (let t = 0; t < 900 && !r.won; t += DT) { r.step(DT); for (const e of r.drain()) if (e.type === 'defeat') { falls++; r.regroup(); } }
    expect(r.won).toBe(true);
    expect(falls).toBeLessThanOrEqual(3);
  });

  it('sends the remaining enemies back a little weaker after a defeat, so nobody gets stuck', () => {
    const r = make([hero('aurelle', 1, 1)]);
    const boss = r.bossFoe!, hp = boss.maxHp, atk = boss.atk;
    r.hurt(r.leader, 1e9);
    r.regroup();
    expect(boss.maxHp).toBeLessThan(hp);
    expect(boss.atk).toBeLessThan(atk);
    expect(boss.hp).toBe(boss.maxHp);
    expect(r.leader.hp).toBe(r.leader.maxHp);
  });

  it('does not give away the hidden chests', () => {
    const r = make();
    r.input.auto = r.input.autoSpecials = true;
    run(r, 600, () => r.won);
    expect(r.chests.filter((c) => c.secret && c.open)).toHaveLength(0);
    expect(r.chests.filter((c) => !c.secret && c.open)).toHaveLength(3);
  });
});

describe('rewards', () => {
  it('levels the team during the run and banks exactly the same levels in the save', () => {
    const p = newPlayer('t');
    p.heroes = five(); p.team = p.heroes.map((h) => h.uid);
    const r = make(structuredClone(p.heroes));
    r.input.auto = r.input.autoSpecials = true;
    run(r, 600, () => r.won);
    const gold = p.currencies.gold, orbs = p.currencies.orbs;
    bank(db, p, r.takeLoot(), p.team);
    expect(p.heroes.map((h) => [h.level, h.xp])).toEqual(r.team.map((u) => [u.owned.level, u.owned.xp]));
    expect(p.heroes[0].level).toBeGreaterThan(5);
    expect(p.currencies.gold).toBeGreaterThan(gold);
    expect(p.currencies.orbs).toBe(orbs); // charge orbs are not the soul orb currency
    expect(r.takeLoot().gold).toBe(0);
  });

  it('pays camp spoils, lets beaten enemies join, and leaves the story where it was', () => {
    let joined = 0;
    for (let s = 0; s < 80; s++) {
      const p = newPlayer('t', 'brann');
      const at = currentStage(db, p).id;
      const got = grantCampSpoils(db, p, wilds, 1, createRng(s));
      expect(got.gold).toBeGreaterThan(0);
      expect(currentStage(db, p).id).toBe(at);
      joined += got.recruits.length;
    }
    expect(joined).toBeGreaterThan(8);
    expect(joined).toBeLessThan(35);
  });

  it('gives the boss gems once', () => {
    const p = newPlayer('t', 'brann');
    expect(grantCampSpoils(db, p, wilds, 5, createRng(1)).gems).toBe(50);
    expect(grantCampSpoils(db, p, wilds, 5, createRng(2)).gems).toBe(0);
  });
});

describe('joystick', () => {
  it('ignores a resting thumb, and is at full speed well before the rim', () => {
    expect(push(4, -3, 52)).toEqual({ x: 0, y: 0 });
    const soft = push(15, 0, 52), full = push(0, -40, 52), past = push(300, 400, 52);
    expect(soft.x).toBeGreaterThan(0);
    expect(soft.x).toBeLessThan(0.5);
    expect(full.y).toBeCloseTo(-1);
    expect(Math.hypot(past.x, past.y)).toBeCloseTo(1);
  });
});
