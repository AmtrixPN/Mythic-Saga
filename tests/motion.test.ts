import { describe, expect, it } from 'vitest';
import { countValue, easeOutCubic } from '../src/ui/motion';

describe('motion', () => {
  it('easeOutCubic is clamped and monotonic', () => {
    expect(easeOutCubic(-1)).toBe(0);
    expect(easeOutCubic(2)).toBe(1);
    expect(easeOutCubic(0.5)).toBeGreaterThan(easeOutCubic(0.25));
  });
  it('countValue hits endpoints', () => {
    expect(countValue(10, 110, 0)).toBe(10);
    expect(countValue(10, 110, 1)).toBe(110);
    expect(countValue(100, 0, 1)).toBe(0);
  });
});
