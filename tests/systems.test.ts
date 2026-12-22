import { describe, expect, it } from 'vitest';
import { db, hero } from './helpers';
import { createRng } from '../src/core/rng';
import { addStarter, newPlayer, STARTER_IDS } from '../src/systems/player';
import { addXp, canEvolve, evolve, heroStats, useTomes } from '../src/systems/progression';
import { activeBanner, rollBanner, summon, type SummonResult } from '../src/systems/gacha';
import { deserialize, loadPlayer, serialize, type SaveStore } from '../src/core/save';
import { grantStageRewards, isStageUnlocked } from '../src/systems/rewards';

describe('progression', () => {
  it('interpolates stats from base to max', () => {
    const t = db.heroTier('aurelle', 1);
    expect(heroStats(db, hero('aurelle', 1, 1))).toEqual(t.baseStats);
    expect(heroStats(db, hero('aurelle', 1, t.maxLevel))).toEqual(t.maxStats);
  });

  it('levels up and caps at the tier max level', () => {
    const h = hero('aurelle', 1, 1);
    addXp(db, h, 1e9);
    expect(h.level).toBe(db.heroTier('aurelle', 1).maxLevel);
    expect(h.xp).toBe(0);
  });

  it('requires max level, gold and materials to evolve', () => {
    const p = newPlayer('Summoner', 'aurelle');
    const h = p.heroes[0];
    expect(canEvolve(db, p, h)).toMatchObject({ ok: false, reason: 'level' });
    h.level = db.heroTier('aurelle', 1).maxLevel;
    p.inventory.sigil_earth = 0;
    expect(canEvolve(db, p, h)).toMatchObject({ ok: false, reason: 'materials' });
    p.inventory.sigil_earth = 3;
    const gold = p.currencies.gold;
    expect(evolve(db, p, h)).toEqual({ ok: true });
    expect(h).toMatchObject({ tier: 2, level: 1 });
    expect(p.inventory.sigil_earth).toBe(0);
    expect(p.currencies.gold).toBe(gold - 500);
  });

  it('cannot evolve past the final tier', () => {
    const p = newPlayer('Summoner', 'aurelle');
    const h = hero('aurelle', 8, 100);
    expect(canEvolve(db, p, h)).toMatchObject({ ok: false, reason: 'max_tier' });
  });

  it('consumes tomes for xp', () => {
    const p = newPlayer('Summoner', 'aurelle');
    const h = p.heroes[0];
    expect(useTomes(db, p, h, 'tome_minor', 2)).toBe(2);
    expect(h.level).toBeGreaterThan(1);
    expect(p.inventory.tome_minor).toBe(3);
  });
});

describe('summoning', () => {
  const banner = db.banner('banner_verdant_grimoire');

  it('rotates the limited-time feature on schedule and keeps the guarantee count', () => {
    const start = Date.parse(banner.rotation!.start), week = banner.rotation!.days * 86_400_000, n = banner.rotation!.features.length;
    const first = activeBanner(banner, start);
    expect(first.banner.featured).toEqual([banner.rotation!.features[0].hero]);
    expect(first.endsAt).toBe(start + week);
    expect(activeBanner(banner, start + week - 1).banner.name).toBe(first.banner.name);
    expect(activeBanner(banner, start + week).banner.featured).toEqual([banner.rotation!.features[1].hero]);
    expect(activeBanner(banner, start + week * n).banner.featured).toEqual(first.banner.featured);
    expect(activeBanner(banner, start - 1).banner.featured).toEqual([banner.rotation!.features[n - 1].hero]);
    const p = newPlayer(); p.currencies.gems = 1000; p.summon.pity[banner.id] = banner.pity - 1;
    const r = summon(db, p, banner.id, 1, createRng(3), start + week) as SummonResult[];
    expect(r[0]).toMatchObject({ heroId: banner.rotation!.features[1].hero, featured: true, pityTriggered: true });
  });

  it('roughly matches the published tier rates', () => {
    const rng = createRng(42);
    const counts: Record<number, number> = {};
    const n = 20000;
    for (let i = 0; i < n; i++) {
      const r = rollBanner(banner, rng, 0);
      counts[r.tier] = (counts[r.tier] ?? 0) + 1;
    }
    expect(counts[1] / n).toBeCloseTo(0.7, 1);
    expect(counts[2] / n).toBeCloseTo(0.25, 1);
    expect(counts[3] / n).toBeCloseTo(0.05, 1);
  });

  it('guarantees a featured hero at pity', () => {
    const r = rollBanner(banner, createRng(1), banner.pity - 1);
    expect(r).toMatchObject({ heroId: 'aurelle', tier: 3, featured: true, pityTriggered: true });
  });

  it('spends gems, adds heroes and converts duplicates', () => {
    const p = newPlayer('Summoner', 'aurelle');
    p.currencies.gems = 10000;
    const results = summon(db, p, banner.id, 10, createRng(7));
    if (typeof results === 'string') throw new Error(results);
    expect(results).toHaveLength(10);
    expect(p.currencies.gems).toBe(10000 - banner.costMulti);
    const ids = new Set(p.heroes.map((h) => h.heroId));
    expect(ids.size).toBe(p.heroes.length); // never two copies of one hero
    expect(results.some((r) => r.outcome === 'duplicate' || r.outcome === 'upgrade')).toBe(true);
  });

  it('refuses when gems are short', () => {
    const p = newPlayer('Summoner', 'aurelle');
    p.currencies.gems = 10;
    expect(summon(db, p, banner.id, 1, createRng(1))).toBe('not_enough_gems');
    expect(p.currencies.gems).toBe(10);
  });
});

describe('saving', () => {
  it('round-trips a player', () => {
    const p = newPlayer('Zed', 'aurelle');
    p.currencies.gold = 1234;
    expect(deserialize(serialize(p))).toEqual(p);
  });

  it('backs up a corrupt save and starts fresh instead of crashing', () => {
    let backedUp = '';
    const store: SaveStore = { read: () => '{not json', write: () => {}, backup: (d) => { backedUp = d; } };
    const { player, isNew } = loadPlayer(store);
    expect(isNew).toBe(true);
    expect(player.heroes).toHaveLength(0); // fresh save: player picks a starter
    expect(backedUp).toBe('{not json');
  });
});

describe('stage rewards', () => {
  it('grants first-clear rewards once and unlocks the next stage', () => {
    const p = newPlayer('Summoner', 'aurelle');
    const s1 = db.stage('c1_s1');
    const s2 = db.stage('c1_s2');
    expect(isStageUnlocked(p, s2)).toBe(false);
    const gems = p.currencies.gems;
    const first = grantStageRewards(db, p, s1, p.team, createRng(1));
    expect(first.firstClear).toBe(true);
    expect(p.currencies.gems).toBe(gems + s1.rewards.firstClear.gems);
    expect(isStageUnlocked(p, s2)).toBe(true);
    const again = grantStageRewards(db, p, s1, p.team, createRng(1));
    expect(again.firstClear).toBe(false);
    expect(again.gems).toBe(0);
  });
});

describe('starter choice', () => {
  it('starts with no units until a starter is chosen', () => {
    const p = newPlayer();
    expect(p.heroes).toEqual([]);
    const h = addStarter(p, 'talon');
    expect(p.team).toEqual([h.uid]);
    expect(h).toMatchObject({ heroId: 'talon', tier: 1, level: 1 });
  });

  it('offers one starter per public element and never the owner-only unit', () => {
    const elements = STARTER_IDS.map((id) => db.hero(id).element);
    expect(new Set(elements).size).toBe(6);
    expect(STARTER_IDS).not.toContain('amtrix');
    for (const b of db.banners.values()) expect([...b.pool, ...b.featured]).not.toContain('amtrix');
  });
});
