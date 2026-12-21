import { describe, expect, it } from 'vitest';
import { db, hero } from './helpers';
import { createRng } from '../src/core/rng';
import { newPlayer } from '../src/systems/player';
import { canUpgrade, collect, collectAll, expeditionSlots, pendingOutput, upgrade } from '../src/systems/village';
import { claimExpedition, recallExpedition, startExpedition, yieldMultiplier } from '../src/systems/expeditions';
import { availableGear, canCraft, craft, equip, unequip } from '../src/systems/crafting';
import { heroStats } from '../src/systems/progression';
import { deserialize, SAVE_VERSION } from '../src/core/save';

const HOUR = 3_600_000;

describe('village', () => {
  it('starts with a small settlement', () => {
    const p = newPlayer('S', 'aurelle');
    expect(p.village.buildings.town_hall.level).toBe(1);
    expect(expeditionSlots(db, p)).toBe(1);
  });

  it('producers accrue over time up to the storage cap, and collect once', () => {
    const p = newPlayer('S', 'aurelle');
    const t0 = p.village.buildings.gold_mine.collectedAt;
    const rate = db.building('gold_mine').levels[0].rate!;
    expect(pendingOutput(db, p, 'gold_mine', t0 + HOUR).amount).toBe(rate);
    expect(pendingOutput(db, p, 'gold_mine', t0 + 100 * HOUR)).toMatchObject({ amount: rate * 6, full: true });
    const gold = p.currencies.gold;
    expect(collect(db, p, 'gold_mine', t0 + 2 * HOUR)).toBe(rate * 2);
    expect(p.currencies.gold).toBe(gold + rate * 2);
    expect(collect(db, p, 'gold_mine', t0 + 2 * HOUR)).toBe(0);
    collectAll(db, p, t0 + 3 * HOUR);
    expect(p.inventory.wood).toBeGreaterThan(0);
  });

  it('town hall level caps upgrades and costs are paid', () => {
    const p = newPlayer('S', 'aurelle');
    p.currencies.gold = 1e6; p.inventory.wood = 1000; p.inventory.stone = 1000;
    expect(canUpgrade(db, p, 'gold_mine')).toMatchObject({ ok: false, reason: 'town_hall' });
    expect(upgrade(db, p, 'town_hall', 0).ok).toBe(true);
    expect(upgrade(db, p, 'gold_mine', 0).ok).toBe(true);
    expect(p.village.buildings.gold_mine.level).toBe(2);
    expect(p.inventory.wood).toBeLessThan(1000);
  });

  it('builds new buildings from empty plots', () => {
    const p = newPlayer('S', 'aurelle');
    expect(canUpgrade(db, p, 'quarry')).toMatchObject({ ok: false, reason: 'materials' });
    p.inventory.wood = 50;
    expect(upgrade(db, p, 'quarry', 0).ok).toBe(true);
    expect(p.village.buildings.quarry.level).toBe(1);
  });
});

describe('expeditions', () => {
  it('sends a unit, refuses double booking and claims the haul once', () => {
    const p = newPlayer('S', 'aurelle');
    const uid = p.heroes[0].uid;
    const r = startExpedition(db, p, 'frontier_woods', uid, 0);
    expect(r.ok).toBe(true);
    expect(startExpedition(db, p, 'boar_hunt', uid, 0)).toMatchObject({ ok: false });
    if (!r.ok) return;
    expect(claimExpedition(db, p, r.active.id, 1000, createRng(1))).toBeNull();
    const haul = claimExpedition(db, p, r.active.id, r.active.endsAt, createRng(1))!;
    expect(haul.items.find((i) => i.itemId === 'wood')!.qty).toBeGreaterThanOrEqual(6);
    expect(claimExpedition(db, p, r.active.id, r.active.endsAt, createRng(1))).toBeNull();
    expect(p.expeditions.completed).toBe(1);
  });

  it('matching element and higher tier bring back more', () => {
    const p = newPlayer('S', 'aurelle'); // earth
    expect(yieldMultiplier(db, p, 'frontier_woods', p.heroes[0].uid)).toBeCloseTo(1.5);
    p.heroes[0].tier = 3;
    expect(yieldMultiplier(db, p, 'boar_hunt', p.heroes[0].uid)).toBeCloseTo(1.2);
  });

  it('respects slots, locks and recalls', () => {
    const p = newPlayer('S', 'aurelle');
    p.heroes.push(hero('brann', 1, 1, 'b1'));
    expect(startExpedition(db, p, 'warlord_ruins', 'b1', 0)).toMatchObject({ ok: false, reason: 'locked' });
    const r = startExpedition(db, p, 'frontier_woods', p.heroes[0].uid, 0);
    expect(startExpedition(db, p, 'boar_hunt', 'b1', 0)).toMatchObject({ ok: false, reason: 'no_slot' });
    if (r.ok) expect(recallExpedition(p, r.active.id)).toBe(true);
    expect(startExpedition(db, p, 'boar_hunt', 'b1', 0).ok).toBe(true);
  });
});

describe('crafting', () => {
  it('needs a blacksmith and materials, then equips and adds stats', () => {
    const p = newPlayer('S', 'aurelle');
    const u = p.heroes[0];
    expect(canCraft(db, p, 'frontier_axe')).toMatchObject({ ok: false, reason: 'blacksmith' });
    p.village.buildings.blacksmith = { level: 1, collectedAt: 0 };
    expect(canCraft(db, p, 'frontier_axe')).toMatchObject({ ok: false, reason: 'materials' });
    p.inventory.wood = 6; p.inventory.iron_ore = 2;
    expect(craft(db, p, 'frontier_axe').ok).toBe(true);
    const before = heroStats(db, u).atk;
    expect(equip(db, p, u, 'frontier_axe')).toBe(true);
    expect(heroStats(db, u).atk).toBe(before + 40);
    expect(availableGear(p, 'frontier_axe')).toBe(0);
    p.heroes.push(hero('brann', 1, 1, 'b1'));
    expect(equip(db, p, p.heroes[1], 'frontier_axe')).toBe(false);
    unequip(u, 'weapon');
    expect(availableGear(p, 'frontier_axe')).toBe(1);
  });
});

describe('save migration', () => {
  it('upgrades a v1 save with a village', () => {
    const v1 = newPlayer('Old', 'brann') as unknown as Record<string, unknown>;
    delete v1.village; delete v1.expeditions; delete v1.gear;
    const p = deserialize(JSON.stringify({ version: 1, savedAt: 0, player: v1 }));
    expect(SAVE_VERSION).toBeGreaterThanOrEqual(4);
    expect(p.energy.value).toBe(30);
    expect(p.village.buildings.town_hall.level).toBe(1);
    expect(p.expeditions.active).toEqual([]);
    expect(p.heroes[0].heroId).toBe('brann');
  });
});
