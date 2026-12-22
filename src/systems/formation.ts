/**
 * Where units stand on the battlefield (pure, no DOM). The team holds the left side and the enemies the
 * right, in a staggered line that runs from the back of the clearing (small) to the front (large).
 */
export interface Spot {
  /** Feet position in percent of the battlefield. */
  x: number;
  y: number;
  /** Sprite height in stage units. */
  size: number;
}

export const MAX_PER_SIDE = 5;
const BACK_Y = 41, FRONT_Y = 97;
const BACK_SIZE = 68, FRONT_SIZE = 94, BOSS_SIZE = 172;
/** Alternating columns, so neighbours overlap like a formation instead of standing in a queue. */
const COLUMNS = [27, 13, 31, 14, 29];

export function formation(side: 'hero' | 'enemy', bosses: boolean[]): Spot[] {
  const n = bosses.length;
  return bosses.map((boss, i) => {
    // One or two units stand mid-field; a full team uses the whole depth.
    const spread = n <= 1 ? 0 : Math.min(1, 0.4 + n * 0.12);
    const t = n <= 1 ? 0.62 : 0.5 + (i / (n - 1) - 0.5) * spread;
    const x = boss ? 25 : COLUMNS[i % COLUMNS.length];
    return {
      x: side === 'hero' ? x : 100 - x,
      y: BACK_Y + (FRONT_Y - BACK_Y) * t,
      size: Math.round(boss ? BOSS_SIZE : BACK_SIZE + (FRONT_SIZE - BACK_SIZE) * t),
    };
  });
}
