import { createHash, randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

/**
 * Shrinks game art for the shipped build. The PNGs in public/ are the originals and are never touched:
 * every build turns them into WebP copies, so new art is shrunk without anyone doing anything.
 *  - pixel art (`pixelArt: true` in the registry): lossless, every pixel identical
 *  - painted art and UI: high quality lossy, about a tenth of the size
 *  - hero splashes with a `focus`: also a narrow strip around the face for the zoomed unit cards, which
 *    otherwise decode a whole 1024x1536 painting each to show a sixth of its width
 */
export interface RegistryAsset {
  id: string; path: string; category: string; pixelArt: boolean; status: string;
  focus?: { x: number; y: number }; [key: string]: unknown;
}
export interface Bust { path: string; x: number; w: number }

/** Bump when the settings below change, so cached copies are made again. */
const RECIPE = 1;
/** Share of the painting's width kept in a bust strip. Cards zoomed less than 1 / BUST_SPAN need the full art. */
export const BUST_SPAN = 0.32;
const USABLE = ['delivered', 'approved', 'integrated'];
/** Read from public/ when the Android project is prepared; the game itself never shows them. */
const NOT_SHIPPED = ['ui.app_icon', 'ui.app_icon_foreground'];
/** Only for the people working on the art, not used at runtime. */
const NOTES = ['request', 'name', 'description', 'notes', 'batch', 'priority', 'approved'];

export const webpPath = (png: string) => png.replace(/\.png$/, '.webp');
const bustPath = (png: string) => png.replace(/\.png$/, '.bust.webp');

export function bustOf(a: RegistryAsset): Bust | undefined {
  if (a.category !== 'hero_splash' || !a.focus || a.pixelArt) return undefined;
  const x = Math.min(1 - BUST_SPAN, Math.max(0, a.focus.x / 100 - BUST_SPAN / 2));
  return { path: bustPath(a.path), x: Math.round(x * 1000) / 1000, w: BUST_SPAN };
}

/** The registry as the game sees it: WebP paths, bust strips, and none of the art notes. */
export function shipRegistry<T extends { assets: RegistryAsset[] }>(file: T): T {
  return {
    ...file,
    assets: file.assets.filter((a) => !NOT_SHIPPED.includes(a.id)).map((a) => {
      const out: RegistryAsset = { ...a, path: webpPath(a.path) };
      if (a.path.endsWith('.png')) out.format = 'webp';
      for (const k of NOTES) if (k in out) out[k] = k === 'approved' ? false : '';
      const bust = bustOf(a);
      if (bust) out.bust = bust;
      return out;
    }),
  };
}

export interface ShipFile { from: string; to: string; pixelArt: boolean; bust?: Bust }

/** Every image the build should contain, and the original it is made from. */
export function shipList(assets: RegistryAsset[]): ShipFile[] {
  return assets
    .filter((a) => a.path.endsWith('.png') && USABLE.includes(a.status) && !NOT_SHIPPED.includes(a.id))
    .flatMap((a) => {
      const bust = bustOf(a);
      const full: ShipFile = { from: a.path, to: webpPath(a.path), pixelArt: a.pixelArt };
      return bust ? [full, { from: a.path, to: bust.path, pixelArt: false, bust }] : [full];
    });
}

export async function shrink(png: Buffer, f: Pick<ShipFile, 'pixelArt' | 'bust'>): Promise<Buffer> {
  let img = sharp(png);
  if (f.bust) {
    const { width, height } = await img.metadata();
    img = img.extract({ left: Math.round(f.bust.x * width), top: 0, width: Math.round(f.bust.w * width), height });
  }
  return img.webp(f.pixelArt
    ? { lossless: true, effort: 6 }
    : { quality: 88, alphaQuality: 95, smartSubsample: true, effort: 5 }).toBuffer();
}

/** `shrink`, remembered on disk by content, so only new or changed art costs time. */
export async function shrinkCached(root: string, f: ShipFile): Promise<Buffer> {
  const png = await fs.readFile(path.join(root, 'public', f.from));
  const key = createHash('sha256').update(JSON.stringify([RECIPE, f.pixelArt, f.bust ?? null])).update(png).digest('hex');
  const file = path.join(root, 'node_modules/.cache/mythic-art', `${key}.webp`);
  try { return await fs.readFile(file); } catch { /* not made yet */ }
  const out = await shrink(png, f);
  await fs.mkdir(path.dirname(file), { recursive: true });
  // Written beside and renamed, so an interrupted build never leaves half a file.
  const part = `${file}.${randomUUID()}`;
  await fs.writeFile(part, out);
  await fs.rename(part, file);
  return out;
}
