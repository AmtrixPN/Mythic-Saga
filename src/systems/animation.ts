import config from '../../docs/ANIMATION_CONFIG.json';

/**
 * Battle animation planning (pure, no DOM). Timings come from docs/ANIMATION_CONFIG.json, strips from the asset
 * registry, so delivering "hero.<id>.t<n>.<state>" is enough to make a unit use it.
 */
export type AnimState = 'idle' | 'move' | 'attack' | 'skill' | 'burst' | 'hurt' | 'ko' | 'victory' | 'revive';

export interface ClipConfig { frames: number; fps: number; loop: boolean; hitFrame: number | null; loopFrom?: number; holdLast?: boolean }

/** When a strip is missing, the next best one to show. Hurt, KO, victory and revive keep the CSS motion instead. */
const FALLBACKS: Partial<Record<AnimState, AnimState[]>> = {
  attack: ['attack', 'skill'],
  skill: ['skill', 'attack'],
  burst: ['burst', 'skill', 'attack'],
};

export function resolveClip(state: AnimState, has: (s: AnimState) => boolean): AnimState | null {
  return (FALLBACKS[state] ?? [state]).find(has) ?? null;
}

export function clipConfig(kind: 'hero' | 'enemy' | 'boss', state: AnimState): ClipConfig | undefined {
  const set = kind === 'hero' ? config.sprites.hero.animations : kind === 'boss' ? config.sprites.enemy.bossAnimations : config.sprites.enemy.animations;
  return (set as unknown as Partial<Record<AnimState, ClipConfig>>)[state];
}

/** Milliseconds from the start of a clip to the contact frame, and to its end. */
export function clipTiming(frames: number, fps: number, hitFrame: number | null | undefined, rate = 1) {
  const frameMs = 1000 / fps / rate;
  const hit = Math.min(hitFrame ?? Math.floor(frames / 2), frames - 1);
  return { hitMs: hit * frameMs, totalMs: frames * frameMs };
}

export const battleMotion = config.battle;
export const cutInMs = config.cutIn.totalMs;
export const koLook = { opacity: config.sprites.hero.animations.ko.koOpacity, grayscale: config.sprites.hero.animations.ko.koGrayscale };
