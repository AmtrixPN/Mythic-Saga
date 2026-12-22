import { recruitConfig } from '../data/content';
import { STARTER_SUPPLIES, newPlayer, newVillage, type PlayerState } from '../systems/player';

/**
 * Local save system. Saves are versioned; add a migration whenever PlayerState changes shape.
 * A cloud account backend can later implement the same SaveStore interface.
 */
export const SAVE_VERSION = 7;
const KEY = 'mythic-saga.save';

export interface SaveFile {
  version: number;
  savedAt: number;
  player: PlayerState;
}

export interface SaveStore {
  read(): string | null;
  write(data: string): void;
  backup(data: string): void;
}

/** localStorage can be missing or throw (private mode, sandboxed web views): never let that crash the game. */
function storage(): Storage | null {
  try { return globalThis.localStorage ?? null; } catch { return null; }
}

export const localStore: SaveStore = {
  read: () => { try { return storage()?.getItem(KEY) ?? null; } catch { return null; } },
  write: (d) => storage()?.setItem(KEY, d),
  backup: (d) => { try { storage()?.setItem(`${KEY}.corrupt.${Date.now()}`, d); } catch { /* ignore */ } },
};

/** migrations[n] upgrades a save from version n to n + 1. */
const migrations: Record<number, (save: SaveFile) => SaveFile> = {
  // v2 adds the village, expeditions and crafted gear.
  1: (save) => ({ ...save, version: 2, player: { ...save.player, village: newVillage(), expeditions: { active: [], completed: 0 }, gear: {} } }),
  // v3 adds quest energy, starting full.
  2: (save) => ({ ...save, version: 3, player: { ...save.player, energy: { value: 30, at: Date.now() } } }),
  // v4 adds battle items and boosters: existing players get the starter supplies.
  3: (save) => {
    const inventory = { ...save.player.inventory };
    for (const [id, n] of Object.entries(STARTER_SUPPLIES)) inventory[id] = (inventory[id] ?? 0) + n;
    return { ...save, version: 4, player: { ...save.player, inventory } };
  },
  // v5 adds soul stones: forge mastery and infused stat bonuses (optional per unit).
  4: (save) => ({ ...save, version: 5, player: { ...save.player, progress: { ...save.player.progress, smithing: { level: 1, xp: 0 } } } }),
  // v6 adds the story campaign: which scenes were watched.
  5: (save) => ({ ...save, version: 6, player: { ...save.player, progress: { ...save.player.progress, seenScenes: [] } } }),
  // v7 adds soul orbs and room for enemies that join the player.
  6: (save) => ({ ...save, version: 7, player: { ...save.player, currencies: { ...save.player.currencies, orbs: 0 }, storage: { capacity: recruitConfig.storage.start } } }),
};

export function serialize(player: PlayerState): string {
  const file: SaveFile = { version: SAVE_VERSION, savedAt: Date.now(), player };
  return JSON.stringify(file);
}

export function deserialize(raw: string): PlayerState {
  let file = JSON.parse(raw) as SaveFile;
  if (typeof file?.version !== 'number' || !file.player) throw new Error('Not a Mythic Saga save');
  if (file.version > SAVE_VERSION) throw new Error(`Save is from a newer version (${file.version})`);
  while (file.version < SAVE_VERSION) {
    const m = migrations[file.version];
    if (!m) throw new Error(`No migration from save version ${file.version}`);
    file = m(file);
  }
  // Fill in any fields added since the save was written.
  const fresh = newPlayer(file.player.profile?.name);
  return {
    ...fresh,
    ...file.player,
    currencies: { ...fresh.currencies, ...file.player.currencies },
    progress: { ...fresh.progress, ...file.player.progress },
    storage: { ...fresh.storage, ...file.player.storage },
    summon: { ...fresh.summon, ...file.player.summon },
    settings: { ...fresh.settings, ...file.player.settings },
    village: { buildings: { ...fresh.village.buildings, ...file.player.village?.buildings } },
    expeditions: { ...fresh.expeditions, ...file.player.expeditions },
    gear: { ...file.player.gear },
    energy: { ...fresh.energy, ...file.player.energy },
  };
}

export function loadPlayer(store: SaveStore = localStore): { player: PlayerState; isNew: boolean } {
  const raw = store.read();
  if (!raw) return { player: newPlayer(), isNew: true };
  try {
    return { player: deserialize(raw), isNew: false };
  } catch (err) {
    console.warn('[save] could not load save, starting fresh', err);
    store.backup(raw);
    return { player: newPlayer(), isNew: true };
  }
}

export function savePlayer(player: PlayerState, store: SaveStore = localStore): void {
  try {
    store.write(serialize(player));
  } catch (err) {
    console.warn('[save] write failed', err);
  }
}
