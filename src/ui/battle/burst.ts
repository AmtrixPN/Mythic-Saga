import type { Element } from '../../data/types';
import { assets, assetIds, bestTierAsset } from '../../assets/registry';
import { ELEMENT_COLORS } from '../../assets/placeholder';
import type { Unit } from '../../combat/battle';
import { cutInMs } from '../../systems/animation';
import { heroPortrait } from '../components/common';
import { h, sleep } from '../dom';
import { STAGE_W } from '../stage';

// ------------------------------------------------------------------ face crops

const images = new Map<string, Promise<HTMLImageElement | null>>();
function loadImage(id: string): Promise<HTMLImageElement | null> {
  const url = assets.url(id);
  if (!url) return Promise.resolve(null);
  const hit = images.get(url);
  if (hit) return hit;
  const p = new Promise<HTMLImageElement | null>((done) => {
    const img = new Image();
    img.onload = () => done(img);
    img.onerror = () => { assets.markBroken(id); images.delete(url); done(null); };
    img.src = url;
  });
  images.set(url, p);
  return p;
}
/** Full splash paintings are large, so they are only kept while a battle is running. */
export function releaseSplashes() { images.clear(); }

/**
 * The unit's face, cut once from its splash art into a small canvas. `span` is how much of the painting's
 * width to show. Units without a splash show their pixel portrait.
 */
export function faceCrop(heroId: string, tier: number, w: number, ht: number, span: number, faceY = 0.42): HTMLElement {
  const wrap = h('div.bt-face');
  const id = bestTierAsset(assetIds.heroSplash, heroId, tier);
  const focus = assets.get(id)?.focus;
  const fallback = () => wrap.replaceChildren(heroPortrait(heroId, tier, Math.min(w, ht)));
  if (!focus || !assets.url(id)) { fallback(); return wrap; }
  const c = h('canvas', { width: Math.round(w * 2.5), height: Math.round(ht * 2.5) });
  c.style.width = `${w}px`; c.style.height = `${ht}px`;
  wrap.append(c);
  void loadImage(id).then((img) => {
    if (!img) { fallback(); return; }
    const g = c.getContext('2d')!;
    const sw = img.width * span, sh = (sw * ht) / w;
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, (focus.x / 100) * img.width - sw / 2, (focus.y / 100) * img.height - sh * faceY, sw, sh, 0, 0, c.width, c.height);
  });
  return wrap;
}

// ------------------------------------------------------------------ cut-in

export const CUT_IN_H = 330;

/** Made ahead of time for every unit with a burst, so the first one doesn't stutter while its art decodes. */
export function buildCutIn(u: Unit): HTMLElement {
  const url = assets.url(assetIds.cutIn(u.element));
  return h('div.bt-cutin', { style: { '--el': ELEMENT_COLORS[u.element] } as unknown as CSSStyleDeclaration },
    h('div.bt-cutin-shade'),
    h('div.bt-cutin-edge'),
    h('div.bt-cutin-band', null,
      url ? h('div.bt-cutin-bg', { style: { backgroundImage: `url(${url})` } }) : h('div.bt-cutin-bg'),
      h('div.bt-cutin-art', null, faceCrop(u.defId, u.tier ?? 1, STAGE_W + 40, CUT_IN_H, 0.66, 0.4))),
    h('div.bt-cutin-name', null, h('small', null, u.name), h('b')),
    h('div.bt-cutin-flash'));
}

/** The face fades in across the screen, the move is named, and a flash hands over to the pixel units. */
export async function playCutIn(host: HTMLElement, panel: HTMLElement, moveName: string, onFlash: () => void) {
  panel.querySelector('b')!.textContent = moveName;
  panel.style.setProperty('--cut-ms', `${cutInMs}ms`);
  host.append(panel);
  await sleep(cutInMs * 0.86); // the flash is at full white here
  onFlash();
  await sleep(cutInMs * 0.14);
  panel.remove();
}

// ------------------------------------------------------------------ full-screen pixel attack

/** Dark, main, bright, core. */
const TONES: Record<Element, [string, string, string, string]> = {
  fire: ['#8a1c10', '#f0582a', '#ffb43a', '#fff4b8'],
  water: ['#123a8a', '#2f8ae0', '#7fd8ff', '#f0ffff'],
  earth: ['#4a3018', '#8a6030', '#6ac84a', '#e0ffb0'],
  thunder: ['#4a3a9a', '#e8c42a', '#fff07a', '#ffffff'],
  light: ['#b8862a', '#ffd86a', '#fff4c0', '#ffffff'],
  dark: ['#24103a', '#6a2ab0', '#c07aff', '#f8e0ff'],
};
const W = 210; // the attack is drawn at half size and scaled up hard-edged, like the sprites
export const BURST_MS = 1150;

type Painter = (g: CanvasRenderingContext2D, t: number, w: number, ht: number, c: string[], rnd: number[]) => void;
const clamp = (v: number) => Math.max(0, Math.min(1, v));
/** Progress of a part that starts at `from` and lasts `len`. */
const part = (t: number, from: number, len: number) => clamp((t - from) / len);

function blob(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  g.fillStyle = color;
  const step = 3;
  for (let dy = -r; dy <= r; dy += step) { const half = Math.sqrt(Math.max(0, r * r - dy * dy)); g.fillRect(Math.round((x - half) / step) * step, Math.round((y + dy) / step) * step, Math.round((half * 2) / step) * step, step); }
}

const PAINTERS: Record<Element, Painter> = {
  fire(g, t, w, ht, c, r) {
    for (let i = 0; i < 15; i++) {
      const p = part(t, r[i] * 0.5, 0.3), tx = w * (0.3 + r[i + 20] * 0.75), ty = ht * (0.3 + r[i + 40] * 0.5), size = 5 + r[i + 60] * 9;
      if (p > 0 && p < 1) for (let k = 7; k >= 0; k--) { const q = p - k * 0.035; blob(g, tx - (1 - q) * w * 0.8, ty - (1 - q) * ht * 0.75, size * (1 - k * 0.1), c[k > 5 ? 0 : k > 2 ? 1 : k ? 2 : 3]); }
      const e = part(t, r[i] * 0.5 + 0.3, 0.2);
      if (e > 0 && e < 1) { blob(g, tx, ty, size * 3.4 * e, c[1]); blob(g, tx, ty, size * 2.5 * e, c[2]); if (e < 0.5) blob(g, tx, ty, size * 1.6 * e, c[3]); }
    }
    const rise = Math.sin(part(t, 0.25, 0.75) * Math.PI);
    for (let x = 0; x < w; x += 5) {
      const f = rise * ht * (0.2 + 0.13 * Math.sin(x * 0.19 + t * 26) + 0.09 * Math.sin(x * 0.07 - t * 17));
      for (let k = 0; k < 4; k++) { g.fillStyle = c[k]; const y = f * (1 - k * 0.24); g.fillRect(x, ht - y, 5, y); }
    }
  },
  water(g, t, w, ht, c, r) {
    const front = -60 + t * (w + 190);
    for (let x = 0; x < w; x += 4) {
      const d = front - x;
      if (d < 0) continue;
      const crest = Math.exp(-(((d - 34) / 40) ** 2)) * ht * 0.52, body = clamp(1 - (d - 34) / 150) * ht * 0.3 * clamp(d / 30);
      const y = Math.max(crest, body) + Math.sin(x * 0.2 + t * 30) * 5;
      if (y < 6) continue;
      for (let k = 0; k < 3; k++) { g.fillStyle = c[k]; const top = ht * 0.9 - y * (1 - k * 0.27); g.fillRect(x, top, 4, ht - top); }
      g.fillStyle = c[3]; g.fillRect(x, ht * 0.9 - y, 4, 5);
    }
    for (let i = 0; i < 46; i++) { const p = part(t, 0.1 + r[i] * 0.5, 0.35); if (p > 0 && p < 1) { g.fillStyle = c[i % 2 ? 3 : 2]; g.fillRect(front - 40 + r[i + 50] * 90, ht * (0.55 - p * 0.42 + p * p * 0.55 + r[i + 90] * 0.1), 4, 4); } }
  },
  earth(g, t, w, ht, c, r) {
    // Crags burst up from left to right, leaning forward, moss on their lit side.
    for (let i = 0; i < 11; i++) {
      const p = part(t, 0.04 + i * 0.05, 0.12), gone = part(t, 0.78, 0.2), x = (i / 10) * w, tall = ht * (0.2 + r[i] * 0.34) * p * (1 - gone), wide = 20 + r[i + 20] * 18;
      for (let y = 0; y < tall; y += 3) {
        const k = 1 - y / tall, half = wide * k ** 0.8 + (r[(i * 7 + Math.floor(y / 12)) % 200] - 0.5) * 9 * k, by = ht * 0.97 - y, lean = (y / tall) * 24;
        g.fillStyle = c[0]; g.fillRect(x - half + lean, by, half * 2, 3);
        g.fillStyle = c[1]; g.fillRect(x - half + lean, by, half * 1.15, 3);
        g.fillStyle = '#c09a60'; g.fillRect(x - half * 0.72 + lean, by, half * 0.3, 3);
        g.fillStyle = c[2]; g.fillRect(x - half + lean, by, 3 + half * 0.16, 3);
      }
    }
    for (let i = 0; i < 60; i++) { const p = (t * (0.9 + r[i]) + r[i + 60]) % 1; g.fillStyle = c[i % 3 ? 2 : 3]; const s = i % 4 ? 4 : 6; g.fillRect(p * (w + 40) - 20, ht * (0.1 + r[i + 120] * 0.8) + Math.sin(p * 9 + i) * 22, s, s / 2); }
  },
  thunder(g, t, w, ht, c, r) {
    for (let i = 0; i < 11; i++) {
      const p = part(t, 0.02 + i * 0.075, 0.16);
      if (p <= 0 || p >= 1) continue;
      let x = w * (0.25 + r[i] * 0.72);
      const end = ht * (0.45 + r[i + 20] * 0.45), wide = p < 0.5 ? 9 : 4;
      if (p < 0.2) { g.fillStyle = `${c[2]}55`; g.fillRect(0, 0, w, ht); }
      for (let y = 0, k = 0; y < end; y += 12, k++) {
        const nx = x + (r[(i * 13 + k) % 200] - 0.5) * 30;
        for (let q = 0; q < 12; q += 3) { const at = x + ((nx - x) * q) / 12; g.fillStyle = c[1]; g.fillRect(at - wide, y + q, wide * 2, 3); g.fillStyle = c[3]; g.fillRect(at - wide / 3, y + q, (wide * 2) / 3, 3); }
        x = nx;
      }
      blob(g, x, end, 22 * p + 5, `${c[2]}aa`); blob(g, x, end, 11 * (1 - p) + 2, c[3]);
    }
  },
  light(g, t, w, ht, c, r) {
    for (let i = 0; i < 8; i++) {
      const p = part(t, 0.02 + i * 0.08, 0.34);
      if (p <= 0 || p >= 1) continue;
      const x = w * (0.12 + r[i] * 0.85), wide = Math.sin(p * Math.PI) * (9 + r[i + 10] * 14);
      [`${c[1]}88`, `${c[2]}cc`, c[3]].forEach((col, k) => { g.fillStyle = col; const a = Math.round(wide * (1 - k * 0.32)); g.fillRect(x - a, 0, a * 2, ht * 0.93); });
      blob(g, x, ht * 0.93, wide * 1.5, `${c[2]}aa`);
    }
    for (let i = 0; i < 70; i++) { const p = (t * (0.7 + r[i]) + r[i + 70]) % 1; g.fillStyle = c[i % 2 ? 3 : 1]; const s = i % 5 ? 3 : 6; g.fillRect(r[i + 100] * w, ht * (1 - p), s, s); }
  },
  dark(g, t, w, ht, c, r) {
    const cx = w * 0.68, cy = ht * 0.5, pull = part(t, 0, 0.5), boom = part(t, 0.5, 0.42);
    if (boom <= 0) {
      for (let i = 0; i < 90; i++) { const a = r[i] * 6.28 + pull * 5, d = (1 - ((pull * 1.5 + r[i + 90]) % 1)) * ht * 0.55; g.fillStyle = c[1 + (i % 2)]; g.fillRect(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 4, 4); }
      blob(g, cx, cy, 34 * pull + 5, c[2]); blob(g, cx, cy, 31 * pull + 3, c[0]);
    } else if (boom < 1) {
      const R = boom * ht * 0.75;
      for (let i = 0; i < 130; i++) { const a = (i / 130) * 6.283; g.fillStyle = c[i % 3 ? 1 : 2]; const d = R * (0.85 + r[i] * 0.2); g.fillRect(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 9 * (1 - boom) + 2, 9 * (1 - boom) + 2); }
      // A ragged star of shadow, not a plain disc.
      for (let i = 0; i < 22; i++) { const a = (i / 22) * 6.283 + r[i]; const len = (30 + r[i + 60] * 90) * (1 - boom) * Math.min(1, boom * 6); for (let d = 0; d < len; d += 4) { const s = 13 * (1 - d / len) + 2; g.fillStyle = c[d < len * 0.35 ? 3 : d < len * 0.65 ? 2 : 1]; g.fillRect(cx + Math.cos(a) * d - s / 2, cy + Math.sin(a) * d - s / 2, s, s); } }
      blob(g, cx, cy, 30 * (1 - boom), c[3]);
    }
    for (let i = 0; i < 6; i++) {
      const p = part(t, 0.3 + i * 0.1, 0.18);
      if (p <= 0 || p >= 1) continue;
      const sx = w * (0.25 + r[i + 10] * 0.5), sy = ht * (0.25 + r[i + 30] * 0.5), dir = i % 2 ? 1 : -1;
      for (let y = -78; y < -78 + 156 * Math.min(1, p * 2.6); y += 3) {
        const bow = Math.sqrt(1 - (y / 80) ** 2), thick = bow * 26 * (1 - p) + 1, at = sx + dir * bow * 56;
        g.fillStyle = c[2]; g.fillRect(at - thick / 2 - 3, sy + y, thick + 6, 3);
        g.fillStyle = c[3]; g.fillRect(at - thick / 4, sy + y, thick / 2, 3);
      }
    }
  },
};

/** Covers the whole screen with the element's attack, in chunky pixels. Resolves when it has faded. */
export function pixelAttack(canvas: HTMLCanvasElement, element: Element, speed: number): Promise<void> {
  const box = { w: canvas.offsetWidth || STAGE_W, h: canvas.offsetHeight || 760 };
  canvas.width = W;
  canvas.height = Math.round((W * box.h) / box.w);
  const g = canvas.getContext('2d')!;
  const rnd = Array.from({ length: 200 }, () => Math.random());
  const start = performance.now(), ms = BURST_MS / speed;
  return new Promise((done) => {
    const finish = () => { canvas.width = canvas.height = 1; done(); };
    const frame = (now: number) => {
      const t = (now - start) / ms;
      if (t >= 1 || !canvas.isConnected) { finish(); return; }
      g.clearRect(0, 0, W, canvas.height);
      PAINTERS[element](g, Math.max(0, t), W, canvas.height, TONES[element], rnd);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
}
