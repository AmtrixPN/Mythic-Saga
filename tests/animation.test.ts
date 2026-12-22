import { describe, expect, it } from 'vitest';
import { clipConfig, clipTiming, resolveClip, type AnimState } from '../src/systems/animation';
import registry from '../docs/ASSET_REGISTRY.json';

const having = (...s: AnimState[]) => (x: AnimState) => s.includes(x);

describe('battle animation planning', () => {
  it('uses the exact strip when delivered and the nearest action otherwise', () => {
    expect(resolveClip('burst', having('attack', 'skill', 'burst'))).toBe('burst');
    expect(resolveClip('attack', having('skill', 'burst'))).toBe('skill');
    expect(resolveClip('burst', having('attack'))).toBe('attack');
    expect(resolveClip('attack', having())).toBeNull();
    expect(resolveClip('ko', having('attack'))).toBeNull();
  });

  it('puts the hit on the contact frame and scales with battle speed', () => {
    const t = clipTiming(8, 12, 5);
    expect(t.hitMs).toBeCloseTo(416.7, 0);
    expect(t.totalMs).toBeCloseTo(666.7, 0);
    expect(clipTiming(8, 12, 5, 2).hitMs).toBeCloseTo(t.hitMs / 2);
    expect(clipTiming(4, 10, 9).hitMs).toBe(300);
  });

  it('delivered hero strips match the frame counts in ANIMATION_CONFIG', () => {
    for (const a of registry.assets) {
      const m = /^hero\.brann\.t1\.(\w+)$/.exec(a.id);
      if (!m || !('animation' in a) || a.status === 'requested') continue;
      expect((a.animation as { frames: number }).frames, a.id).toBe(clipConfig('hero', m[1] as AnimState)?.frames);
    }
  });
});
