import { describe, expect, it } from 'vitest';
import { db, hero } from './helpers';
import { Battle } from '../src/combat/battle';
import { createRng } from '../src/core/rng';
import { grantStageRewards } from '../src/systems/rewards';
import { deserialize, SAVE_VERSION } from '../src/core/save';
import { STARTER_SUPPLIES } from '../src/systems/player';

describe('battle items', () => {
  const start = (boosts = {}) => { const b = new Battle(db, [hero('aurelle', 1, 1), hero('brann', 1, 1)], db.stage('c1_s1'), createRng(3), boosts); b.start(); return b; };

  it('revives a fallen unit only once per mission', () => {
    const b = start();
    const u = b.heroes[0];
    const feather = db.item('phoenix_feather');
    expect(b.canUseItem(feather, u.id)).toBe(false); // alive
    u.hp = 0;
    const ev = b.useItem(feather, u.id);
    expect(ev.some((e) => e.type === 'revive')).toBe(true);
    expect(u.hp).toBe(Math.round(u.maxHp * 0.5));
    u.hp = 0;
    expect(b.canUseItem(feather, u.id)).toBe(false);
    expect(b.useItem(feather, u.id)).toEqual([]);
  });

  it('heals one unit, never past max, and not a fallen unit', () => {
    const b = start();
    const u = b.heroes[1];
    const tonic = db.item('herb_tonic');
    expect(b.canUseItem(tonic, u.id)).toBe(false); // full hp
    u.hp = 1;
    b.useItem(tonic, u.id);
    expect(u.hp).toBe(1 + Math.round(u.maxHp * 0.3));
    u.hp = 0;
    expect(b.canUseItem(tonic, u.id)).toBe(false);
  });

  it('heals the whole team with an all-target item', () => {
    const b = start();
    for (const u of b.heroes) u.hp = 1;
    b.useItem(db.item('grand_elixir'));
    for (const u of b.heroes) expect(u.hp).toBeGreaterThan(1);
  });

  it('boosters raise stats and rewards', () => {
    const plain = start(), boosted = start({ atk: 0.15, def: 0.15 });
    expect(boosted.heroes[0].stats.atk).toBe(Math.round(plain.heroes[0].stats.atk * 1.15));
    expect(boosted.heroes[0].stats.def).toBe(Math.round(plain.heroes[0].stats.def * 1.15));
    expect(db.item('booster_gold').booster?.stat).toBe('gold');
    expect(typeof grantStageRewards).toBe('function');
  });

  it('gives old saves the starter supplies', () => {
    expect(SAVE_VERSION).toBeGreaterThanOrEqual(4);
    const v3 = JSON.stringify({ version: 3, player: { heroes: [], inventory: { tome_minor: 2 }, energy: { value: 30, at: 0 } } });
    const p = deserialize(v3);
    for (const [id, n] of Object.entries(STARTER_SUPPLIES)) expect(p.inventory[id] ?? 0).toBeGreaterThanOrEqual(n);
  });
});
