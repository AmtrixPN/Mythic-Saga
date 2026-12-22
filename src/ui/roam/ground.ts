import { createRng } from '../../core/rng';
import { TILE, openness, trailEdge, waterDepth, type World } from '../../roam/world';
import type { groundTiles } from './art';

/**
 * Paints the forest floor once, in blocks, before the player walks in. Drawing a frame then only copies the few
 * blocks on screen, which is what keeps walking smooth.
 */
export const BLOCK = 256;
type Rgb = [number, number, number];
const rgb = (h: string): Rgb => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const GRASS = ['#26401a', '#2f4c1c', '#3a5a1f', '#466823', '#567829', '#6c8a30'].map(rgb);
const DIRT = ['#4e3a20', '#5e4727', '#6e5530', '#80653b', '#93774a'].map(rgb);
const WOOD = ['#101f0c', '#16290f', '#1d3312', '#243d15'].map(rgb);
const WATER = ['#163c46', '#1c4c56', '#246068', '#3a8286'].map(rgb);
const FLOWERS = ['#f0e07a', '#d490d8', '#f4f0e4', '#e8a040'].map(rgb);

/** Smooth noise that repeats every 256 pixels. */
function softNoise(seed: number, cell: number): Float32Array {
  const rng = createRng(seed), n = 256 / cell, grid = Float32Array.from({ length: n * n }, rng), out = new Float32Array(65536);
  const ease = (t: number) => t * t * (3 - 2 * t);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const gx = Math.floor(x / cell), gy = Math.floor(y / cell), fx = ease((x % cell) / cell), fy = ease((y % cell) / cell);
    const a = grid[gy * n + gx], b = grid[gy * n + ((gx + 1) % n)], c = grid[((gy + 1) % n) * n + gx], d = grid[((gy + 1) % n) * n + ((gx + 1) % n)];
    out[y * 256 + x] = (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy;
  }
  return out;
}

export class Ground {
  readonly cols: number;
  readonly rows: number;
  private readonly blocks: (HTMLCanvasElement | undefined)[] = [];
  private readonly big = softNoise(3, 64);
  private readonly mid = softNoise(4, 16);
  private readonly fine = softNoise(5, 4);
  private readonly grain = Float32Array.from({ length: 65536 }, createRng(6));
  /** Openness, trail distance and water depth on an 8 pixel grid. */
  private readonly map: Float32Array;
  private readonly mw: number;
  private readonly tiles: Partial<Record<'grass' | 'dirt' | 'forest' | 'water', Uint8ClampedArray>> = {};

  constructor(private readonly world: World, art: Awaited<ReturnType<typeof groundTiles>>) {
    this.cols = Math.ceil(world.w / BLOCK); this.rows = Math.ceil(world.h / BLOCK);
    this.mw = world.w / 8 + 2;
    const mh = world.h / 8 + 2;
    this.map = new Float32Array(this.mw * mh * 3);
    for (let y = 0; y < mh; y++) for (let x = 0; x < this.mw; x++) {
      const i = (y * this.mw + x) * 3, tx = (x * 8) / TILE, ty = (y * 8) / TILE;
      this.map[i] = openness(world.area, tx, ty); this.map[i + 1] = trailEdge(world.area, tx, ty); this.map[i + 2] = waterDepth(world.area, tx, ty);
    }
    for (const [k, img] of Object.entries(art)) if (img) {
      const c = document.createElement('canvas');
      c.width = c.height = 256;
      const g = c.getContext('2d', { willReadFrequently: true })!;
      g.drawImage(img, 0, 0, 256, 256);
      this.tiles[k as 'grass'] = g.getImageData(0, 0, 256, 256).data;
    }
  }

  /** Paints everything a little at a time, so the loading card keeps moving. */
  async paint(progress: (share: number) => void, cancelled: () => boolean) {
    let last = performance.now();
    const total = this.cols * this.rows;
    for (let i = 0; i < total; i++) {
      this.blocks[i] = this.block(i % this.cols, Math.floor(i / this.cols));
      if (performance.now() - last > 24) { progress((i + 1) / total); await new Promise((r) => setTimeout(r)); last = performance.now(); if (cancelled()) return; }
    }
    progress(1);
  }

  draw(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
    for (let r = Math.max(0, Math.floor(y / BLOCK)); r <= Math.min(this.rows - 1, Math.floor((y + h) / BLOCK)); r++)
      for (let c = Math.max(0, Math.floor(x / BLOCK)); c <= Math.min(this.cols - 1, Math.floor((x + w) / BLOCK)); c++) { const b = this.blocks[r * this.cols + c]; if (b) g.drawImage(b, c * BLOCK, r * BLOCK); }
  }

  dispose() { for (const b of this.blocks) if (b) b.width = b.height = 0; this.blocks.length = 0; }

  private block(bc: number, br: number): HTMLCanvasElement {
    const c = document.createElement('canvas');
    c.width = c.height = BLOCK;
    const g = c.getContext('2d')!, img = g.createImageData(BLOCK, BLOCK), d = img.data, { map, mw, big, mid, fine, grain, tiles } = this;
    const ox = bc * BLOCK, oy = br * BLOCK;
    for (let y = 0; y < BLOCK; y++) for (let x = 0; x < BLOCK; x++) {
      const wx = Math.min(ox + x, this.world.w - 1), wy = Math.min(oy + y, this.world.h - 1), n = (wy & 255) * 256 + (wx & 255);
      const mx = wx >> 3, my = wy >> 3, fx = (wx & 7) / 8, fy = (wy & 7) / 8, i = (my * mw + mx) * 3, j = i + mw * 3;
      const at = (k: number) => (map[i + k] * (1 - fx) + map[i + 3 + k] * fx) * (1 - fy) + (map[j + k] * (1 - fx) + map[j + 3 + k] * fx) * fy;
      const rough = (mid[n] - 0.5) * 0.9 + (grain[n] - 0.5) * 0.25;
      const open = at(0) + rough * 0.7, trail = at(1) + rough * 1.1, water = at(2) + rough * 0.05;
      const tone = big[n] * 0.45 + mid[n] * 0.3 + fine[n] * 0.35 + (grain[n] - 0.5) * 0.3;
      let col: Rgb, tile: Uint8ClampedArray | undefined, shade = 1;
      if (water > 0) { const ripple = fine[(((wy * 2) & 255) * 256 + (wx & 255))]; col = WATER[water < 0.05 ? 3 : Math.min(2, Math.floor(ripple * 2.6))]; if (ripple > 0.86 && water > 0.1) col = WATER[3]; tile = tiles.water; }
      else if (water > -0.12) { col = DIRT[Math.min(4, 1 + Math.floor(tone * 2.6))]; tile = tiles.dirt; }
      else if (open < 0) { col = WOOD[Math.max(0, Math.min(3, Math.floor(tone * 4.2)))]; tile = tiles.forest; }
      else if (trail < -0.75) { col = DIRT[Math.max(0, Math.min(4, Math.floor(tone * 5.2)))]; tile = tiles.dirt; if (trail > -0.95) shade = 0.84; }
      else {
        const lit = tone * 5 + Math.min(1, open * 0.35) - 0.4;
        col = GRASS[Math.max(0, Math.min(5, Math.floor(lit)))]; tile = tiles.grass;
        // Blades: a light pixel over a dark one, in tufts.
        if (mid[(n + 7710) & 65535] > 0.6 && grain[n] > 0.86) col = GRASS[Math.min(5, Math.floor(lit) + 2)];
        else if (grain[(n + 256) & 65535] > 0.94) col = GRASS[Math.max(0, Math.floor(lit) - 1)];
      }
      if (open < 0.9 && water <= -0.12) shade *= 0.72 + Math.max(0, open) * 0.31; // the forest's edge lies in shade
      const p = (y * BLOCK + x) * 4;
      if (tile) { d[p] = tile[n * 4] * shade; d[p + 1] = tile[n * 4 + 1] * shade; d[p + 2] = tile[n * 4 + 2] * shade; } else { d[p] = col[0] * shade; d[p + 1] = col[1] * shade; d[p + 2] = col[2] * shade; }
      d[p + 3] = 255;
    }
    g.putImageData(img, 0, 0);

    // Small finds in the grass: tufts, flowers and pebbles.
    const rng = createRng(bc * 971 + br * 31 + 5), area = this.world.area;
    for (let k = 0; k < 34; k++) {
      const x = rng() * BLOCK, y = rng() * BLOCK, tx = (ox + x) / TILE, ty = (oy + y) / TILE, o = openness(area, tx, ty), t = trailEdge(area, tx, ty);
      if (o < 0.5 || waterDepth(area, tx, ty) > -0.3) continue;
      const px = Math.round(x), py = Math.round(y), roll = rng();
      const dot = (c2: Rgb, dx: number, dy: number, w = 1, h = 1) => { g.fillStyle = `rgb(${c2})`; g.fillRect(px + dx, py + dy, w, h); };
      if (t < -0.6) { if (roll < 0.35) { dot(DIRT[0], 0, 1, 4, 2); dot([150, 140, 118], 0, 0, 3, 2); } continue; }
      for (let q = 0; q < 6; q++) { const h2 = 3 + Math.floor(rng() * 4); dot(GRASS[1], q * 2 - 5, -h2 + 2, 1, h2); dot(GRASS[5], q * 2 - 6, -h2 + 1, 1, h2 - 1); }
      if (roll < 0.4) { const f = FLOWERS[Math.floor(rng() * 4)]; for (let q = 0; q < 4; q++) { const fx = Math.floor(rng() * 12) - 6, fy = -Math.floor(rng() * 6) - 1; dot([f[0] * 0.7, f[1] * 0.7, f[2] * 0.7], fx, fy + 1, 2, 1); dot(f, fx, fy, 2, 1); } }
    }
    // Contact shadows under things that never move.
    g.fillStyle = '#0a160870';
    for (const p of this.world.props) {
      const rx = { tree: 26, canopy: 0, bush: 18, rock: 18, stump: 16, tent: 50, fire: 0, banner: 8, crate: 0, totem: 14, gate: 0 }[p.kind];
      if (!rx || p.x < ox - 60 || p.x > ox + BLOCK + 60 || p.y < oy - 40 || p.y > oy + BLOCK + 40) continue;
      g.beginPath(); g.ellipse(p.x - ox + 4, p.y - oy - 3, rx, rx * 0.34, 0, 0, Math.PI * 2); g.fill();
    }
    // Scorched earth around the camp fires.
    for (const p of this.world.props) if (p.kind === 'fire' && Math.abs(p.x - ox - 128) < 220 && Math.abs(p.y - oy - 128) < 220) {
      const r = createRng(9);
      for (let k = 0; k < 420; k++) { const a = r() * 6.283, q = Math.sqrt(r()) * 62; g.fillStyle = q < 26 ? '#1c140ec0' : r() < 0.5 ? '#4e3a2090' : '#2e221690'; g.fillRect(Math.round(p.x - ox + Math.cos(a) * q), Math.round(p.y - oy - 4 + Math.sin(a) * q * 0.55), 3, 2); }
    }
    return c;
  }
}
