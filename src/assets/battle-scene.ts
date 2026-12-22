/**
 * Stand-in battle scenery, painted on a canvas until ChatGPT's bg.battle.* art is delivered. Every scene
 * shares one layout: scenery along the top quarter, then open ground towards the viewer for both teams.
 */
export type Backline = 'trees' | 'peaks' | 'towers' | 'columns' | 'sea' | 'isles' | 'dunes' | 'void';

export interface Scene {
  back: Backline;
  /** Sky (or canopy) from top to horizon. */
  sky: [string, string];
  /** Ground from the horizon to the front. */
  ground: [string, string];
  /** Distant scenery colour. */
  far: string;
  light: string;
  /** Grass blades: two tones, or none for bare ground. */
  grass?: [string, string];
  flowers?: string[];
  camp?: boolean;
}

const forest: Scene = { back: 'trees', sky: ['#0f3a24', '#8fd07a'], ground: ['#6fbf4a', '#24692c'], far: '#2b6b3c', light: '#f4ffc0', grass: ['#2f8a34', '#a6e060'], flowers: ['#ffe66a', '#ffffff', '#7fb4ff'], camp: true };
const scene = (back: Backline, sky: Scene['sky'], ground: Scene['ground'], far: string, light: string, extra: Partial<Scene> = {}): Scene => ({ back, sky, ground, far, light, ...extra });

const SCENES: Record<string, Scene> = {
  forest,
  ruins: scene('columns', ['#1d4a5a', '#a8d8c0'], ['#7fae5c', '#2c5a3c'], '#4a7a74', '#e8fff0', { grass: ['#3f7a44', '#a8d070'] }),
  boss: scene('peaks', ['#2a0f12', '#e8703a'], ['#7a4a34', '#2a1614'], '#4a2220', '#ffb35a', { camp: true }),
  c1: forest,
  c2: scene('trees', ['#1a2a24', '#8a9a62'], ['#6a7a42', '#26342a'], '#33483a', '#d8e8a0', { grass: ['#3a4a2a', '#8a9a52'], camp: true }),
  c3: scene('trees', ['#3a2a1a', '#e0b070'], ['#a08048', '#4a3420'], '#5a4a2c', '#ffe0a0', { grass: ['#6a6a30', '#c0a858'], camp: true }),
  c4: scene('peaks', ['#3a1a1a', '#f09050'], ['#8a5a3c', '#3a1e1a'], '#5a2e28', '#ffc070', { grass: ['#5a3a24', '#a8743c'], camp: true }),
  c5: scene('towers', ['#1e1018', '#c05030'], ['#6a4a40', '#2a1a1c'], '#3a2024', '#ff9a50', { camp: true }),
  c6: scene('sea', ['#5ab0d8', '#d8f4f0'], ['#e8d8a0', '#a08a58'], '#2a8aa0', '#ffffff', { grass: ['#8a9a58', '#d0d088'] }),
  c7: scene('columns', ['#1a4a5a', '#90d8d0'], ['#7aa89a', '#2a5458'], '#3a7a80', '#d8fff8'),
  c8: scene('columns', ['#4a7ab0', '#e8f0ff'], ['#c0d0e0', '#5a7a9a'], '#88a8d0', '#ffffff'),
  c9: scene('sea', ['#101a3a', '#4a78b0'], ['#4a6a88', '#1a2a44'], '#203a68', '#a8d8ff'),
  c10: scene('towers', ['#0a2a40', '#4aa8b8'], ['#3a7a88', '#123848'], '#1a5468', '#a0fff0'),
  c11: scene('isles', ['#4a80d0', '#e0f0ff'], ['#90c878', '#3a7058'], '#6a90c8', '#ffffff', { grass: ['#4a9058', '#b8e890'] }),
  c12: scene('isles', ['#4a3a88', '#e0c8f0'], ['#9a90b8', '#443a68'], '#7a68a8', '#ffe8ff', { grass: ['#5a5088', '#b0a0d8'] }),
  c13: scene('towers', ['#1a2450', '#8a98d8'], ['#7a84a8', '#2a3054'], '#3a4680', '#f0f0ff'),
  c14: scene('isles', ['#5a5a80', '#e8e0f0'], ['#a8a8c0', '#4a4a68'], '#8080a8', '#ffffff'),
  c15: scene('towers', ['#12103a', '#6a68d0'], ['#5a588a', '#1c1a40'], '#2e2c68', '#fff0a0'),
  c16: scene('dunes', ['#4a90c8', '#ffe8b0'], ['#f0c878', '#a87038'], '#d0a058', '#ffffff'),
  c17: scene('towers', ['#3a1a14', '#f0a050'], ['#a0704a', '#4a2a1e'], '#6a3424', '#ffc860'),
  c18: scene('peaks', ['#1a1218', '#a84a3a'], ['#4a3a40', '#1a1418'], '#2a1c22', '#ff8a50'),
  c19: scene('peaks', ['#4a1a18', '#ffb060'], ['#a86048', '#4a2020'], '#7a3024', '#ffe0a0'),
  c20: scene('towers', ['#200a0c', '#e05028'], ['#6a3428', '#240e10'], '#3c1414', '#ffa040'),
  c21: scene('dunes', ['#78b0d8', '#fff4d0'], ['#e0d088', '#90884a'], '#b8b070', '#ffffff', { grass: ['#90984a', '#e8e090'] }),
  c22: scene('towers', ['#70a8d8', '#fff8e0'], ['#e8dcb0', '#a08a58'], '#d0c090', '#ffffff'),
  c23: scene('columns', ['#1c1814', '#a08a60'], ['#7a6a4c', '#2c241a'], '#4a3e2c', '#ffe0a0'),
  c24: scene('isles', ['#80a8e0', '#fffce8'], ['#f0e8c8', '#a89868'], '#d0c8b0', '#ffffff'),
  c25: scene('columns', ['#d8b868', '#fffdf0'], ['#f8ecc0', '#b09858'], '#e8d498', '#ffffff'),
  c26: scene('void', ['#26262e', '#a0a0b0'], ['#80808c', '#2a2a34'], '#5a5a68', '#ffffff'),
  c27: scene('trees', ['#0a0c1e', '#4a4a80'], ['#3a4468', '#14182c'], '#1e2444', '#c0c8ff', { grass: ['#242c4c', '#56649a'] }),
  c28: scene('columns', ['#1a1218', '#80607a'], ['#5a4654', '#1e161e'], '#3a2a38', '#ffd8e8'),
  c29: scene('towers', ['#120a1c', '#6a4a90'], ['#463858', '#181020'], '#2a1c3c', '#d8b0ff'),
  c30: scene('void', ['#06040c', '#4a3470'], ['#302648', '#0c0814'], '#1c1430', '#e0c8ff'),
};

export function sceneFor(id: string): Scene | undefined {
  return SCENES[id.replace(/^bg\.battle\./, '')];
}

type Ctx = CanvasRenderingContext2D;

function rng(seed: string) {
  let s = 2166136261;
  for (const c of seed) s = Math.imul(s ^ c.charCodeAt(0), 16777619) >>> 0;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}

const HORIZON = 0.27;

/** Paints the scene into a w x h area. Runs once per battle. */
export function paintScene(g: Ctx, id: string, w: number, h: number) {
  const s = sceneFor(id) ?? forest;
  const r = rng(id);
  const u = w / 420; // one stage unit
  const hy = h * HORIZON;
  const vertical = (y0: number, y1: number, stops: string[]) => {
    const grad = g.createLinearGradient(0, y0, 0, y1);
    stops.forEach((c, i) => grad.addColorStop(i / (stops.length - 1), c));
    return grad;
  };

  g.fillStyle = vertical(0, hy, s.sky);
  g.fillRect(0, 0, w, hy + 2);
  const sun = g.createRadialGradient(w * 0.52, hy * 0.75, 0, w * 0.52, hy * 0.75, w * 0.5);
  sun.addColorStop(0, `${s.light}d0`); sun.addColorStop(1, `${s.light}00`);
  g.fillStyle = sun;
  g.fillRect(0, 0, w, hy + 2);

  BACKLINES[s.back](g, s, r, w, hy, u);
  g.fillStyle = vertical(hy, h, [s.ground[0], s.ground[0], s.ground[1], s.ground[1]]);
  g.fillRect(0, hy, w, h - hy);
  if (s.back === 'trees') for (let i = 0; i < 40; i++) foliage(g, r, r() * w, hy + 2 * u, 11 * u, [s.far, s.ground[1], s.ground[0]], 7);
  if (s.camp) camp(g, r, w, hy, u);

  // Broad patches of light and shade, flatter the further away they are.
  for (let i = 0; i < 70; i++) {
    const d = r() ** 1.4, y = hy + (h - hy) * d, rx = (24 + 80 * d) * u * (0.6 + r());
    g.globalAlpha = 0.10;
    g.fillStyle = i % 2 ? s.ground[1] : s.light;
    g.beginPath(); g.ellipse(r() * w, y, rx, rx * (0.12 + 0.12 * d), 0, 0, 7); g.fill();
  }
  // Worn earth where the two sides meet.
  g.fillStyle = s.grass ? '#6a4a28' : s.ground[1];
  for (let i = 0; i < 9; i++) {
    const d = 0.12 + i * 0.09;
    g.globalAlpha = 0.16;
    g.beginPath(); g.ellipse(w * (0.5 + (r() - 0.5) * 0.18), hy + (h - hy) * d, (26 + 60 * d) * u, (5 + 15 * d) * u, 0, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
  if (s.grass) grass(g, s, r, w, h, hy, u);
  else pebbles(g, s, r, w, h, hy, u);

  // Soft light falling into the clearing.
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) {
    const x = w * (0.18 + i * 0.17), lean = w * 0.12, wide = (14 + r() * 26) * u;
    const grad = g.createLinearGradient(0, 0, 0, h * 0.62);
    grad.addColorStop(0, `${s.light}30`); grad.addColorStop(1, `${s.light}00`);
    g.fillStyle = grad;
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x + wide, 0); g.lineTo(x + wide * 2 - lean, h * 0.62); g.lineTo(x - lean, h * 0.62); g.fill();
  }
  g.restore();
  // Darker edges keep the eye on the fight.
  const vig = g.createRadialGradient(w / 2, h * 0.48, w * 0.32, w / 2, h * 0.48, w * 0.95);
  vig.addColorStop(0, '#00000000'); vig.addColorStop(1, '#00000099');
  g.fillStyle = vig;
  g.fillRect(0, 0, w, h);
}

function tree(g: Ctx, x: number, base: number, wide: number, top: number, trunk: string, lit: string) {
  const grad = g.createLinearGradient(x - wide, 0, x + wide, 0);
  grad.addColorStop(0, trunk); grad.addColorStop(0.62, lit); grad.addColorStop(1, trunk);
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(x - wide * 0.5, top);
  g.quadraticCurveTo(x - wide * 0.45, base - wide, x - wide * 1.5, base + wide * 0.3);
  g.lineTo(x - wide * 0.3, base - wide * 0.1);
  g.lineTo(x + wide * 0.2, base + wide * 0.4);
  g.lineTo(x + wide * 0.5, base - wide * 0.1);
  g.lineTo(x + wide * 1.5, base + wide * 0.2);
  g.quadraticCurveTo(x + wide * 0.45, base - wide, x + wide * 0.5, top);
  g.fill();
}

function foliage(g: Ctx, r: () => number, x: number, y: number, size: number, tones: string[], n = 26) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = tones[Math.min(tones.length - 1, Math.floor((i / n) * tones.length))];
    const k = 1 - i / n / 2;
    g.beginPath(); g.ellipse(x + (r() - 0.5) * size * 2 * k, y + (r() - 0.62) * size * k, size * 0.3 * (0.5 + r()), size * 0.2 * (0.5 + r()), r() * 3, 0, 7); g.fill();
  }
}

const BACKLINES: Record<Backline, (g: Ctx, s: Scene, r: () => number, w: number, hy: number, u: number) => void> = {
  trees(g, s, r, w, hy, u) {
    const dark = s.sky[0];
    // Hazy woods behind: leaf clouds, then thin trunks, then undergrowth.
    for (let i = 0; i < 44; i++) { g.globalAlpha = 0.5; foliage(g, r, r() * w, hy * (0.1 + r() * 0.62), 30 * u, [s.far, s.far, s.ground[0]], 9); }
    for (let i = 0; i < 17; i++) { g.globalAlpha = 0.5; tree(g, (i / 16) * w + (r() - 0.5) * 20 * u, hy, (3 + r() * 4) * u, 0, dark, s.far); }
    g.globalAlpha = 1;
    for (let i = 0; i < 30; i++) foliage(g, r, (i / 29) * w, hy - (4 + r() * 10) * u, 24 * u, [dark, s.far, s.ground[1], s.ground[0]], 16);
    for (const x of [0.02, 0.15, 0.3, 0.71, 0.86, 0.99]) tree(g, x * w, hy + (4 + r() * 10) * u, (9 + r() * 7) * u, 0, '#2a1c14', '#7a5a3a');
    for (const x of [0.02, 0.15, 0.3, 0.71, 0.86, 0.99]) for (let k = 0; k < 3; k++) foliage(g, r, x * w + (r() - 0.5) * 50 * u, hy * (0.08 + r() * 0.34), 34 * u, [dark, s.far, s.ground[1], s.ground[0], s.grass?.[1] ?? s.ground[0]], 34);
    for (let i = 0; i < 14; i++) foliage(g, r, (i / 13) * w, 2 * u + Math.abs(i - 6.5) * 4 * u, 38 * u, [dark, s.far, s.ground[1], s.ground[0]], 30);
  },
  peaks(g, s, r, w, hy, u) {
    for (let layer = 0; layer < 3; layer++) {
      g.globalAlpha = 0.45 + layer * 0.27;
      for (let i = 0; i < 6; i++) {
        const x = (i / 5) * w + (r() - 0.5) * 60 * u, tall = hy * (0.85 - layer * 0.2) * (0.6 + r() * 0.4), wide = (60 + r() * 50) * u;
        g.fillStyle = s.far; g.beginPath(); g.moveTo(x - wide, hy + 2); g.lineTo(x, hy - tall); g.lineTo(x + wide, hy + 2); g.fill();
        g.fillStyle = `${s.light}40`; g.beginPath(); g.moveTo(x, hy - tall); g.lineTo(x + wide * 0.32, hy - tall * 0.5); g.lineTo(x + wide * 0.1, hy - tall * 0.45); g.lineTo(x + wide * 0.5, hy); g.lineTo(x + wide, hy); g.fill();
      }
    }
    g.globalAlpha = 1;
  },
  towers(g, s, r, w, hy, u) {
    for (let layer = 0; layer < 2; layer++) {
      g.globalAlpha = layer ? 1 : 0.5;
      for (let i = 0; i < 9; i++) {
        const wide = (16 + r() * 22) * u, tall = hy * (0.35 + r() * 0.5) * (layer ? 0.75 : 1), x = (i / 8) * w - wide / 2;
        g.fillStyle = s.far; g.fillRect(x, hy - tall, wide, tall + 2);
        for (let m = 0; m < 3; m++) g.fillRect(x + (m * wide) / 2.6 - 2 * u, hy - tall - 6 * u, wide / 4, 7 * u);
        g.fillStyle = `${s.light}38`; g.fillRect(x + wide * 0.7, hy - tall, wide * 0.3, tall);
        if (layer) { g.fillStyle = `${s.light}d0`; for (let k = 0; k < 3; k++) g.fillRect(x + wide * (0.2 + r() * 0.4), hy - tall * (0.25 + r() * 0.6), 3 * u, 6 * u); }
      }
      g.fillStyle = s.far; g.fillRect(0, hy - 16 * u, w, 18 * u);
    }
    g.globalAlpha = 1;
  },
  columns(g, s, r, w, hy, u) {
    for (let layer = 0; layer < 2; layer++) {
      g.globalAlpha = layer ? 1 : 0.5;
      for (let i = 0; i < 8; i++) {
        const wide = (layer ? 16 : 11) * u, x = ((i + layer * 0.5) / 7.5) * w, tall = hy * (r() < 0.35 ? 0.35 + r() * 0.2 : 0.82);
        const grad = g.createLinearGradient(x, 0, x + wide, 0);
        grad.addColorStop(0, s.far); grad.addColorStop(0.6, s.sky[1]); grad.addColorStop(1, s.far);
        g.fillStyle = grad;
        g.fillRect(x, hy - tall, wide, tall + 3 * u);
        g.fillRect(x - 4 * u, hy - 5 * u, wide + 8 * u, 9 * u);
        if (tall > hy * 0.7) g.fillRect(x - 4 * u, hy - tall - 5 * u, wide + 8 * u, 8 * u);
      }
    }
    g.globalAlpha = 1;
  },
  sea(g, s, r, w, hy, u) {
    g.fillStyle = s.far; g.fillRect(0, hy * 0.62, w, hy * 0.4);
    for (let i = 0; i < 46; i++) { const y = hy * (0.64 + r() * 0.36); g.fillStyle = `${s.light}${i % 3 ? '40' : '90'}`; g.fillRect(r() * w, y, (12 + r() * 46) * u, 1.6 * u); }
    for (const x of [0.05, 0.9]) { g.fillStyle = s.sky[0]; g.beginPath(); g.moveTo((x - 0.16) * w, hy * 0.7); g.lineTo((x - 0.05) * w, hy * 0.28); g.lineTo((x + 0.05) * w, hy * 0.36); g.lineTo((x + 0.15) * w, hy * 0.7); g.fill(); }
  },
  isles(g, s, r, w, hy, u) {
    for (let i = 0; i < 9; i++) { g.fillStyle = `${s.light}50`; g.beginPath(); g.ellipse(r() * w, hy * (0.3 + r() * 0.7), (30 + r() * 60) * u, (6 + r() * 9) * u, 0, 0, 7); g.fill(); }
    for (let i = 0; i < 6; i++) {
      const x = ((i + 0.3) / 6) * w, y = hy * (0.25 + r() * 0.45), a = (18 + r() * 24) * u;
      g.fillStyle = s.far; g.beginPath(); g.moveTo(x - a, y); g.lineTo(x + a, y); g.lineTo(x + a * 0.3, y + a * 0.7); g.lineTo(x, y + a * 1.2); g.lineTo(x - a * 0.4, y + a * 0.6); g.fill();
      g.fillStyle = s.ground[0]; g.beginPath(); g.ellipse(x, y, a, a * 0.2, 0, 0, 7); g.fill();
    }
  },
  dunes(g, s, r, w, hy, u) {
    for (let layer = 0; layer < 4; layer++) {
      const y = hy * (0.6 + layer * 0.12);
      g.fillStyle = layer % 2 ? s.ground[0] : s.far;
      g.beginPath(); g.moveTo(0, hy + 2); g.lineTo(0, y);
      for (let x = 0; x <= w; x += w / 4) g.quadraticCurveTo(x + w / 8, y - (12 + r() * 22) * u, x + w / 4, y + (r() - 0.5) * 12 * u);
      g.lineTo(w, hy + 2); g.fill();
    }
  },
  void(g, s, r, w, hy, u) {
    for (let i = 0; i < 26; i++) {
      const a = (8 + r() * 26) * u;
      g.save(); g.translate(r() * w, r() * hy); g.rotate((r() - 0.5) * 1.2);
      g.globalAlpha = 0.25 + r() * 0.5; g.fillStyle = i % 3 ? s.far : s.light; g.fillRect(-a / 2, -a * 0.7, a, a * 1.4); g.restore();
    }
    g.globalAlpha = 1;
  },
};

/** A little orc camp at the tree line: hide tents, a fire, a stake fence and a ragged banner. */
function camp(g: Ctx, r: () => number, w: number, hy: number, u: number) {
  const tent = (x: number, y: number, k: number) => {
    g.fillStyle = '#4a3020'; g.beginPath(); g.moveTo(x - 30 * k, y); g.lineTo(x, y - 38 * k); g.lineTo(x + 30 * k, y); g.fill();
    g.fillStyle = '#a87848'; g.beginPath(); g.moveTo(x - 30 * k, y); g.lineTo(x - 2 * k, y - 38 * k); g.lineTo(x + 8 * k, y); g.fill();
    g.fillStyle = '#1e120c'; g.beginPath(); g.moveTo(x - 15 * k, y); g.lineTo(x - 5 * k, y - 22 * k); g.lineTo(x + 1 * k, y); g.fill();
    g.strokeStyle = '#2a1a10'; g.lineWidth = 2 * k;
    g.beginPath(); g.moveTo(x - 7 * k, y - 46 * k); g.lineTo(x + 4 * k, y - 32 * k); g.moveTo(x + 5 * k, y - 46 * k); g.lineTo(x - 4 * k, y - 32 * k); g.stroke();
    g.fillStyle = '#c84830'; g.fillRect(x - 22 * k, y - 9 * k, 24 * k, 3 * k);
  };
  const y = hy + 7 * u;
  for (let i = 0; i < 26; i++) {
    const x = w * (0.17 + i * 0.026), tall = (15 + r() * 9) * u;
    if (i > 10 && i < 16) continue; // the way in
    g.fillStyle = i % 2 ? '#5a3c24' : '#74502e';
    g.beginPath(); g.moveTo(x - 3 * u, y - 3 * u); g.lineTo(x - 2 * u, y - tall); g.lineTo(x, y - tall - 6 * u); g.lineTo(x + 2 * u, y - tall); g.lineTo(x + 3 * u, y - 3 * u); g.fill();
  }
  tent(w * 0.33, y + 2 * u, u * 0.95); tent(w * 0.69, y, u * 0.85); tent(w * 0.8, y + 5 * u, u * 1.05);
  g.fillStyle = '#3a2618'; g.fillRect(w * 0.42, y - 62 * u, 3 * u, 64 * u);
  g.fillStyle = '#b83a28'; g.beginPath(); g.moveTo(w * 0.42 + 3 * u, y - 60 * u); g.lineTo(w * 0.42 + 27 * u, y - 56 * u); g.lineTo(w * 0.42 + 19 * u, y - 45 * u); g.lineTo(w * 0.42 + 26 * u, y - 34 * u); g.lineTo(w * 0.42 + 3 * u, y - 36 * u); g.fill();
  const fx = w * 0.55, fy = y + 9 * u;
  const glow = g.createRadialGradient(fx, fy, 0, fx, fy, 60 * u);
  glow.addColorStop(0, '#ffb04ab0'); glow.addColorStop(1, '#ff8a2a00');
  g.fillStyle = glow; g.fillRect(fx - 60 * u, fy - 60 * u, 120 * u, 120 * u);
  g.fillStyle = '#3a2618'; g.fillRect(fx - 10 * u, fy, 20 * u, 4 * u);
  for (const [c, k] of [['#ff6a2a', 1], ['#ffc04a', 0.65], ['#fff4b0', 0.35]] as const) {
    g.fillStyle = c; g.beginPath(); g.moveTo(fx - 8 * u * k, fy + u); g.quadraticCurveTo(fx - 8 * u * k, fy - 9 * u * k, fx, fy - 21 * u * k); g.quadraticCurveTo(fx + 8 * u * k, fy - 9 * u * k, fx + 8 * u * k, fy + u); g.fill();
  }
  for (let i = 0; i < 9; i++) { g.fillStyle = '#e8e8e018'; g.beginPath(); g.arc(fx + Math.sin(i) * 7 * u, fy - (24 + i * 11) * u, (6 + i * 2.2) * u, 0, 7); g.fill(); }
}

function grass(g: Ctx, s: Scene, r: () => number, w: number, h: number, hy: number, u: number) {
  g.lineCap = 'round';
  // Back to front, batched by depth so there are few strokes to draw.
  const bands = 34;
  for (let b = 0; b < bands; b++) {
    const d = b / bands, y0 = hy + (h - hy) * d ** 1.25, tall = (2.5 + 11 * d) * u;
    for (const [tone, alpha] of [[s.grass![0], 0.75], [s.ground[1], 0.5], [s.grass![1], 0.6 - d * 0.25]] as const) {
      g.strokeStyle = tone; g.globalAlpha = alpha; g.lineWidth = (0.7 + 1.3 * d) * u;
      g.beginPath();
      for (let i = 0; i < 95 - 45 * d; i++) {
        const x = r() * w, y = y0 + r() * (h / bands) * 1.6, lean = (r() - 0.5) * tall * 0.9;
        g.moveTo(x, y); g.quadraticCurveTo(x + lean * 0.2, y - tall * 0.6, x + lean, y - tall * (0.6 + r() * 0.6));
      }
      g.stroke();
    }
  }
  g.globalAlpha = 1;
  for (let c = 0; c < 15 && s.flowers; c++) {
    const d = 0.05 + r() * 0.8, side = r() < 0.5 ? r() * 0.34 : 0.66 + r() * 0.34, y = hy + (h - hy) * d;
    g.fillStyle = s.flowers[c % s.flowers.length];
    for (let i = 0; i < 11; i++) { g.beginPath(); g.arc(side * w + (r() - 0.5) * (22 + 30 * d) * u, y + (r() - 0.5) * (6 + 10 * d) * u, (0.9 + 1.5 * d) * u, 0, 7); g.fill(); }
  }
}

function pebbles(g: Ctx, s: Scene, r: () => number, w: number, h: number, hy: number, u: number) {
  for (let i = 0; i < 420; i++) {
    const d = r() ** 1.3, x = r() * w, y = hy + (h - hy) * d, a = (0.8 + 3.4 * d) * u * (0.5 + r());
    g.globalAlpha = 0.35; g.fillStyle = s.ground[1]; g.beginPath(); g.ellipse(x, y + a * 0.4, a * 1.5, a * 0.6, 0, 0, 7); g.fill();
    g.globalAlpha = 0.5; g.fillStyle = i % 3 ? s.ground[0] : s.light; g.beginPath(); g.ellipse(x, y, a * 1.3, a * 0.6, 0, 0, 7); g.fill();
  }
  g.globalAlpha = 0.35; g.strokeStyle = s.ground[1]; g.lineWidth = 1.4 * u;
  for (let i = 0; i < 16; i++) {
    const d = r(); let x = r() * w, y = hy + (h - hy) * d;
    g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 4; k++) { x += (r() - 0.4) * 44 * u * (0.4 + d); y += (r() - 0.4) * 14 * u * (0.4 + d); g.lineTo(x, y); }
    g.stroke();
  }
  g.globalAlpha = 1;
}
