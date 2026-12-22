import type { Element } from '../data/types';

/** Elemental wheel: Fire > Earth > Thunder > Water > Fire. Light and Dark are strong against each other. */
const STRONG_AGAINST: Record<Element, Element[]> = {
  fire: ['earth'],
  earth: ['thunder'],
  thunder: ['water'],
  water: ['fire'],
  light: ['dark'],
  dark: ['light'],
};

export const ELEMENT_ADVANTAGE = 1.5;
export const ELEMENT_DISADVANTAGE = 0.75;

export type Matchup = 'weak' | 'resist' | 'neutral';

/** How the defender takes a hit from the attacker's element. */
export function matchup(attacker: Element, defender: Element): Matchup {
  if (STRONG_AGAINST[attacker].includes(defender)) return 'weak';
  if (STRONG_AGAINST[defender].includes(attacker) && attacker !== 'light' && attacker !== 'dark') return 'resist';
  return 'neutral';
}

export function matchupMultiplier(m: Matchup): number {
  return m === 'weak' ? ELEMENT_ADVANTAGE : m === 'resist' ? ELEMENT_DISADVANTAGE : 1;
}
