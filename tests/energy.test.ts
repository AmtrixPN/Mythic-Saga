import { describe, expect, it } from 'vitest';
import { newPlayer } from '../src/systems/player';
import { ENERGY_REGEN_MIN, addEnergy, currentEnergy, maxEnergy, nextEnergyIn, spendEnergy } from '../src/systems/energy';
import { content } from '../src/data/content';

const MIN = 60_000;

describe('energy', () => {
  it('starts full and spends', () => {
    const p = newPlayer();
    const t0 = p.energy.at;
    expect(currentEnergy(p, t0)).toBe(maxEnergy(p));
    expect(spendEnergy(p, 8, t0)).toBe(true);
    expect(currentEnergy(p, t0)).toBe(maxEnergy(p) - 8);
    expect(spendEnergy(p, 100, t0)).toBe(false);
  });

  it('refills one point per interval and stops at the cap', () => {
    const p = newPlayer();
    const t0 = p.energy.at;
    spendEnergy(p, 10, t0);
    expect(currentEnergy(p, t0 + ENERGY_REGEN_MIN * MIN * 3 + 5)).toBe(maxEnergy(p) - 7);
    expect(nextEnergyIn(p, t0 + MIN)).toBe((ENERGY_REGEN_MIN - 1) * MIN);
    expect(currentEnergy(p, t0 + 10 * 24 * 60 * MIN)).toBe(maxEnergy(p));
  });

  it('keeps partial progress when spending', () => {
    const p = newPlayer();
    const t0 = p.energy.at;
    spendEnergy(p, 10, t0);
    const half = t0 + (ENERGY_REGEN_MIN * MIN) / 2;
    spendEnergy(p, 1, half);
    expect(currentEnergy(p, t0 + ENERGY_REGEN_MIN * MIN)).toBe(maxEnergy(p) - 10);
  });

  it('refills can go above the cap', () => {
    const p = newPlayer();
    addEnergy(p, 20, p.energy.at);
    expect(currentEnergy(p, p.energy.at + 60 * MIN)).toBe(maxEnergy(p) + 20);
  });

  it('every stage has a camp on its chapter map', () => {
    for (const s of content.stages.values()) {
      expect(content.chapters.has(s.chapter)).toBe(true);
      expect(s.map.x).toBeGreaterThanOrEqual(0);
      expect(s.map.y).toBeLessThanOrEqual(100);
    }
  });
});

describe('summoner level', () => {
  it('levels up from quest XP, raises max energy and refills it', async () => {
    const { addSummonerXp, xpToNext } = await import('../src/systems/account');
    const p = newPlayer();
    const t0 = p.energy.at;
    spendEnergy(p, 20, t0);
    const gained = addSummonerXp(p, xpToNext(1) + 5, t0);
    expect(gained).toBe(1);
    expect(p.progress.summonerLevel).toBe(2);
    expect(p.progress.summonerXp).toBe(5);
    expect(maxEnergy(p)).toBe(32);
    expect(currentEnergy(p, t0)).toBe(32);
  });
});
