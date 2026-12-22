import { describe, expect, it } from 'vitest';
import { formation } from '../src/systems/formation';
import { Narrator } from '../src/systems/narration';
import { db } from './helpers';
import { sceneFor } from '../src/assets/battle-scene';
import { PIXEL_GRID, pixelCrop } from '../src/ui/battle/pixel-crop';

describe('formation', () => {
  it('keeps the team left and the enemies right, back to front', () => {
    for (let n = 1; n <= 5; n++) {
      const heroes = formation('hero', Array(n).fill(false)), foes = formation('enemy', Array(n).fill(false));
      expect(heroes.every((s) => s.x < 45)).toBe(true);
      expect(foes.every((s) => s.x > 55)).toBe(true);
      for (let i = 1; i < n; i++) { expect(heroes[i].y).toBeGreaterThan(heroes[i - 1].y); expect(heroes[i].size).toBeGreaterThan(heroes[i - 1].size); }
      expect(Math.max(...heroes.map((s) => s.y))).toBeLessThanOrEqual(100);
    }
  });
  it('gives bosses a much larger sprite', () => {
    expect(formation('enemy', [true])[0].size).toBeGreaterThan(formation('enemy', [false])[0].size * 1.5);
  });
});

describe('narration', () => {
  const units = { a: { name: 'Brann', side: 'hero' }, x: { name: 'Orc Grunt', side: 'enemy' }, y: { name: 'Gorrakh, Warlord', side: 'enemy' } } as const;
  const make = () => new Narrator((id) => units[id as keyof typeof units]);
  const hit = (target: string, damage: number) => ({ type: 'hit', actor: 'a', target, damage, crit: false, matchup: 'neutral', hp: 1 }) as const;

  it('names the move and adds up its hits', () => {
    const n = make();
    expect(n.tell({ type: 'action', actor: 'a', abilityId: 'z', name: 'Ember Slash', kind: 'skill', targets: ['x'] })!.main).toBe('Brann used Ember Slash!');
    n.tell(hit('x', 50));
    expect(n.tell(hit('x', 70))!.detail).toBe('120 damage to Orc Grunt');
    expect(n.tell(hit('y', 80))!.detail).toBe('200 damage to 2 enemies');
    expect(n.tell({ type: 'ko', target: 'y' })!.detail).toContain('Gorrakh falls!');
  });
  it('calls an enemy\'s basic move an attack, and names its specials', () => {
    const n = new Narrator((id) => (id === 'x' ? { name: 'Orc Grunt', side: 'enemy', abilities: { attack: 'strike' } } : { name: 'Brann', side: 'hero' }));
    expect(n.tell({ type: 'action', actor: 'x', abilityId: 'strike', name: 'Strike', kind: 'enemy', targets: ['a'] })!.main).toBe('Orc Grunt attacks Brann!');
    expect(n.tell({ type: 'action', actor: 'x', abilityId: 'roar', name: 'War Roar', kind: 'enemy', targets: ['a'] })!.main).toBe('Orc Grunt used War Roar!');
  });
  it('starts each action with a clean second line', () => {
    const n = make();
    n.tell({ type: 'action', actor: 'a', abilityId: 'z', name: 'Hit', kind: 'attack', targets: ['x'] });
    n.tell(hit('x', 50));
    expect(n.tell({ type: 'action', actor: 'a', abilityId: 'z', name: 'Hit', kind: 'attack', targets: ['x'] })).toEqual({ main: 'Brann attacks Orc Grunt!', detail: '' });
  });
});

describe('battle scenery', () => {
  it('has a scene for every stage background', () => {
    for (const s of db.stages.values()) expect(sceneFor(s.background), s.background).toBeTruthy();
  });
  it('puts an orc camp in the first forest', () => {
    expect(sceneFor('bg.battle.forest')).toMatchObject({ back: 'trees', camp: true });
    expect(sceneFor('bg.battle.c1')).toMatchObject({ back: 'trees', camp: true });
  });
});

describe('pixel-art battlefields', () => {
  it('gives every art pixel the same whole number of canvas pixels, without going past the picture', () => {
    for (const [height, physical] of [[560, 360], [696, 1081], [736, 1344]]) {
      const c = pixelCrop(1080, 1440, 420, height, physical);
      expect(c.width / c.cell).toBe(c.sw / PIXEL_GRID);
      expect(c.height / c.cell).toBe(c.sh / PIXEL_GRID);
      expect(c.sx % PIXEL_GRID).toBe(0);
      expect(c.sx + c.sw).toBeLessThanOrEqual(1080);
      expect(c.sh).toBeLessThanOrEqual(1440);
      expect(c.width / c.height).toBeCloseTo(420 / height, 1);
      expect(c.cell).toBeLessThanOrEqual(5);
    }
  });
});
