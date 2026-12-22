import { assets, assetIds, bestTierAsset } from '../../assets/registry';
import { ELEMENT_COLORS, placeholderUrl } from '../../assets/placeholder';
import { createRng } from '../../core/rng';
import { content } from '../../data/content';
import { recruitEnemyId } from '../../data/recruits';
import type { PropKind } from '../../roam/world';

/**
 * Pictures for the open world. Every one is looked up in the registry first (`roam.*`); until ChatGPT's art is
 * delivered, a stand-in is drawn here. All pixel art is 1:1 with the world's art pixels.
 */
export type Img = HTMLCanvasElement | HTMLImageElement;
/** A strip of equal frames. Its bottom centre stands on the ground. */
export interface Strip { img: Img; fw: number; fh: number; n: number; fps: number }
export type ClipName = 'idle' | 'walk' | 'windup' | 'attack';
export interface Clip extends Strip { from: number; /** Rows for facing down, sideways and up, when the art has them. */ rows: boolean }
export interface UnitArt { clips: Partial<Record<ClipName, Clip>>; /** The art looks left. */ left: boolean; /** Feet, from the top of the frame. */ feet: number; scale: number; tall: number; flash: Map<Img, HTMLCanvasElement> }

type G = CanvasRenderingContext2D;
function sheet(w: number, h: number): [HTMLCanvasElement, G] {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.imageSmoothingEnabled = false;
  return [c, g];
}
const oval = (g: G, x: number, y: number, rx: number, ry: number, col: string, turn = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2); g.fill(); };
const poly = (g: G, col: string, ...p: number[]) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
const bar = (g: G, col: string, w: number, ...p: number[]) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };

function mix(a: string, b: string, t: number): string {
  const p = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * t).toString(16).padStart(2, '0')).join('')}`;
}
const dark = (c: string, t = 0.35) => mix(c, '#0c0a14', t);
const light = (c: string, t = 0.3) => mix(c, '#fff6d0', t);

/** Hard edges and a dark outline, so smooth shapes read as pixel art. */
function pixelate(c: HTMLCanvasElement, g: G, outline = '#17100f') {
  const { width: w, height: h } = c, d = g.getImageData(0, 0, w, h), a = d.data;
  const on = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) { on[i] = a[i * 4 + 3] > 120 ? 1 : 0; a[i * 4 + 3] = on[i] ? 255 : 0; }
  const [r, gg, b] = [1, 3, 5].map((k) => parseInt(outline.slice(k, k + 2), 16));
  for (let i = 0; i < w * h; i++) {
    if (on[i]) continue;
    const x = i % w;
    if ((x && on[i - 1]) || (x < w - 1 && on[i + 1]) || on[i - w] || on[i + w]) { a[i * 4] = r; a[i * 4 + 1] = gg; a[i * 4 + 2] = b; a[i * 4 + 3] = 255; }
  }
  g.putImageData(d, 0, 0);
}
function strip(n: number, fw: number, fh: number, fps: number, draw: (g: G, i: number) => void, outline?: string | null): Strip {
  const [c, g] = sheet(fw * n, fh);
  for (let i = 0; i < n; i++) { g.save(); g.beginPath(); g.rect(i * fw, 0, fw, fh); g.clip(); g.translate(i * fw, 0); draw(g, i); g.restore(); }
  if (outline !== null) pixelate(c, g, outline);
  return { img: c, fw, fh, n, fps };
}
/** Repeatable random numbers, so the stand-ins look the same every time. */
const seeded = createRng;

// ------------------------------------------------------------------ enemies

interface Look { skin: string; cloth: string; accent: string; weapon: 'axe' | 'spear' | 'log'; big: number; helm?: boolean }

/** A stocky orc that faces right. `step` swings the legs, `arm` raises (-1) or swings down (1) the weapon. */
function orc(g: G, l: Look, step: number, arm: number) {
  const b = l.big, x = 48, foot = 88;
  g.save(); g.translate(x, foot); g.scale(b, b); g.translate(-x, -foot);
  const bob = Math.abs(step) * -2, lean = arm * 3;
  const skinLo = dark(l.skin), clothLo = dark(l.cloth);
  // legs
  bar(g, clothLo, 9, 42, 72, 40 - step * 7, 85); bar(g, l.cloth, 9, 54, 72, 55 + step * 7, 85);
  oval(g, 41 - step * 7, 86, 6, 3, '#2a1c14'); oval(g, 57 + step * 7, 86, 6, 3, '#3a281c');
  g.translate(lean, bob);
  // far arm
  bar(g, skinLo, 8, 36, 53, 31 + step * 4, 65);
  // body
  oval(g, 48, 61, 16, 15, l.cloth); oval(g, 44, 63, 11, 12, clothLo); oval(g, 52, 57, 9, 8, l.skin); oval(g, 54, 55, 5, 4, light(l.skin));
  bar(g, '#2a1c14', 4, 34, 69, 62, 69); oval(g, 50, 69, 3, 3, l.accent);
  oval(g, 35, 50, 8, 6, '#8a8478'); oval(g, 34, 48, 5, 3, '#c9c2b0');
  // weapon behind the hand
  const hx = arm < -0.2 ? 58 : arm > 0.2 ? 70 : 64, hy = arm < -0.2 ? 38 : arm > 0.2 ? 64 : 60;
  const ang = arm < -0.2 ? -2.0 : arm > 0.2 ? 0.55 : -0.95;
  g.save(); g.translate(hx, hy); g.rotate(ang);
  if (l.weapon === 'spear') { bar(g, '#7a5530', 3, -22, 0, 26, 0); poly(g, '#d8dde2', 24, -5, 38, 0, 24, 5); }
  else if (l.weapon === 'log') { bar(g, '#6a4526', 13, -6, 0, 32, 0); bar(g, '#8a6038', 6, -4, -3, 30, -3); oval(g, 33, 0, 4, 7, '#c9a06a'); }
  else { bar(g, '#7a5530', 3, -10, 0, 22, 0); poly(g, '#8d97a0', 14, 0, 11, 14, 22, 17, 27, 6, 25, 0); poly(g, '#d8dde2', 12, 13, 22, 17, 26, 8, 22, 13); }
  g.restore();
  bar(g, l.skin, 8, 58, 53, hx, hy); oval(g, hx, hy, 5, 5, light(l.skin, 0.15));
  // head: long ears, heavy jaw, tusks
  poly(g, skinLo, 36, 34, 22, 28, 35, 41);
  oval(g, 50, 36, 15, 13, l.skin); oval(g, 53, 32, 9, 7, light(l.skin, 0.22)); oval(g, 55, 43, 10, 6, skinLo); oval(g, 56, 42, 9, 4, l.skin);
  poly(g, '#fff4d8', 51, 43, 53, 37, 55, 43); poly(g, '#fff4d8', 60, 43, 62, 37, 64, 43);
  g.fillStyle = '#1a1010'; g.fillRect(51, 31, 5, 4); g.fillRect(60, 31, 4, 4); g.fillStyle = '#ffe36a'; g.fillRect(53, 32, 2, 2); g.fillRect(61, 32, 2, 2);
  poly(g, '#1a1010', 49, 29, 57, 31, 49, 31);
  if (l.helm) { poly(g, '#d8ccb0', 34, 30, 40, 17, 56, 15, 66, 26, 66, 30); poly(g, '#a99a7c', 34, 30, 40, 20, 46, 30); poly(g, '#fff4d8', 62, 26, 76, 14, 68, 30); poly(g, '#fff4d8', 40, 20, 32, 8, 48, 16); }
  else { poly(g, l.accent === '#c9d3dc' ? '#5a4630' : '#a8322a', 40, 25, 36, 12, 46, 17, 50, 9, 56, 24); }
  g.restore();
}

function slime(g: G, p: { primary: string; secondary: string; accent: string }, squash: number, up: number) {
  const w = 26 * (1 + squash * 0.25), h = 23 * (1 - squash * 0.3), y = 88 - h - up;
  oval(g, 48, y + h * 0.35, w, h * 0.85, p.secondary); oval(g, 48, y, w * 0.95, h, p.primary); oval(g, 40, y - h * 0.35, w * 0.4, h * 0.35, light(p.primary, 0.35));
  g.fillStyle = '#141a10'; g.fillRect(50, y - 4, 5, 8); g.fillRect(62, y - 4, 5, 8); g.fillStyle = '#fff'; g.fillRect(51, y - 3, 2, 3); g.fillRect(63, y - 3, 2, 3);
  bar(g, '#e8dcc0', 4, 44, y - h * 0.8, 43, y - h - 6); oval(g, 43, y - h - 8, 9, 5, '#c0503a'); oval(g, 40, y - h - 9, 2, 1.5, '#fff0d0');
  oval(g, 30, y - h * 0.55, 6, 4, p.accent);
}
function imp(g: G, p: { primary: string; secondary: string; accent: string }, step: number, reach: number) {
  const y = -Math.abs(step) * 3;
  bar(g, p.secondary, 6, 44, 74, 40 - step * 7, 86); bar(g, p.primary, 6, 52, 74, 55 + step * 7, 86);
  bar(g, p.primary, 4, 38, 70 + y, 26, 66 + y, 22, 56 + y); oval(g, 21, 51 + y, 6, 8, '#ff7a2a'); oval(g, 21, 53 + y, 3, 5, '#ffe36a');
  oval(g, 47, 67 + y, 12, 12, p.primary); oval(g, 51, 68 + y, 7, 8, light(p.primary, 0.25));
  bar(g, p.primary, 5, 56, 63 + y, 64 + reach * 9, 66 + y - reach * 5);
  oval(g, 50, 48 + y, 14, 12, p.primary); oval(g, 53, 45 + y, 8, 6, light(p.primary, 0.2));
  poly(g, '#f0dcb0', 40, 40 + y, 32, 24 + y, 46, 36 + y); poly(g, '#f0dcb0', 56, 37 + y, 64, 23 + y, 62, 41 + y);
  g.fillStyle = '#1a0808'; g.fillRect(52, 44 + y, 5, 6); g.fillRect(60, 44 + y, 4, 6); g.fillStyle = p.accent; g.fillRect(54, 45 + y, 2, 3); g.fillRect(61, 45 + y, 2, 3);
}
function wisp(g: G, p: { primary: string; secondary: string; accent: string }, f: number, hot: number) {
  const y = 52 + Math.sin((f / 4) * Math.PI * 2) * 3, r = 15 + hot * 3;
  for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283 + f * 0.5; bar(g, i % 2 ? p.secondary : p.primary, 4, 48 + Math.cos(a) * r, y + Math.sin(a) * r, 48 + Math.cos(a + 0.5) * (r + 11), y + Math.sin(a + 0.5) * (r + 11)); }
  oval(g, 48, y, r, r, p.secondary); oval(g, 48, y, r - 3, r - 3, p.primary); oval(g, 46, y - 3, r - 7, r - 7, '#fffbe0');
  g.fillStyle = '#2a2050'; g.fillRect(48, y - 3, 4, 7); g.fillRect(56, y - 3, 4, 7);
}

function enemyStandIn(id: string): UnitArt {
  const e = content.enemies.get(id), pal = e?.palette ?? { primary: '#888888', secondary: '#444444', accent: '#ffffff' };
  let draw: ((g: G, clip: ClipName, i: number) => void) | null = null;
  const cyc = (i: number) => [0, 1, 0, -1][i];
  if (e?.shape === 'humanoid') {
    const l: Look = { skin: pal.primary, cloth: pal.secondary, accent: pal.accent, weapon: e.boss ? 'log' : id.includes('spear') ? 'spear' : id.includes('brute') ? 'log' : 'axe', big: e.boss ? 1.06 : id.includes('brute') ? 1.08 : 0.92, helm: e.boss };
    draw = (g, c, i) => orc(g, l, c === 'walk' ? cyc(i) : 0, c === 'windup' ? -1 : c === 'attack' ? 1 : i % 2 ? 0.05 : 0);
  } else if (id === 'moss_slime') draw = (g, c, i) => (c === 'walk' ? slime(g, pal, [0.6, -0.5, -0.4, 0.3][i], [0, 9, 12, 2][i]) : slime(g, pal, c === 'windup' ? 1 : c === 'attack' ? -0.6 : i ? 0.25 : 0, 0));
  else if (id === 'ember_imp') draw = (g, c, i) => imp(g, pal, c === 'walk' ? cyc(i) : 0, c === 'windup' ? -1 : c === 'attack' ? 1 : 0);
  else if (id === 'storm_wisp') draw = (g, c, i) => wisp(g, pal, i, c === 'windup' ? 1 : 0);
  if (!draw) {
    // Anything else the player recruited: its blocky silhouette, scaled up.
    const img = new Image();
    img.src = placeholderUrl({ kind: 'enemy', enemyId: id });
    return { clips: { idle: { img, fw: 32, fh: 32, n: 1, fps: 1, from: 0, rows: false } }, left: true, feet: 31, scale: 2.4, tall: 74, flash: new Map() };
  }
  const paint = draw, order: ClipName[] = ['idle', 'idle', 'walk', 'walk', 'walk', 'walk', 'windup', 'attack'], at = [0, 1, 0, 1, 2, 3, 0, 0];
  const s = strip(8, 96, 96, 6, (g, i) => paint(g, order[i], at[i]));
  const clip = (from: number, n: number, fps: number): Clip => ({ ...s, from, n, fps, rows: false });
  return { clips: { idle: clip(0, 2, 2.4), walk: clip(2, 4, 8), windup: clip(6, 1, 1), attack: clip(7, 1, 1) }, left: false, feet: 88, scale: e?.boss ? 1.75 : 1, tall: e?.boss ? 150 : id === 'moss_slime' ? 56 : 74, flash: new Map() };
}

// ------------------------------------------------------------------ loading

const loaded = new Map<string, HTMLImageElement>();
async function load(id: string): Promise<HTMLImageElement | null> {
  const url = assets.url(id);
  if (!url) return null;
  const hit = loaded.get(url);
  if (hit) return hit;
  const img = new Image();
  img.src = url;
  try { await img.decode(); loaded.set(url, img); return img; } catch { assets.markBroken(id); return null; }
}
export const releaseRoamArt = () => loaded.clear();

async function loadClip(id: string): Promise<Clip | undefined> {
  const img = await load(id), a = assets.get(id)?.animation;
  if (!img || !a) return undefined;
  return { img, fw: a.frameWidth, fh: a.frameHeight, n: a.frames, fps: a.fps, from: 0, rows: img.height >= a.frameHeight * 3 };
}

/** Art for one unit: ChatGPT's walking sheets, else the battle strips, else a stand-in. */
export async function unitArt(kind: 'hero' | 'enemy', id: string, tier = 1): Promise<UnitArt> {
  const enemy = kind === 'enemy' ? id : recruitEnemyId(id);
  const key = enemy ?? id;
  const [idle, walk, attack] = await Promise.all(['idle', 'walk', 'attack'].map((s) => loadClip(`roam.${key}.${s}`)));
  if (walk) return { clips: { idle: idle ?? { ...walk, n: 1 }, walk, attack }, left: false, feet: walk.fh - 8, scale: 1, tall: walk.fh * 0.72, flash: new Map() };
  if (enemy) return enemyStandIn(enemy);
  const idleId = bestTierAsset(assetIds.heroIdle, id, tier), base = idleId.replace(/idle$/, '');
  const [i, at, sk] = await Promise.all([loadClip(idleId), loadClip(`${base}attack`), loadClip(`${base}skill`)]);
  if (i) return { clips: { idle: i, attack: at ?? sk }, left: false, feet: 88, scale: 1, tall: 82, flash: new Map() };
  const img = new Image();
  img.src = placeholderUrl({ kind: 'hero', heroId: id, tier });
  return { clips: { idle: { img, fw: 32, fh: 32, n: 1, fps: 1, from: 0, rows: false } }, left: false, feet: 31, scale: 2.4, tall: 74, flash: new Map() };
}

/** The same sheet in one flat colour, for the hit flash. Made the first time it is needed. */
export function flat(art: UnitArt, img: Img): HTMLCanvasElement {
  let c = art.flash.get(img);
  if (!c) {
    let g: G;
    [c, g] = sheet(img.width, img.height);
    g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    art.flash.set(img, c);
  }
  return c;
}

// ------------------------------------------------------------------ scenery

export type SceneArt = PropKind | 'chest' | 'charge' | 'gold' | 'heart' | 'item';

const LEAF = ['#12260d', '#1f3d11', '#335718', '#517421', '#82952e', '#b9b642'];
function crown(g: G, rnd: () => number, cx: number, cy: number, w: number, h: number) {
  const blobs = Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * 6.283; return [cx + Math.cos(a) * w * (0.52 + rnd() * 0.12), cy + Math.sin(a) * h * (0.5 + rnd() * 0.12), w * (0.4 + rnd() * 0.12)]; });
  blobs.push([cx, cy, w * 0.62]);
  for (const [k, dx, dy, s] of [[0, 2, 5, 1.06], [1, 0, 1, 1], [2, -2, -4, 0.8], [3, -4, -8, 0.52]] as const) for (const [x, y, r] of blobs) oval(g, x + dx, y + dy, r * s, r * s * 0.82, LEAF[k]);
  // Leaves: small flecks, lighter towards the top left where the light comes from.
  for (let i = 0; i < 330; i++) {
    const a = rnd() * 6.283, d = Math.sqrt(rnd()), x = cx + Math.cos(a) * d * w * 0.98, y = cy + Math.sin(a) * d * h * 0.95;
    const lit = (cx - x) / w * 0.35 + (cy - y) / h * 0.75 + rnd() * 0.7;
    g.fillStyle = LEAF[Math.max(0, Math.min(5, Math.floor(1.4 + lit * 2.7)))];
    g.fillRect(Math.round(x), Math.round(y), rnd() < 0.4 ? 3 : 2, rnd() < 0.3 ? 2 : 1);
  }
}

const standIns: Record<SceneArt, () => Strip> = {
  tree: () => strip(4, 112, 136, 1, (g, i) => {
    const rnd = seeded(91 + i * 37), pine = i === 3;
    poly(g, '#3c2916', 47, 90, 44, 124, 36, 131, 50, 129, 56, 133, 63, 129, 76, 131, 67, 122, 65, 90); poly(g, '#6a4a28', 49, 90, 48, 124, 44, 129, 55, 126, 56, 90); bar(g, '#8a6538', 1.5, 51, 96, 50, 122);
    if (pine) for (let k = 0; k < 4; k++) { const y = 98 - k * 23, w = 42 - k * 8; for (const [c, o, s] of [[0, 4, 1], [1, 0, 0.96], [2, -4, 0.7]] as const) poly(g, LEAF[c], 56 - w * s, y + o, 56, y - 42 + o, 56 + w * s, y + o, 56 + w * s * 0.5, y + 7 + o, 56, y + 2 + o, 56 - w * s * 0.5, y + 7 + o); for (let q = 0; q < 46; q++) { const t = rnd(), x = 56 + (rnd() - 0.6) * w * 1.5 * t; g.fillStyle = LEAF[2 + Math.floor(rnd() * 3)]; g.fillRect(Math.round(x), Math.round(y - 38 + t * 40), 2, 2); } }
    else crown(g, rnd, 56, 58 + (i % 2) * 5, 45 - i * 2, 45 - (i % 2) * 6);
  }, '#0e1c0a'),
  canopy: () => standIns.tree(),
  bush: () => strip(3, 52, 40, 1, (g, i) => { const rnd = seeded(7 + i * 13); g.save(); g.scale(0.5, 0.5); crown(g, rnd, 52, 50, 38, 24); g.restore(); for (let k = 0; k < 7; k++) oval(g, 12 + rnd() * 28, 15 + rnd() * 16, 1.6, 1.6, ['#e8d24a', '#c884d8', '#f0f0e0'][i]); }, '#0e1c0a'),
  rock: () => strip(4, 48, 40, 1, (g, i) => { const w = 17 - (i % 2) * 4; poly(g, '#4a4a48', 24 - w, 34, 24 - w * 0.8, 20, 20, 10 + i, 32, 11, 24 + w, 24, 24 + w, 35); poly(g, '#74746c', 24 - w * 0.7, 22, 20, 11 + i, 31, 12, 27, 22, 14, 26); poly(g, '#9a9a8c', 17, 17, 21, 12 + i, 28, 13, 24, 17); oval(g, 17 + i * 3, 13 + i, 7, 3, '#567a26'); oval(g, 16 + i * 3, 12 + i, 4, 1.6, '#8aa83a'); }),
  stump: () => strip(4, 48, 40, 1, (g) => { poly(g, '#4a321c', 13, 18, 10, 34, 6, 37, 20, 35, 30, 37, 42, 35, 36, 30, 35, 18); poly(g, '#6a4a28', 15, 18, 13, 34, 21, 34, 22, 18); oval(g, 24, 18, 12, 6, '#b08a56'); oval(g, 24, 18, 8, 4, '#8a6538'); oval(g, 24, 18, 4, 2, '#b08a56'); }),
  tent: () => strip(3, 112, 96, 1, (g, i) => { const c = ['#8a6a42', '#7a4a38', '#6f6a48'][i]; poly(g, dark(c, 0.45), 10, 88, 56, 16, 102, 88); poly(g, c, 10, 88, 52, 16, 58, 16, 44, 88); poly(g, dark(c, 0.2), 68, 88, 58, 16, 102, 88); poly(g, light(c, 0.2), 14, 84, 48, 24, 40, 60); poly(g, '#1a100c', 42, 88, 56, 40, 71, 88); poly(g, dark(c, 0.3), 42, 88, 56, 40, 50, 88); bar(g, '#5a3c20', 4, 50, 22, 62, 6); bar(g, '#5a3c20', 4, 62, 22, 50, 6); bar(g, '#e0cda0', 1.5, 28, 62, 34, 66); bar(g, '#e0cda0', 1.5, 26, 68, 33, 71); }),
  fire: () => strip(4, 48, 56, 9, (g, i) => { for (let k = 0; k < 7; k++) { const a = (k / 7) * Math.PI + 0.1; oval(g, 24 + Math.cos(a) * 18, 44 + Math.sin(a) * 7, 5, 4, k % 2 ? '#7a7a70' : '#5a5a54'); } bar(g, '#5a3a20', 5, 12, 46, 34, 40); bar(g, '#7a5230', 5, 14, 40, 36, 46); const s = [0, 3, -2, 1][i]; poly(g, '#e8501e', 12, 44, 14 + s, 26, 20, 31, 24 + s, 8 + i * 2, 29, 27, 35 + s, 22, 36, 44); poly(g, '#ffae34', 16, 44, 19 + s, 31, 24 + s, 18 + i, 29, 32, 32, 44); poly(g, '#fff2a0', 20, 44, 24, 30 + (i % 2) * 3, 28, 44); }),
  banner: () => strip(2, 48, 112, 1, (g, i) => { bar(g, '#5a3c20', 4, 14, 108, 14, 8); bar(g, '#7a5530', 3, 8, 14, 42, 14); poly(g, '#8a1f1c', 14, 16, 41, 16, 40, 62, 33, 54, 27, 66, 21, 55, 15, 62); poly(g, '#b8322a', 16, 16, 26, 16, 24, 56, 17, 54); if (i) { poly(g, '#f0e0b8', 22, 28, 34, 28, 33, 38, 30, 42, 26, 42, 23, 38); g.fillStyle = '#3a1010'; g.fillRect(25, 32, 2, 3); g.fillRect(30, 32, 2, 3); } else { bar(g, '#f0c04a', 2, 22, 28, 34, 42); bar(g, '#f0c04a', 2, 34, 28, 22, 42); } }),
  crate: () => strip(4, 36, 36, 1, (g, i) => { if (i % 2) { poly(g, '#7a5530', 6, 12, 30, 12, 30, 32, 6, 32); poly(g, '#a87c48', 6, 12, 30, 12, 30, 17, 6, 17); bar(g, '#4a321c', 2, 8, 19, 28, 31); bar(g, '#4a321c', 2, 28, 19, 8, 31); } else { oval(g, 18, 22, 11, 11, '#7a5530'); poly(g, '#7a5530', 7, 12, 29, 12, 29, 30, 7, 30); oval(g, 18, 12, 11, 4, '#a87c48'); bar(g, '#8d97a0', 2, 7, 18, 29, 18); bar(g, '#8d97a0', 2, 7, 27, 29, 27); } }),
  totem: () => strip(1, 48, 96, 1, (g) => { poly(g, '#5a3c20', 16, 92, 17, 30, 31, 30, 32, 92); bar(g, '#8a6038', 3, 19, 34, 18, 88); oval(g, 24, 24, 12, 11, '#e0d4b4'); g.fillStyle = '#ff7a2a'; g.fillRect(17, 21, 5, 5); g.fillRect(26, 21, 5, 5); poly(g, '#e0d4b4', 12, 20, 2, 4, 17, 13); poly(g, '#e0d4b4', 36, 20, 46, 4, 31, 13); bar(g, '#b8322a', 4, 16, 46, 32, 46); bar(g, '#f0c04a', 3, 16, 60, 32, 60); }),
  gate: () => strip(1, 220, 84, 1, (g) => { for (let i = 0; i < 14; i++) { const x = 9 + i * 15.5, t = (i % 3) * 5; poly(g, i % 2 ? '#6a4726' : '#583a20', x - 8, 80, x - 7, 18 + t, x, 4 + t, x + 7, 18 + t, x + 8, 80); bar(g, '#94683a', 2, x - 4, 24 + t, x - 4, 76); } bar(g, '#3a2616', 7, 4, 38, 216, 38); bar(g, '#3a2616', 7, 4, 64, 216, 64); oval(g, 110, 48, 19, 17, '#8a1f1c'); oval(g, 110, 48, 14, 12, '#e0d4b4'); g.fillStyle = '#3a1010'; g.fillRect(103, 43, 5, 6); g.fillRect(113, 43, 5, 6); g.fillRect(106, 54, 9, 2); }),
  chest: () => strip(4, 48, 48, 1, (g, i) => { const gold = i >= 2, open = i % 2 === 1, wood = gold ? '#1d6a66' : '#7a4a26', trim = gold ? '#ffd86a' : '#c9a54a'; if (open) { poly(g, dark(wood), 8, 22, 10, 8, 38, 8, 40, 22); poly(g, '#1a100c', 10, 20, 12, 12, 36, 12, 38, 20); } else { poly(g, wood, 7, 26, 9, 15, 15, 11, 33, 11, 39, 15, 41, 26); poly(g, light(wood, 0.25), 10, 18, 15, 13, 33, 13, 37, 18); } poly(g, wood, 7, 24, 41, 24, 40, 43, 8, 43); poly(g, dark(wood, 0.3), 7, 34, 41, 34, 40, 43, 8, 43); bar(g, trim, 2.5, 7, 25, 41, 25); bar(g, trim, 2.5, 13, 13, 13, 42); bar(g, trim, 2.5, 35, 13, 35, 42); poly(g, '#fff0b0', 20, 23, 28, 23, 28, 31, 24, 34, 20, 31); if (open) { g.fillStyle = '#ffe58a'; for (let k = 0; k < 9; k++) g.fillRect(13 + k * 2.6, 17 - (k % 3) * 2, 2, 2); } }),
  // Charge orbs are bright teal sparks. The soul orb currency is purple, so the two are never confused.
  charge: () => strip(4, 20, 20, 9, (g, i) => { oval(g, 10, 10, 7, 7, '#0f8f96'); oval(g, 10, 10, 5, 5, '#3fe0d8'); oval(g, 9, 9, 2.6, 2.6, '#f0fffa'); const r = [9, 7, 5, 7][i]; g.fillStyle = '#d8fff8'; g.fillRect(9, 10 - r, 2, r * 2); g.fillRect(10 - r, 9, r * 2, 2); }, '#04343c'),
  gold: () => strip(4, 16, 16, 9, (g, i) => { const w = [6, 4, 1.8, 4][i]; oval(g, 8, 8, w, 6, '#c98a1e'); oval(g, 8, 8, w * 0.75, 4.5, '#ffd84a'); oval(g, 7, 6, w * 0.3, 1.8, '#fff6c0'); }, '#4a2c08'),
  heart: () => strip(2, 18, 18, 3, (g, i) => { const y = i; oval(g, 6, 7 + y, 4, 4, '#e8484a'); oval(g, 12, 7 + y, 4, 4, '#e8484a'); poly(g, '#e8484a', 2.5, 9 + y, 15.5, 9 + y, 9, 16 + y); oval(g, 6, 6 + y, 1.6, 1.6, '#ffd0c8'); }, '#4a0c14'),
  item: () => strip(2, 20, 20, 3, (g, i) => { poly(g, '#8a5ac0', 10, 2 + i, 17, 8 + i, 10, 18 + i, 3, 8 + i); poly(g, '#d8b0ff', 10, 3 + i, 6, 8 + i, 10, 12 + i); }, '#241038'),
};

export async function sceneArt(): Promise<Record<SceneArt, Strip>> {
  const out = {} as Record<SceneArt, Strip>;
  await Promise.all((Object.keys(standIns) as SceneArt[]).map(async (k) => {
    const id = `roam.prop.${k === 'canopy' ? 'tree' : k}`;
    out[k] = (await loadClip(id)) ?? standIns[k]();
  }));
  return out;
}

/** Seamless ground pictures, once delivered. */
export async function groundTiles() {
  const [grass, dirt, forest, water] = await Promise.all(['grass', 'dirt', 'forest', 'water'].map((k) => load(`roam.ground.${k}`)));
  return { grass, dirt, forest, water };
}

export async function slashArt(elements: string[]): Promise<Map<string, Strip>> {
  const out = new Map<string, Strip>();
  await Promise.all([...new Set(elements)].map(async (e) => { const c = await loadClip(assetIds.slashVfx(e)); if (c) out.set(e, c); }));
  return out;
}

export const elementColor = (e: keyof typeof ELEMENT_COLORS) => ELEMENT_COLORS[e];
