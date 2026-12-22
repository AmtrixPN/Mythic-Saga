import type { ItemStack } from '../data/types';
import wildsJson from '../../data/roam/whispering_wilds.json';

/** An open-world area as written in data/roam/*.json. Positions are in tiles of 32 art pixels. */
export interface FoeRole { move: 'melee' | 'throw' | 'lunge' | 'hop' | 'boss'; hp: number; atk: number; speed: number; reach: number; every: number }
export interface CampDef { id: string; name: string; x: number; y: number; foes: string[]; tents: number }
export interface AreaDef {
  id: string;
  name: string;
  size: { w: number; h: number };
  seed: number;
  start: { x: number; y: number };
  clearings: { x: number; y: number; r: number }[];
  trails: { w: number; points: number[][] }[];
  secrets: { x: number; y: number; r: number; from: number[] }[];
  water: { x: number; y: number; rx: number; ry: number }[];
  gate: { x: number; y: number; w: number };
  foes: Record<string, FoeRole>;
  camps: CampDef[];
  /** Small groups on the trails. Beating them is optional. */
  packs: { x: number; y: number; foes: string[] }[];
  /** The boss arena is the last camp. Helpers join when the boss drops below each share of its HP. */
  boss: CampDef & { helpers: string[]; helpersBelow: number[] };
  chests: { id: string; x: number; y: number; secret?: boolean; items: [string, number][] }[];
  /** Shares of the player's current quest reward. */
  pay: { killsGold: number; killsXp: number; campGold: number; campXp: number; bossGold: number; bossXp: number; chestGold: number; secretGold: number };
  campDrops: (ItemStack & { chance: number })[];
  bossDrops: (ItemStack & { chance: number })[];
  bossFirstClear: { gems: number; items: ItemStack[] };
}

export const wilds = wildsJson as unknown as AreaDef;
export const allCamps = (a: AreaDef): CampDef[] => [...a.camps, a.boss];
