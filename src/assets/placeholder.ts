import { content } from '../data/content';
import { recruitEnemyId } from '../data/recruits';
import type { Element, EnemyShape } from '../data/types';

/**
 * Procedural pixel-art placeholders, drawn on tiny canvases and scaled up with nearest-neighbour.
 * They use each hero's palette from data so the game is readable before final art arrives.
 */
export type PlaceholderSpec =
  | { kind: 'hero'; heroId: string; tier: number; pose?: 'idle' | 'portrait' }
  | { kind: 'companion'; heroId: string; companionId: string }
  | { kind: 'enemy'; enemyId: string }
  | { kind: 'splash'; heroId: string; tier: number }
  | { kind: 'background'; id: string }
  | { kind: 'icon'; label: string; color: string; shape?: 'gem' | 'coin' | 'circle' | 'square' }
  | { kind: 'building'; color: string; level: number };

export const ELEMENT_COLORS: Record<Element, string> = {
  fire: '#e8572a', water: '#3b8fd9', earth: '#5fae4a', thunder: '#e8c93a', light: '#f3ecc4', dark: '#8a52c9',
};

const cache = new Map<string, string>();

/** Units shown in story art but not in public game data (owner-only). */
const STORY_PALETTES: Record<string, { hair: string; primary: string; secondary: string; accent: string; skin: string }> = {
  amtrix: { hair: '#f2cf63', primary: '#1d5552', secondary: '#2f6b3a', accent: '#c9a54a', skin: '#f1c9a5' },
};

function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return { c, ctx };
}

function shade(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16);
  const ch = (s: number) => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * (1 + amt))));
  return `#${((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, '0')}`;
}

/** Draws a 32x32 chibi caster/fighter. Higher tiers add trim, chains, aura and a crown. */
function drawHero(ctx: CanvasRenderingContext2D, heroId: string, tier: number, portrait: boolean) {
  // Recruits are drawn as the enemy they were, turned round to face the other side.
  const enemyId = recruitEnemyId(heroId);
  if (enemyId) { const own = canvas(32, 32); drawEnemy(own.ctx, enemyId); ctx.save(); ctx.translate(32, 0); ctx.scale(-1, 1); ctx.drawImage(own.c, 0, 0); ctx.restore(); return; }
  const hero = content.heroes.get(heroId);
  const p = hero?.palette ?? STORY_PALETTES[heroId] ?? { hair: '#ccc', primary: '#556', secondary: '#334', accent: '#bb9', skin: '#dcb' };
  const px = (x: number, y: number, w: number, h: number, col: string) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
  const oy = portrait ? 8 : 0;
  if (tier >= 5) { ctx.globalAlpha = 0.25 + tier * 0.04; px(4, 4 + oy, 24, 28, hero ? ELEMENT_COLORS[hero.element] : '#fff'); ctx.globalAlpha = 1; }
  // robe / body
  px(10, 15 + oy, 12, 14, p.primary);
  px(9, 25 + oy, 14, 5, p.primary);
  px(10, 15 + oy, 2, 15, shade(p.primary, -0.3));
  px(15, 15 + oy, 2, 14, p.secondary);
  if (tier >= 3) px(9, 28 + oy, 14, 2, p.accent);
  if (tier >= 4) px(10, 15 + oy, 12, 2, p.accent);
  // head
  px(12, 7 + oy, 8, 8, p.skin);
  px(11, 5 + oy, 10, 4, p.hair);
  px(11, 8 + oy, 2, 6, p.hair);
  px(19, 8 + oy, 2, 4, p.hair);
  px(14, 10 + oy, 1, 2, '#1b1b26');
  px(17, 10 + oy, 1, 2, '#1b1b26');
  // hood from tier 2
  if (tier >= 2) { px(10, 4 + oy, 12, 2, p.secondary); px(10, 5 + oy, 2, 8, p.secondary); px(20, 5 + oy, 2, 8, p.secondary); }
  if (tier >= 7) { px(12, 2 + oy, 8, 2, p.accent); px(15, 1 + oy, 2, 1, '#fff'); }
  // held item: book for summoners, otherwise a weapon
  if (hero ? hero.heroClass === 'summoner' : heroId in STORY_PALETTES) {
    px(21, 17 + oy, 6, 7, '#6b4a2b'); px(22, 18 + oy, 4, 5, '#e9dcb5'); px(23, 19 + oy, 2, 3, p.accent);
    for (let i = 0; i < Math.min(tier, 6); i++) px(4 + ((i * 7) % 24), 30 - ((i * 5) % 18) + (portrait ? 0 : 0), 2, 1, '#7dffb0');
  } else {
    px(23, 10 + oy, 2, 16, '#c7ccd6'); px(22, 22 + oy, 4, 2, p.accent);
  }
  if (!portrait) { px(11, 30, 4, 2, '#2a1e18'); px(17, 30, 4, 2, '#2a1e18'); }
  // tier pips
  for (let i = 0; i < tier; i++) px(1 + i * 4, portrait ? 1 : 31, 3, 1, p.accent);
}

function drawCompanion(ctx: CanvasRenderingContext2D, companionId: string) {
  const px = (x: number, y: number, w: number, h: number, col: string) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
  if (companionId === 'thornfang') {
    px(6, 14, 18, 8, '#3f7d3a'); px(20, 9, 8, 8, '#4f9a44'); px(26, 12, 4, 3, '#4f9a44');
    px(22, 7, 2, 3, '#2f5a24'); px(25, 7, 2, 3, '#2f5a24'); px(24, 11, 2, 1, '#7dffb0');
    px(7, 22, 3, 6, '#2f5a24'); px(19, 22, 3, 6, '#2f5a24'); px(2, 13, 5, 2, '#6a4a2b'); px(20, 17, 8, 1, '#c9a54a');
  } else {
    px(8, 14, 16, 10, '#6c7a5a'); px(20, 8, 7, 8, '#7d8c66'); px(8, 24, 3, 7, '#4b5640'); px(20, 24, 3, 7, '#4b5640');
    px(19, 2, 2, 7, '#8a6b3c'); px(26, 2, 2, 7, '#8a6b3c'); px(17, 2, 4, 2, '#5fae4a'); px(25, 1, 4, 2, '#5fae4a'); px(24, 11, 2, 1, '#7dffb0');
  }
}

type Px = (x: number, y: number, w: number, h: number, col: string) => void;

/** Rough shapes, so a harpy, a golem and an orc read differently before their sprites arrive. They face left. */
function drawShape(px: Px, shape: EnemyShape, p: { primary: string; secondary: string; accent: string }) {
  const { primary: a, secondary: b, accent: c } = p;
  const lo = shade(a, -0.25);
  switch (shape) {
    case 'humanoid':
      px(11, 4, 9, 8, a); px(11, 4, 9, 2, b); px(12, 8, 2, 2, c); px(16, 8, 2, 2, c);
      px(9, 12, 14, 11, b); px(9, 12, 14, 2, c); px(7, 13, 3, 9, a); px(22, 13, 3, 9, lo);
      px(10, 23, 4, 8, lo); px(18, 23, 4, 8, lo); px(4, 5, 2, 22, '#7a5a3a'); px(2, 4, 5, 6, c);
      break;
    case 'beast':
      px(8, 14, 20, 10, a); px(8, 21, 20, 3, lo); px(2, 10, 10, 9, a); px(3, 7, 3, 4, b); px(9, 7, 3, 4, b);
      px(4, 13, 2, 2, c); px(1, 16, 5, 2, b); px(9, 24, 4, 7, b); px(22, 24, 4, 7, b); px(27, 11, 3, 6, b); px(14, 14, 10, 2, c);
      break;
    case 'flyer':
      px(12, 11, 9, 12, a); px(10, 6, 8, 7, a); px(6, 9, 5, 2, c); px(12, 8, 2, 2, c);
      px(0, 5, 10, 4, b); px(2, 9, 9, 4, b); px(21, 5, 11, 4, b); px(20, 9, 9, 4, b); px(1, 4, 8, 1, c); px(22, 4, 9, 1, c);
      px(13, 23, 2, 5, c); px(18, 23, 2, 5, c); px(20, 20, 8, 3, lo);
      break;
    case 'spirit':
      px(10, 5, 12, 11, a); px(8, 9, 16, 11, a); px(10, 20, 11, 4, lo); px(13, 24, 8, 3, lo); px(17, 27, 5, 3, b);
      px(12, 10, 3, 3, c); px(18, 10, 3, 3, c); px(5, 13, 3, 6, b); px(24, 13, 3, 6, b); px(9, 5, 14, 1, c);
      break;
    case 'construct':
      px(7, 8, 18, 14, a); px(7, 8, 18, 3, lo); px(11, 2, 10, 7, a); px(12, 5, 8, 2, c); px(1, 11, 6, 10, b); px(25, 11, 6, 10, b);
      px(8, 22, 6, 9, b); px(18, 22, 6, 9, b); px(13, 13, 6, 6, c); px(15, 15, 2, 2, '#fff');
      break;
    case 'serpent':
      px(3, 5, 10, 8, a); px(4, 7, 2, 2, c); px(1, 10, 6, 2, b); px(10, 10, 6, 12, a); px(12, 18, 16, 6, a);
      px(23, 10, 6, 12, a); px(20, 7, 8, 5, a); px(6, 25, 22, 5, lo); px(12, 20, 14, 1, c); px(11, 11, 1, 9, c); px(6, 3, 5, 2, b);
      break;
  }
}

/** Where each silhouette's eyes glow. */
const EYES: Record<EnemyShape, [x: number, y: number, w: number][]> = {
  humanoid: [[12, 8, 2], [16, 8, 2]], beast: [[4, 13, 2]], flyer: [[12, 8, 2]], spirit: [[12, 11, 3], [18, 11, 3]], construct: [[12, 5, 3], [17, 5, 3]], serpent: [[4, 7, 2]],
};

/** An enemy without art yet: a dark shape with a thin lit edge and glowing eyes, so it never looks like finished art. */
function drawEnemy(ctx: CanvasRenderingContext2D, enemyId: string) {
  const e = content.enemies.get(enemyId);
  const shape = e?.shape ?? (e?.boss ? 'beast' : 'spirit');
  const glow = e ? ELEMENT_COLORS[e.element] : '#58e0c8';
  drawShape((x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); }, shape, e?.palette ?? { primary: '#777777', secondary: '#333333', accent: '#aa3333' });
  // Repaint: near-black teal inside, the element's colour along the outline.
  const img = ctx.getImageData(0, 0, 32, 32), d = img.data;
  const solid = Array.from({ length: 1024 }, (_, i) => d[i * 4 + 3] > 0);
  const at = (x: number, y: number) => x >= 0 && y >= 0 && x < 32 && y < 32 && solid[y * 32 + x];
  const edge = parseInt(shade(glow, -0.3).slice(1), 16);
  for (let i = 0; i < 1024; i++) {
    if (!solid[i]) continue;
    const x = i % 32, y = i >> 5, lum = (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 765;
    const rim = !at(x, y - 1) || !at(x - 1, y);
    d[i * 4] = rim ? edge >> 16 : 22 + lum * 24;
    d[i * 4 + 1] = rim ? (edge >> 8) & 255 : 54 + lum * 36;
    d[i * 4 + 2] = rim ? edge & 255 : 64 + lum * 40;
  }
  ctx.putImageData(img, 0, 0);
  ctx.fillStyle = shade(glow, 0.35);
  for (const [x, y, w] of EYES[shape]) ctx.fillRect(x, y, w, 1);
}

/** Battle backdrop colours for a campaign chapter (bg.battle.c12), mixed from its map colour. */
function chapterTheme(id: string): [string, string, string, string] | undefined {
  const c = content.chapters.get(Number(/^bg\.battle\.c(\d+)$/.exec(id)?.[1]))?.color;
  return c ? [shade(c, -0.7), shade(c, -0.15), shade(c, -0.55), shade(c, 0.6)] : undefined;
}

function drawBackground(ctx: CanvasRenderingContext2D, id: string, w: number, h: number) {
  const themes: Record<string, [string, string, string, string]> = {
    'bg.main_menu': ['#0d1b2e', '#1d3b47', '#173323', '#c9a54a'],
    'bg.title': ['#f0b45a', '#8cc46a', '#4f8f3a', '#fff2c0'],
    'bg.hub': ['#141a33', '#3b3050', '#2a2418', '#ffb35a'],
    'bg.village': ['#7fb8e0', '#9cc97a', '#5f8f45', '#fff2c0'],
    'bg.expeditions': ['#2a3b2a', '#4f6b3a', '#3a3020', '#e8c24a'],
    'bg.forge': ['#1a1010', '#4a2a1a', '#2a1a12', '#ff8a3a'],
    'bg.loading': ['#0b1420', '#123a3a', '#0d1b16', '#c9a54a'],
    'bg.summon_altar': ['#0a0f24', '#24305e', '#2b2b3a', '#58e0c8'],
    'bg.battle.forest': ['#1b3a2c', '#3f6b45', '#2e4a26', '#a8d86a'],
    'bg.battle.ruins': ['#1b2f45', '#3d6688', '#4b5a4f', '#8fd3ff'],
    'bg.battle.boss': ['#1a0f0f', '#4a1e14', '#2a1a16', '#ff6a1f'],
  };
  const [sky, mid, ground, accent] = themes[id] ?? chapterTheme(id) ?? themes['bg.battle.forest'];
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, sky); g.addColorStop(0.6, mid); g.addColorStop(1, ground);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  // distant silhouettes
  ctx.fillStyle = shade(mid, -0.35);
  for (let x = 0; x < w; x += 8) { const hh = 20 + ((x * 37) % 23); ctx.fillRect(x, h * 0.58 - hh, 7, hh); }
  ctx.fillStyle = ground; ctx.fillRect(0, h * 0.62, w, h * 0.38);
  ctx.fillStyle = shade(ground, 0.2);
  for (let i = 0; i < 60; i++) ctx.fillRect((i * 53) % w, h * 0.64 + ((i * 29) % (h * 0.34)), 2, 1);
  ctx.fillStyle = accent; ctx.globalAlpha = 0.6;
  for (let i = 0; i < 25; i++) ctx.fillRect((i * 71) % w, (i * 43) % (h * 0.55), 1, 1);
  ctx.globalAlpha = 1;
}

/** Blocky stand-in for a painted quest map (portrait): mountains, forest, river and scorched orc land. */
function drawMap(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#3a2a2a'); g.addColorStop(0.3, '#5a4a32'); g.addColorStop(0.45, '#3f6b2e'); g.addColorStop(1, '#4f8a3a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  // mountains along the top
  for (let i = 0; i < 7; i++) {
    const x = i * 15 - 6, base = 30 + (i % 3) * 6, peak = 4 + ((i * 7) % 10);
    ctx.fillStyle = i % 2 ? '#5a4e66' : '#4a3f58';
    ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x + 11, peak); ctx.lineTo(x + 24, base); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d8d0e8'; ctx.fillRect(x + 10, peak, 3, 2);
  }
  // scorched orc land near the top
  ctx.fillStyle = '#7a3a22'; ctx.globalAlpha = 0.55;
  for (let i = 0; i < 26; i++) ctx.fillRect(40 + ((i * 13) % 44), 30 + ((i * 7) % 18), 4, 3);
  ctx.globalAlpha = 1;
  // river
  ctx.fillStyle = '#3d7fb0';
  for (let y = 40; y < h; y++) { const x = 8 + Math.round(10 * Math.sin(y / 14)) + y * 0.12; ctx.fillRect(x, y, 4, 1); }
  ctx.fillStyle = '#8fd3ff';
  for (let y = 44; y < h; y += 9) { const x = 9 + Math.round(10 * Math.sin(y / 14)) + y * 0.12; ctx.fillRect(x, y, 2, 1); }
  // forest clumps
  for (let i = 0; i < 90; i++) {
    const x = (i * 37) % w, y = 50 + ((i * 53) % (h - 52));
    ctx.fillStyle = i % 3 ? '#24502a' : '#2f6b34'; ctx.fillRect(x, y, 3, 3);
    ctx.fillStyle = '#173a1c'; ctx.fillRect(x + 1, y + 3, 1, 1);
  }
}

function drawIcon(ctx: CanvasRenderingContext2D, label: string, color: string, shape: string) {
  ctx.fillStyle = '#0b0f17';
  if (shape === 'gem') { ctx.beginPath(); ctx.moveTo(8, 1); ctx.lineTo(15, 6); ctx.lineTo(8, 15); ctx.lineTo(1, 6); ctx.closePath(); ctx.fill(); ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(8, 2); ctx.lineTo(14, 6); ctx.lineTo(8, 13); ctx.lineTo(2, 6); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ffffffaa'; ctx.fillRect(6, 4, 2, 2); return; }
  // Gold edge, dark teal centre, the item's colour for its letter: the same materials as the menus.
  const blob = (inset: number, col: string) => {
    ctx.fillStyle = col;
    if (shape === 'square') ctx.fillRect(inset, inset, 16 - inset * 2, 16 - inset * 2);
    else { ctx.beginPath(); ctx.arc(8, 8, 8 - inset, 0, Math.PI * 2); ctx.fill(); }
  };
  blob(0.5, '#1c1204'); blob(1, '#c9a54a'); blob(2, label ? '#0b2a34' : color);
  ctx.fillStyle = shade(color, 0.25);
  ctx.font = 'bold 9px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label.slice(0, 2), 8, 8.6);
}

function drawSplash(ctx: CanvasRenderingContext2D, heroId: string, tier: number) {
  const hero = content.heroes.get(heroId) ?? content.recruits.get(heroId);
  const col = hero ? ELEMENT_COLORS[hero.element] : heroId in STORY_PALETTES ? '#2a8a80' : '#888';
  // A soft light behind the figure that fades out before the edges, so the scene shows through.
  const g = ctx.createRadialGradient(32, 52, 2, 32, 52, 32);
  g.addColorStop(0, `${col}66`); g.addColorStop(1, `${col}00`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 96);
  ctx.save(); ctx.translate(0, 24); ctx.scale(2, 2); drawHero(ctx, heroId, tier, false); ctx.restore();
}

/** Blocky building: an empty plot at level 0, taller with a roof, banner and windows as it levels. */
function drawBuilding(ctx: CanvasRenderingContext2D, color: string, level: number) {
  const px = (x: number, y: number, w: number, h: number, col: string) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
  px(2, 27, 28, 4, '#3a2e1c'); px(3, 26, 26, 2, '#5a4a2c');
  if (level <= 0) { for (let i = 0; i < 4; i++) px(5 + i * 6, 23, 2, 4, '#8a6a3a'); px(5, 23, 20, 1, '#8a6a3a'); return; }
  const hgt = 8 + Math.min(level, 5) * 3;
  const top = 26 - hgt;
  px(6, top, 20, hgt, shade(color, -0.15)); px(6, top, 3, hgt, shade(color, -0.4)); px(23, top, 3, hgt, shade(color, 0.1));
  px(4, top - 4, 24, 4, shade(color, -0.5)); px(8, top - 7, 16, 3, shade(color, -0.55));
  px(14, 26 - 7, 4, 7, '#2a1a10');
  for (let i = 0; i < Math.min(level, 4); i++) px(9 + (i % 2) * 11, top + 3 + Math.floor(i / 2) * 5, 3, 3, '#ffe08a');
  if (level >= 3) { px(15, top - 13, 1, 6, '#ccc'); px(16, top - 13, 5, 3, '#c9a54a'); }
  if (level >= 5) { px(5, top - 5, 2, 2, '#c9a54a'); px(25, top - 5, 2, 2, '#c9a54a'); }
}

/** Returns a data URL for the placeholder, cached. */
export function placeholderUrl(spec: PlaceholderSpec): string {
  const key = JSON.stringify(spec);
  const hit = cache.get(key);
  if (hit) return hit;
  let c: HTMLCanvasElement;
  switch (spec.kind) {
    case 'hero': { const r = canvas(32, 32); drawHero(r.ctx, spec.heroId, spec.tier, spec.pose === 'portrait'); c = r.c; break; }
    case 'companion': { const r = canvas(32, 32); drawCompanion(r.ctx, spec.companionId); c = r.c; break; }
    case 'enemy': { const r = canvas(32, 32); drawEnemy(r.ctx, spec.enemyId); c = r.c; break; }
    case 'splash': { const r = canvas(64, 96); drawSplash(r.ctx, spec.heroId, spec.tier); c = r.c; break; }
    case 'background': {
      if (spec.id.startsWith('map.')) { const r = canvas(90, 160); drawMap(r.ctx, 90, 160); c = r.c; break; }
      const r = canvas(320, 180); drawBackground(r.ctx, spec.id, 320, 180); c = r.c; break;
    }
    case 'building': { const r = canvas(32, 32); drawBuilding(r.ctx, spec.color, spec.level); c = r.c; break; }
    case 'icon': { const r = canvas(96, 96); r.ctx.scale(6, 6); drawIcon(r.ctx, spec.label, spec.color, spec.shape ?? 'circle'); c = r.c; break; }
  }
  const url = c.toDataURL();
  cache.set(key, url);
  return url;
}
