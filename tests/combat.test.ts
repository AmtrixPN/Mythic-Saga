import { describe, expect, it } from 'vitest';
import { db, hero, simulate, winRate } from './helpers';
import { Battle, GAUGE_MAX } from '../src/combat/battle';
import { matchup } from '../src/combat/elements';
import { createRng } from '../src/core/rng';

describe('elements', () => {
  it('follows the elemental wheel', () => {
    expect(matchup('fire', 'earth')).toBe('weak');
    expect(matchup('earth', 'fire')).toBe('resist');
    expect(matchup('water', 'fire')).toBe('weak');
    expect(matchup('light', 'dark')).toBe('weak');
    expect(matchup('dark', 'light')).toBe('weak');
    expect(matchup('fire', 'light')).toBe('neutral');
  });
});

describe('battle engine', () => {
  it('lets each hero act once per turn', () => {
    const b = new Battle(db, [hero('aurelle', 1, 1)], db.stage('c1_s1'), createRng(1));
    b.start();
    const first = b.act('hero_0', 'attack');
    expect(first.some((e) => e.type === 'hit')).toBe(true);
    expect(b.act('hero_0', 'attack')).toEqual([]);
    b.endTurn();
    expect(b.act('hero_0', 'attack').length).toBeGreaterThan(0);
  });

  it('puts skills on cooldown and gates ultimates on a full gauge', () => {
    const b = new Battle(db, [hero('aurelle', 3, 1)], db.stage('c1_s3'), createRng(1));
    b.start();
    const h = b.heroes[0];
    expect(b.canUse(h, 'ultimate')).toBe(false);
    b.act(h.id, 'skill');
    b.endTurn();
    expect(b.canUse(h, 'skill')).toBe(false);
    h.gauge = GAUGE_MAX;
    expect(b.canUse(h, 'ultimate')).toBe(true);
  });

  it('applies leader skills', () => {
    const plain = new Battle(db, [hero('aurelle', 1, 1)], db.stage('c1_s1'), createRng(1));
    const led = new Battle(db, [hero('aurelle', 6, 1)], db.stage('c1_s1'), createRng(1));
    const base = db.heroTier('aurelle', 6).baseStats.hp;
    expect(plain.heroes[0].maxHp).toBe(db.heroTier('aurelle', 1).baseStats.hp);
    expect(led.heroes[0].maxHp).toBe(Math.round(base * 1.25));
  });

  it('adds companion hits at advanced tiers', () => {
    const b = new Battle(db, [hero('aurelle', 7, 1)], db.stage('c1_s1'), createRng(1));
    b.start();
    for (const e of b.enemies) e.hp = e.maxHp = 1e9;
    const hits = b.act('hero_0', 'skill').filter((e) => e.type === 'hit').length;
    // Grimoire of Chains: 4 hits + 5 companion hits (Thornfang 2 + Bramblehorn 3), on each enemy.
    expect(hits).toBe((4 + 5) * b.enemies.length);
  });

  it('is deterministic for a given seed', () => {
    const team = [hero('aurelle', 2, 10), hero('brann', 1, 5)];
    expect(simulate(team, 'c1_s2', 99).turns).toBe(simulate(team, 'c1_s2', 99).turns);
  });
});

describe('chapter 1 balance', () => {
  it('a new player can clear stage 1 with the starter hero', () => {
    expect(winRate([hero('aurelle', 1, 1)], 'c1_s1')).toBeGreaterThan(0.9);
  });

  it('the boss beats a fresh tier-1 team', () => {
    const team = [hero('aurelle', 1, 5), hero('brann', 1, 1), hero('nerissa', 1, 1), hero('talon', 1, 1)];
    expect(winRate(team, 'c1_s4')).toBeLessThan(0.2);
  });

  it('an evolved, levelled team beats the boss', () => {
    const team = ['aurelle', 'nerissa', 'talon', 'cassian', 'nyx'].map((id) => hero(id, 2, 10));
    expect(winRate(team, 'c1_s4')).toBeGreaterThan(0.8);
  });
});
