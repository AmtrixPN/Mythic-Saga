import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import registry from '../docs/ASSET_REGISTRY.json';
import { BUST_SPAN, bustOf, shipList, shipRegistry, shrink, shrinkCached, type RegistryAsset } from '../tools/art/shrink';

const assets = registry.assets as unknown as RegistryAsset[];
const original = (p: string) => fs.readFileSync(path.join(__dirname, '..', 'public', p));
const pixels = (b: Buffer) => sharp(b).ensureAlpha().raw().toBuffer();

describe('art shrinking', () => {
  it('ships every image the game can ask for', () => {
    const shipped = new Set(shipList(assets).map((f) => f.to));
    const wanted = shipRegistry({ assets }).assets
      .filter((a) => ['delivered', 'approved', 'integrated'].includes(a.status) && a.category !== 'font')
      .flatMap((a) => [a.path, ...(a.bust ? [(a.bust as { path: string }).path] : [])]);
    expect(wanted.filter((p) => !shipped.has(p))).toEqual([]);
  });

  it('keeps every visible pixel of pixel art', async () => {
    for (const id of ['hero.aurelle.t1.idle', 'bg.battle.c1']) {
      const a = assets.find((x) => x.id === id)!;
      const png = original(a.path);
      const [before, after] = await Promise.all([pixels(png), shrink(png, { pixelArt: a.pixelArt }).then(pixels)]);
      let wrong = Math.abs(before.length - after.length);
      for (let i = 0; i < before.length; i += 4) {
        // Colour under a fully transparent pixel is never seen, and WebP drops it.
        if (before[i + 3] !== after[i + 3] || (before[i + 3] && (before[i] !== after[i] || before[i + 1] !== after[i + 1] || before[i + 2] !== after[i + 2]))) wrong++;
      }
      expect(wrong, id).toBe(0);
    }
  });

  it('cuts bust strips around the face, inside the painting', () => {
    const splashes = assets.filter((a) => a.category === 'hero_splash' && a.focus);
    expect(splashes.length).toBeGreaterThan(0);
    for (const a of splashes) {
      const b = bustOf(a)!;
      expect(b.x, a.id).toBeGreaterThanOrEqual(0);
      expect(b.x + b.w, a.id).toBeLessThanOrEqual(1);
      expect(Math.abs(b.x + BUST_SPAN / 2 - a.focus!.x / 100), a.id).toBeLessThan(0.002);
    }
  });

  it('copes with two identical pictures being made at the same moment', async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'shrink-'));
    fs.mkdirSync(path.join(root, 'public'));
    const png = await sharp({ create: { width: 32, height: 32, channels: 4, background: '#3a7a3a' } }).png().toBuffer();
    const files = Array.from({ length: 12 }, (_, i) => ({ from: `${i}.png`, to: `${i}.webp`, pixelArt: true }));
    for (const f of files) fs.writeFileSync(path.join(root, 'public', f.from), png);
    const made = await Promise.all(files.map((f) => shrinkCached(root, f)));
    fs.rmSync(root, { recursive: true });
    expect(made.every((b) => b.equals(made[0]))).toBe(true);
  });
});
