import { describe, expect, it } from 'vitest';
import { db, hero } from './helpers';
import { soulConfig, soulId } from '../src/data/content';
import { createRng } from '../src/core/rng';
import { newPlayer } from '../src/systems/player';
import { heroStats } from '../src/systems/progression';
import { grantStageRewards } from '../src/systems/rewards';
import { infuseSoul, rollSoulDrops, sellSouls, soulTierFor, soulXpFor, temperSouls } from '../src/systems/soulstones';
import { deserialize, SAVE_VERSION } from '../src/core/save';

describe('soul stones', () => {
  it('has 6 elements x 5 sizes x (cracked, clear, 4 radiant traits)', () => {
    const souls = [...db.items.values()].filter((i) => i.soul);
    expect(souls.length).toBe(6 * 5 * 6);
    expect(db.item(soulId('fire', 1, 'clear')).name).toBe('Ember Soul Mote');
    expect(db.item(soulId('dark', 3, 'radiant', 'atk')).name).toBe('Radiant Fierce Shadow Soul Stone');
    expect(db.validate()).toEqual([]);
  });

  it('drops stones in the monster element, bigger for stronger and boss monsters', () => {
    expect(soulTierFor(1, false)).toBe(1);
    expect(soulTierFor(11, false)).toBe(2);
    expect(soulTierFor(1, true)).toBe(2);
    expect(soulTierFor(99, true)).toBe(5);
    const stage = db.stage('c1_s4');
    const drops = rollSoulDrops(db, stage, createRng(7));
    const els = new Set(stage.waves.flatMap((w) => w.enemies.map((e) => db.enemy(e.enemyId).element)));
    for (const d of drops) expect(els.has(db.item(d.itemId).soul!.element)).toBe(true);
    // The boss always drops a size-2 fire stone.
    expect(drops.some((d) => db.item(d.itemId).soul!.element === 'fire' && db.item(d.itemId).soul!.tier === 2)).toBe(true);
  });

  it('stage rewards include soul stones in the bag', () => {
    const p = newPlayer('t');
    const r = grantStageRewards(db, p, db.stage('c1_s4'), [], createRng(3));
    expect(r.souls.length).toBeGreaterThan(0);
    for (const s of r.souls) expect(p.inventory[s.itemId]).toBeGreaterThanOrEqual(s.qty);
  });

  it('matching element infuses double XP; radiant adds a permanent stat', () => {
    const p = newPlayer('t');
    const brann = hero('brann', 1, 1); // fire
    p.heroes.push(brann);
    const fire = soulId('fire', 1, 'clear'), water = soulId('water', 1, 'clear');
    expect(soulXpFor(db, brann, fire)).toBe(soulXpFor(db, brann, water) * soulConfig.elementMatchXp);
    p.inventory[fire] = 1;
    const r = infuseSoul(db, p, brann, fire, 1);
    expect(r.used).toBe(1);
    expect(p.inventory[fire]).toBe(0);
    const rad = soulId('earth', 2, 'radiant', 'atk');
    p.inventory[rad] = 2;
    infuseSoul(db, p, brann, rad, 2);
    expect(brann.infused?.atk).toBe(2 * db.item(rad).soul!.traitAmount);
    expect(heroStats(db, brann).atk).toBe(heroStats(db, { ...brann, infused: {} }).atk + 2 * db.item(rad).soul!.traitAmount);
  });

  it('sells to the guild and tempers the forge', () => {
    const p = newPlayer('t');
    const id = soulId('light', 2, 'cracked');
    p.inventory[id] = 10;
    const gold = p.currencies.gold;
    expect(sellSouls(db, p, id, 3)).toBe(3 * db.item(id).soul!.gold);
    expect(p.currencies.gold).toBe(gold + 3 * db.item(id).soul!.gold);
    p.inventory[soulId('fire', 5, 'clear')] = 3;
    expect(temperSouls(db, p, soulId('fire', 5, 'clear'), 3)).toBeGreaterThan(0);
    expect(p.progress.smithing.level).toBeGreaterThan(1);
  });

  it('migrates v4 saves', () => {
    expect(SAVE_VERSION).toBeGreaterThanOrEqual(5);
    const p = deserialize(JSON.stringify({ version: 4, player: { heroes: [], inventory: {}, progress: { clearedStages: [], summonerLevel: 1, summonerXp: 0 } } }));
    expect(p.progress.smithing).toEqual({ level: 1, xp: 0 });
  });
});
