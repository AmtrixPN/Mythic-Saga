import { recruitEnemyId } from '../data/recruits';
import registryJson from '../../docs/ASSET_REGISTRY.json';

/**
 * Central asset registry. The game refers to art ONLY by asset id (e.g. "hero.aurelle.t1.idle").
 * docs/ASSET_REGISTRY.json maps ids to files and tracks request status, so ChatGPT can deliver
 * art by dropping a PNG at the listed path and flipping its status, with no code changes.
 */
export type AssetStatus = 'requested' | 'in_progress' | 'delivered' | 'approved' | 'integrated' | 'rejected';

export interface AssetAnimation { frames: number; frameWidth: number; frameHeight: number; fps: number; loop: boolean; /** Top-down sheets have 3 rows: facing down, right and up. */ rows?: number }

export interface AssetEntry {
  id: string;
  request?: string;
  name: string;
  category: string;
  description?: string;
  path: string;
  format: string;
  width: number;
  height: number;
  transparent: boolean;
  pixelArt: boolean;
  animation?: AssetAnimation;
  slice?: number;
  /** Splash art: where the face is, in percent of width and height, for zoomed bust crops. */
  focus?: { x: number; y: number };
  /** Added by the build (tools/art): a strip around the face; x and w are shares of the full width. */
  bust?: { path: string; x: number; w: number };
  priority: string;
  batch?: number;
  status: AssetStatus;
  approved: boolean;
  notes?: string;
}

interface RegistryFile { schemaVersion: number; assets: AssetEntry[] }

const USABLE: AssetStatus[] = ['delivered', 'approved', 'integrated'];

export class AssetRegistry {
  private readonly entries = new Map<string, AssetEntry>();
  /** Files that failed to load at runtime: we fall back to placeholders for them. */
  private readonly broken = new Set<string>();
  private readonly warned = new Set<string>();

  constructor(file: RegistryFile, private readonly baseUrl = '') {
    for (const a of file.assets) this.entries.set(a.id, a);
  }

  get(id: string): AssetEntry | undefined {
    return this.entries.get(id);
  }

  all(): AssetEntry[] {
    return [...this.entries.values()];
  }

  /**
 * URL of the delivered file, or null when the game should draw a placeholder. Always absolute: the build
 * uses a relative base ('./'), and a relative url() inside a CSS custom property resolves against the
 * stylesheet that uses it (assets/index.css), which turned './assets/ui/x.png' into 'assets/assets/ui/x.png'
 * and silently dropped every skin in the built game (APK and web copy) while dev looked fine.
 */
  url(id: string): string | null {
    const e = this.usable(id);
    return e && absolute(`${this.baseUrl}${e.path}`);
  }

  /** The narrow face strip of a splash, for cards that zoom in on it. */
  bust(id: string): { url: string; x: number; w: number } | null {
    const b = this.usable(id)?.bust;
    return b ? { url: absolute(`${this.baseUrl}${b.path}`), x: b.x, w: b.w } : null;
  }

  private usable(id: string): AssetEntry | null {
    const e = this.entries.get(id);
    if (!e) {
      if (!this.warned.has(id)) { this.warned.add(id); console.debug(`[assets] "${id}" is not in the registry, using placeholder`); }
      return null;
    }
    if (!USABLE.includes(e.status) || this.broken.has(id)) return null;
    return e;
  }

  markBroken(id: string) {
    if (!this.broken.has(id)) console.warn(`[assets] failed to load "${id}", using placeholder`);
    this.broken.add(id);
  }

  stats() {
    const out: Record<string, number> = {};
    for (const e of this.entries.values()) out[e.status] = (out[e.status] ?? 0) + 1;
    return out;
  }
}

/**
 * For a unit's art: the asset for this tier if delivered, else the nearest lower tier that has art,
 * else this tier's id (which draws a placeholder). Evolution previews pass exact ids instead.
 */
export function bestTierAsset(make: (heroId: string, tier: number) => string, heroId: string, tier: number): string {
  for (let t = tier; t >= 1; t--) if (assets.url(make(heroId, t))) return make(heroId, t);
  return make(heroId, tier);
}

export const assets = new AssetRegistry(registryJson as RegistryFile, import.meta.env?.BASE_URL ?? '');

/** Asset id conventions. Keep in sync with docs/ART_DIRECTION.md. */
export const assetIds = {
  // Recruits (foe_<enemyId>) reuse the enemy's art, one set for every tier.
  heroIdle: (heroId: string, tier: number) => { const e = recruitEnemyId(heroId); return e ? `enemy.${e}.idle` : `hero.${heroId}.t${tier}.idle`; },
  heroAttack: (heroId: string, tier: number) => { const e = recruitEnemyId(heroId); return e ? `enemy.${e}.attack` : `hero.${heroId}.t${tier}.attack`; },
  heroPortrait: (heroId: string, tier: number) => { const e = recruitEnemyId(heroId); return e ? `enemy.${e}.portrait` : `hero.${heroId}.t${tier}.portrait`; },
  heroSplash: (heroId: string, tier: number) => { const e = recruitEnemyId(heroId); return e ? `enemy.${e}.splash` : `hero.${heroId}.t${tier}.splash`; },
  /** Optional cut-out made for the home screen; the splash is used without it. */
  heroHome: (heroId: string, tier: number) => `hero.${heroId}.t${tier}.home`,
  companion: (heroId: string, companionId: string) => `hero.${heroId}.companion.${companionId}.idle`,
  enemyIdle: (enemyId: string) => `enemy.${enemyId}.idle`,
  enemyAttack: (enemyId: string) => `enemy.${enemyId}.attack`,
  element: (el: string) => `icon.element.${el}`,
  item: (itemId: string) => `icon.item.${itemId}`,
  /** One icon per soul stone element and size; quality (cracked/radiant) is drawn as an overlay. */
  soul: (element: string, tier: number) => `icon.soul.${element}.${tier}`,
  currency: (c: 'gems' | 'gold' | 'orbs') => `icon.currency.${c}`,
  hitVfx: (el: string) => `vfx.hit.${el}`,
  slashVfx: (el: string) => `vfx.slash.${el}`,
  /** Painted Saga Burst backdrop per element. */
  cutIn: (el: string) => `ui.cutin.${el}`,
  building: (id: string, level: number) => `building.${id}.l${level}`,
  gear: (id: string) => `icon.gear.${id}`,
  expedition: (id: string) => `icon.expedition.${id}`,
};

/** Resolve a relative asset path against the page, so it means the same thing in any stylesheet. */
function absolute(path: string): string {
  if (typeof document === 'undefined' || /^[a-z]+:/i.test(path)) return path;
  try { return new URL(path, document.baseURI).href; } catch { return path; }
}
