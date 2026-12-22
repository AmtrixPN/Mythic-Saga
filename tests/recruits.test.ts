import { afterEach, describe, expect, it } from 'vitest';
import { recruitConfig as cfg } from '../src/data/content';
import { createRng } from '../src/core/rng';
import { deserialize, SAVE_VERSION } from '../src/core/save';
import { newPlayer } from '../src/systems/player';
import { canEvolve, evolve } from '../src/systems/progression';
import { grantStageRewards } from '../src/systems/rewards';
import { disenchant, expandStorage, feed, feedXp, grantRecruitDrops, previewFeed, recruitCount, rollRecruits, storageUpgrade } from '../src/systems/recruits';
import { startExpedition } from '../src/systems/expeditions';
import { Battle } from '../src/combat/battle';
import { db, hero } from './helpers';

const orc = (uid: string, tier: 1 | 2 | 3 | 4 | 5 | 6 = 1, level = 1) => hero('foe_orc_grunt', tier, level, uid);
const drops = { ...cfg.drops };
afterEach(() => { Object.assign(cfg.drops, drops); });

describe('recruits', () => {
  it('makes a unit of every enemy except bosses', () => {
    const normal = [...db.enemies.values()].filter((e) => !e.boss);
    expect(db.recruits.size).toBe(normal.length);
    const text = [...db.recruits.values()].flatMap((r) => r.tiers.flatMap((t) => [t.abilities.attack, t.abilities.skill].map((a) => (a ? db.ability(a).description : ''))));
    expect(text.filter((t) => /hero/i.test(t))).toEqual([]);
  });

  it('keeps recruits a little weaker than heroes of the same tier', () => {
    const power = (s: Record<string, number>) => s.hp / 5 + s.atk + s.def;
    for (let tier = 1; tier <= 6; tier++) {
      const heroes = [...db.heroes.values()].map((h) => power(h.tiers[tier - 1].maxStats));
      const avg = heroes.reduce((a, b) => a + b) / heroes.length;
      for (const r of db.recruits.values()) expect(power(r.tiers[tier - 1].maxStats), r.id).toBeLessThan(avg);
    }
  });

  it('drops one of the beaten enemies in about a quarter of cleared quests', () => {
    const rng = createRng(5);
    const stage = db.stage('c1_s12');
    const here = new Set(stage.waves.flatMap((w) => w.enemies.map((e) => `foe_${e.enemyId}`)));
    let n = 0;
    for (let i = 0; i < 4000; i++) for (const id of rollRecruits(db, stage, rng)) { n++; expect(here.has(id)).toBe(true); }
    expect(n / 4000).toBeGreaterThan(cfg.drops.chance - 0.03);
    expect(n / 4000).toBeLessThan(cfg.drops.chance + 0.03);
  });

  it('can roll for every enemy instead, up to the cap', () => {
    Object.assign(cfg.drops, { roll: 'enemy', chance: 1, maxPerQuest: 2 });
    expect(rollRecruits(db, db.stage('c1_s12'), createRng(1))).toHaveLength(2);
  });

  it('never recruits a boss', () => {
    Object.assign(cfg.drops, { roll: 'enemy', chance: 1, maxPerQuest: 99 });
    const stage = db.stage('c1_s25');
    const got = rollRecruits(db, stage, createRng(1));
    expect(got).toHaveLength(stage.waves.flatMap((w) => w.enemies).filter((e) => !db.enemy(e.enemyId).boss).length);
  });

  it('puts drops in storage, and turns them into orbs when it is full', () => {
    cfg.drops.chance = 1;
    const p = newPlayer('t', 'brann');
    const r = grantStageRewards(db, p, db.stage('c1_s6'), p.team, createRng(2));
    expect(r.recruits).toHaveLength(1);
    expect(r.recruits[0].isNew).toBe(true);
    expect(recruitCount(p)).toBe(1);
    expect(p.currencies.orbs).toBe(r.orbs);
    p.storage.capacity = 1;
    const before = p.currencies.orbs;
    const [full] = grantRecruitDrops(db, p, db.stage('c1_s6'), createRng(3));
    expect(full.orbsInstead).toBe(cfg.disenchantOrbs[0]);
    expect(p.currencies.orbs).toBe(before + full.orbsInstead!);
    expect(recruitCount(p)).toBe(1);
  });

  it('fights in the team', () => {
    const b = new Battle(db, [orc('a', 3, 10)], db.stage('c1_s1'), createRng(1));
    b.start();
    expect(b.act('hero_0', 'attack').some((e) => e.type === 'hit')).toBe(true);
    expect(b.heroes[0].name).toBe('Orc Grunt');
  });

  it('only disenchants spare recruits', () => {
    const p = newPlayer('t', 'brann');
    p.heroes.push(orc('team'), orc('away'), { ...orc('locked'), locked: true }, orc('spare', 2));
    p.team.push('team');
    expect(startExpedition(db, p, 'frontier_woods', 'away', 0).ok).toBe(true);
    const r = disenchant(p, p.heroes.map((u) => u.uid));
    expect(r).toEqual({ count: 1, orbs: cfg.disenchantOrbs[1] });
    expect(p.heroes.map((u) => u.uid)).not.toContain('spare');
    expect(p.heroes).toHaveLength(4);
  });

  it('feeds recruits for XP, more when the element matches', () => {
    const p = newPlayer('t', 'aurelle');
    p.heroes.push(orc('a'), orc('b'));
    const me = p.heroes[0];
    expect(feedXp(db, me, p.heroes[1])).toBe(Math.round(feedXp(db, { heroId: 'brann' }, p.heroes[1]) * cfg.feedElementMatch));
    const plan = previewFeed(db, p, me.uid, ['a', 'b']);
    expect(me.level).toBe(1);
    const r = feed(db, p, me.uid, ['a', 'b', me.uid]);
    expect(me.level).toBe(plan.level);
    expect(me.level).toBeGreaterThan(1);
    expect(r.count).toBe(plan.count);
  });

  it('stops feeding at the max level and keeps the rest', () => {
    const p = newPlayer('t', 'aurelle');
    p.heroes.push(...Array.from({ length: 12 }, (_, i) => orc(`o${i}`)));
    const r = feed(db, p, p.heroes[0].uid, p.heroes.map((u) => u.uid));
    expect(p.heroes[0].level).toBe(db.heroTier('aurelle', 1).maxLevel);
    expect(r.count).toBeLessThan(12);
    expect(recruitCount(p)).toBe(12 - r.count);
  });

  it('evolves with gold and soul orbs up to its own last tier', () => {
    const p = newPlayer('t', 'brann');
    const o = orc('a', 1, 10);
    p.heroes.push(o);
    expect(canEvolve(db, p, o)).toEqual({ ok: false, reason: 'orbs' });
    p.currencies.orbs = cfg.evolveOrbs[0];
    expect(evolve(db, p, o).ok).toBe(true);
    expect(p.currencies.orbs).toBe(0);
    expect(o.tier).toBe(2);
    expect(canEvolve(db, p, orc('b', 6, 60))).toEqual({ ok: false, reason: 'max_tier' });
  });

  it('expands storage for orbs up to the maximum', () => {
    const p = newPlayer('t', 'brann');
    expect(expandStorage(p)).toBe(false);
    p.currencies.orbs = 1e6;
    while (expandStorage(p));
    expect(p.storage.capacity).toBe(cfg.storage.max);
    expect(storageUpgrade(p)).toBeNull();
  });

  it('carries a v6 save over', () => {
    expect(SAVE_VERSION).toBe(7);
    const old = JSON.parse(JSON.stringify(newPlayer('t', 'nyx')));
    delete old.storage; delete old.currencies.orbs;
    old.currencies.gold = 777; old.heroes[0].tier = 4; old.heroes[0].level = 22; old.progress.clearedStages = ['c1_s1'];
    const p = deserialize(JSON.stringify({ version: 6, savedAt: 0, player: old }));
    expect(p.currencies).toEqual({ gems: 500, gold: 777, orbs: 0 });
    expect(p.storage.capacity).toBe(cfg.storage.start);
    expect(p.heroes).toEqual(old.heroes);
    expect(p.team).toEqual(old.team);
    expect(p.progress.clearedStages).toEqual(['c1_s1']);
  });
});
