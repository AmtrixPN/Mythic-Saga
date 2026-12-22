import { assets } from '../../assets/registry';
import { backgroundEl } from '../../assets/sprite';
import { h } from '../dom';

/**
 * The Gate of Legends, sealed. The painted gate (`bg.menu`) has an empty arch, and two door leaves
 * are fitted into it. The leaves, chains and seal are drawn once in code as stand-ins, and each is
 * replaced by painted art as soon as its registry id (`ui.summon.*`) is delivered.
 */

/** The arch opening inside the 1080x1920 gate painting. */
export const ARCH = { x: 178, y: 328, w: 724, h: 1070 };
const LEAF_W = ARCH.w / 2;
const SPRING = 257; // where the curve meets the straight jambs, from the top of the opening
const RADIUS = (LEAF_W * LEAF_W + SPRING * SPRING) / (2 * SPRING);
const SEAL_Y = 540;
const SEAL_R = 285;

export function loadImage(url: string | null): Promise<HTMLImageElement | null> {
  if (!url) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    const give = (v: HTMLImageElement | null) => { clearTimeout(t); resolve(v); };
    const t = setTimeout(() => give(null), 4000);
    img.onload = () => { img.decode().then(() => give(img), () => give(img)); };
    img.onerror = () => give(null);
    img.src = url;
  });
}

/** Path of the whole opening, in opening coordinates, inset by `d`. */
function archPath(g: CanvasRenderingContext2D, d = 0) {
  const a = Math.asin(LEAF_W / RADIUS);
  g.beginPath();
  g.moveTo(d, ARCH.h - d);
  g.lineTo(d, SPRING);
  g.arc(LEAF_W, RADIUS, RADIUS - d, -Math.PI / 2 - a, -Math.PI / 2 + a);
  g.lineTo(ARCH.w - d, ARCH.h - d);
  g.closePath();
}

function canvas(w: number, hgt: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w; c.height = hgt;
  return [c, c.getContext('2d')!];
}

function gold(g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number) {
  const grad = g.createLinearGradient(x0, y0, x1, y1);
  grad.addColorStop(0, '#fff0b8'); grad.addColorStop(0.3, '#e2b552'); grad.addColorStop(0.65, '#9c6a1e'); grad.addColorStop(1, '#d9a944');
  return grad;
}

/** Both closed doors on one canvas; the leaves are cut from it. */
function drawDoors(sigil: HTMLImageElement | null): HTMLCanvasElement {
  const [c, g] = canvas(ARCH.w, ARCH.h);
  const { w, h: H } = ARCH;
  archPath(g); g.save(); g.clip();

  const base = g.createLinearGradient(0, 0, 0, H);
  base.addColorStop(0, '#2b6a68'); base.addColorStop(0.45, '#1b4a4c'); base.addColorStop(1, '#0c2529');
  g.fillStyle = base; g.fillRect(0, 0, w, H);

  // Timber planks with a lit left edge, a dark seam and a little grain.
  const plank = w / 10;
  for (let i = 0; i < 10; i++) {
    const x = i * plank;
    g.fillStyle = i % 2 ? '#ffffff0a' : '#0000001c'; g.fillRect(x, 0, plank, H);
    g.fillStyle = '#04121499'; g.fillRect(x - 2, 0, 4, H);
    g.fillStyle = '#8fe0d02e'; g.fillRect(x + 2, 0, 2, H);
    g.strokeStyle = '#04121440'; g.lineWidth = 1.5;
    for (let k = 0; k < 4; k++) {
      const gx = x + 12 + k * 15;
      g.beginPath(); g.moveTo(gx, 0);
      for (let y = 0; y <= H; y += 90) g.lineTo(gx + Math.sin(y * 0.011 + i * 2 + k) * 4, y);
      g.stroke();
    }
  }

  // Iron bands with gold trim and rivets.
  for (const y of [236, 838, 1000]) {
    g.fillStyle = '#0b1c22'; g.fillRect(0, y - 4, w, 58);
    const band = g.createLinearGradient(0, y, 0, y + 50);
    band.addColorStop(0, '#5d7f86'); band.addColorStop(0.4, '#2c4950'); band.addColorStop(1, '#152a30');
    g.fillStyle = band; g.fillRect(0, y, w, 50);
    g.fillStyle = gold(g, 0, y, 0, y + 6); g.fillRect(0, y, w, 6);
    g.fillStyle = gold(g, 0, y + 44, 0, y + 50); g.fillRect(0, y + 44, w, 6);
    for (let x = 45; x < w; x += plank) {
      g.beginPath(); g.arc(x, y + 25, 9, 0, 7); g.fillStyle = '#1a1206'; g.fill();
      g.beginPath(); g.arc(x, y + 25, 7, 0, 7); g.fillStyle = gold(g, x - 7, y + 18, x + 7, y + 32); g.fill();
      g.beginPath(); g.arc(x - 2, y + 22, 2, 0, 7); g.fillStyle = '#fff'; g.fill();
    }
  }

  // Medallion with the engraved sigil, split down the middle by the door seam.
  const cx = w / 2;
  g.beginPath(); g.arc(cx, SEAL_Y, SEAL_R + 16, 0, 7); g.fillStyle = '#081a1e'; g.fill();
  g.beginPath(); g.arc(cx, SEAL_Y, SEAL_R + 6, 0, 7); g.lineWidth = 16; g.strokeStyle = gold(g, cx - 200, SEAL_Y - 280, cx + 200, SEAL_Y + 280); g.stroke();
  g.beginPath(); g.arc(cx, SEAL_Y, SEAL_R + 1, 0, 7); g.lineWidth = 3; g.strokeStyle = '#1a1206'; g.stroke();
  const disc = g.createRadialGradient(cx - 60, SEAL_Y - 100, 20, cx, SEAL_Y, SEAL_R);
  disc.addColorStop(0, '#22585a'); disc.addColorStop(1, '#0b2529');
  g.beginPath(); g.arc(cx, SEAL_Y, SEAL_R - 2, 0, 7); g.fillStyle = disc; g.fill();
  g.globalAlpha = 0.75;
  drawSigil(g, sigil, cx, SEAL_Y, SEAL_R - 14, '#d9a944');
  g.globalAlpha = 1;

  // Seam, soft shade towards the jambs, then the gold frame.
  g.fillStyle = '#030b0d'; g.fillRect(cx - 3, 0, 6, H);
  for (const s of [-1, 1]) { g.fillStyle = gold(g, 0, 0, 0, H); g.fillRect(cx + s * 9 - 5, 0, 10, H); g.fillStyle = '#1a1206'; g.fillRect(cx + s * 15 - 1, 0, 2, H); }
  const side = g.createLinearGradient(0, 0, w, 0);
  side.addColorStop(0, '#020a10bb'); side.addColorStop(0.2, '#020a1000'); side.addColorStop(0.8, '#020a1000'); side.addColorStop(1, '#020a10bb');
  g.fillStyle = side; g.fillRect(0, 0, w, H);
  g.restore();
  archPath(g, 11); g.lineJoin = 'round';
  g.lineWidth = 26; g.strokeStyle = '#1a1206'; g.stroke();
  g.lineWidth = 18; g.strokeStyle = gold(g, 0, 0, w, H); g.stroke();
  g.lineWidth = 3; g.strokeStyle = '#fff6d6'; g.stroke();
  return c;
}

/** The sigil in one flat colour: ChatGPT's `ui.sigil` art, or plain rings without it. */
function drawSigil(g: CanvasRenderingContext2D, img: HTMLImageElement | null, x: number, y: number, r: number, color: string) {
  const size = Math.ceil(r * 2);
  const [c, k] = canvas(size, size);
  if (img) {
    k.drawImage(img, 0, 0, size, size);
    k.globalCompositeOperation = 'source-in'; k.fillStyle = color; k.fillRect(0, 0, size, size);
  } else {
    k.strokeStyle = color; k.lineWidth = 5; k.translate(r, r);
    for (const f of [0.96, 0.76, 0.4]) { k.beginPath(); k.arc(0, 0, r * f, 0, 7); k.stroke(); }
    for (const flip of [1, -1]) {
      k.beginPath();
      for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + (i * Math.PI * 2) / 3; k.lineTo(Math.cos(a) * r * 0.76, flip * Math.sin(a) * r * 0.76); }
      k.closePath(); k.stroke();
    }
  }
  g.drawImage(c, x - r, y - r);
}

function half(src: CanvasImageSource, side: 'l' | 'r', cls: string): HTMLCanvasElement {
  const [c, g] = canvas(LEAF_W, ARCH.h);
  g.drawImage(src, side === 'l' ? 0 : LEAF_W, 0, LEAF_W, ARCH.h, 0, 0, LEAF_W, ARCH.h);
  c.className = cls;
  return c;
}

/** Two crossed chains and the padlock seal, over the closed doors. */
function drawChains(lock: HTMLImageElement | null): HTMLCanvasElement {
  const [c, g] = canvas(ARCH.w, ARCH.h);
  const link = (x: number, y: number, a: number, edge: boolean) => {
    g.save(); g.translate(x, y); g.rotate(a);
    for (const [lw, s] of [[17, '#120c04'], [11, '#a97b28'], [4, '#ffe9a8']] as [number, string][]) {
      g.beginPath();
      if (edge) { g.moveTo(-19, 0); g.lineTo(19, 0); } else g.ellipse(0, 0, 25, 14, 0, 0, 7);
      g.lineCap = 'round'; g.lineWidth = lw; g.strokeStyle = s; g.stroke();
    }
    g.restore();
  };
  for (const [x0, y0, x1, y1] of CHAIN_LINES) {
    const len = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), n = Math.round(len / 34);
    for (const pass of [false, true]) for (let i = 0; i <= n; i++) if ((i % 2 === 1) === pass) {
      const t = i / n, sag = Math.sin(t * Math.PI) * 26;
      link(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag, a, pass);
    }
  }
  const x = ARCH.w / 2, y = SEAL_Y + 24;
  if (lock) { g.drawImage(lock, x - 90, y - 90, 180, 180); return c; }
  g.lineJoin = 'round';
  const shield = (s: number) => { g.beginPath(); g.moveTo(x, y - 78 * s); g.lineTo(x + 62 * s, y - 50 * s); g.lineTo(x + 56 * s, y + 22 * s); g.lineTo(x, y + 80 * s); g.lineTo(x - 56 * s, y + 22 * s); g.lineTo(x - 62 * s, y - 50 * s); g.closePath(); };
  shield(1.08); g.fillStyle = '#120c04'; g.fill();
  shield(1); g.fillStyle = gold(g, x - 60, y - 80, x + 60, y + 80); g.fill();
  shield(0.76); g.fillStyle = '#0d2c30'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#1a1206'; g.stroke();
  const gem = (s: number) => { g.beginPath(); g.moveTo(x, y - 40 * s); g.lineTo(x + 24 * s, y - 4); g.lineTo(x, y + 34 * s); g.lineTo(x - 24 * s, y - 4); g.closePath(); };
  gem(1.2); g.fillStyle = '#1a1206'; g.fill();
  const gg = g.createLinearGradient(x - 20, y - 40, x + 20, y + 34); gg.addColorStop(0, '#e6fffa'); gg.addColorStop(0.4, '#58e0c8'); gg.addColorStop(1, '#0f6a60');
  gem(1); g.fillStyle = gg; g.fill();
  return c;
}

/** Chain runs in opening coordinates. */
const CHAIN_LINES: [number, number, number, number][] = [
  [24, 300, 700, 800], [700, 300, 24, 800],
];

export interface Gate {
  el: HTMLElement; left: HTMLElement; right: HTMLElement; chains: HTMLElement; doors: HTMLElement;
  seam: HTMLElement; spill: HTMLElement; mist: HTMLElement;
  /** Lit sigil layers for one colour, one half per leaf. */
  glow: (color: string) => HTMLElement[];
}

export async function buildGate(): Promise<Gate> {
  const [sigil, artL, artR, artChains, lock] = await Promise.all(['ui.sigil', 'ui.summon.door_left', 'ui.summon.door_right', 'ui.summon.chains', 'ui.summon.seal'].map((id) => loadImage(assets.url(id))));
  const drawn = artL && artR ? null : drawDoors(sigil);
  const leaf = (side: 'l' | 'r', art: HTMLImageElement | null) => {
    const el = h('div.ss-leaf', { class: side });
    if (art && !drawn) { art.className = 'ss-leaf-art'; el.append(art); } else el.append(half(drawn!, side, 'ss-leaf-art'));
    return el;
  };
  const left = leaf('l', artL), right = leaf('r', artR);
  const chains = h('div.ss-chains');
  if (artChains) { artChains.className = 'ss-leaf-art'; chains.append(artChains); } else { const c = drawChains(lock); c.className = 'ss-leaf-art'; chains.append(c); }
  const seam = h('div.ss-seam');
  const spill = h('div.ss-spill');
  const mist = h('div.ss-mist');
  const doors = h('div.ss-doors', null, h('div.ss-portal'), left, right, seam, chains, mist);
  const bg = backgroundEl('bg.menu'); bg.classList.add('ss-gate-art');
  const el = h('div.ss-scene', null, bg, h('div.ss-night'), spill, doors);
  const glow = (color: string) => {
    const [c, g] = canvas(ARCH.w, ARCH.h);
    g.shadowColor = color; g.shadowBlur = 26;
    drawSigil(g, sigil, ARCH.w / 2, SEAL_Y, SEAL_R - 14, color);
    g.shadowBlur = 0;
    g.globalAlpha = 0.55; drawSigil(g, sigil, ARCH.w / 2, SEAL_Y, SEAL_R - 14, '#ffffff');
    const l = half(c, 'l', 'ss-leaf-glow'), r = half(c, 'r', 'ss-leaf-glow');
    left.append(l); right.append(r);
    return [l, r];
  };
  return { el, left, right, chains, doors, seam, spill, mist, glow };
}

/** Seal centre and chain ends in stage coordinates, for particles. */
export function gatePoints(stageW: number, stageH: number) {
  const w = Math.max(stageW, (stageH * 9) / 16), k = w / 1080;
  const x0 = (stageW - w) / 2, y0 = (stageH - (w * 16) / 9) / 2;
  const at = (x: number, y: number): [number, number] => [x0 + (ARCH.x + x) * k, y0 + (ARCH.y + y) * k];
  return { seal: at(ARCH.w / 2, SEAL_Y), chains: CHAIN_LINES.map(([a, b, c, d]) => [at(a, b), at(c, d)] as const) };
}
