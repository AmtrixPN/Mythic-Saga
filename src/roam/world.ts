import { createRng } from '../core/rng';
import { allCamps, type AreaDef } from './area';

/**
 * Turns an area file into a walkable map (pure, no DOM): what is solid, where the trees and camps stand,
 * and path finding. Distances are in art pixels; the walking grid has cells of 16.
 */
export const TILE = 32;
export const CELL = 16;
/** Half the width and height of the space every unit needs to stand. Less than half a cell, so a one-cell gap is never a trap. */
const BODY_X = 6.5, BODY_Y = 5;

export type PropKind = 'tree' | 'bush' | 'rock' | 'stump' | 'tent' | 'fire' | 'banner' | 'crate' | 'totem' | 'gate' | 'canopy';
export interface Prop { kind: PropKind; x: number; y: number; variant: number }

export interface World {
  area: AreaDef;
  /** Size in art pixels. */
  w: number;
  h: number;
  cols: number;
  rows: number;
  solid: Uint8Array;
  /** Cells whose centre a unit can stand on. */
  clear: Uint8Array;
  gateCells: number[];
  gateOpen: boolean;
  props: Prop[];
}

function segment(px: number, py: number, a: number[], b: number[]): number {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - a[0] - dx * t, py - a[1] - dy * t);
}
const wobble = (x: number, y: number) => Math.sin(x * 1.3 + y * 0.7) * 0.32 + Math.sin(x * 0.55 - y * 1.1 + 2) * 0.42 + Math.sin(x * 2.7 + y * 2.1 + 5) * 0.16;

/** Tiles from a trail's middle, minus its half width: below 0 is on the trail. */
export function trailEdge(a: AreaDef, x: number, y: number): number {
  let best = 99;
  for (const t of a.trails) for (let i = 1; i < t.points.length; i++) best = Math.min(best, segment(x, y, t.points[i - 1], t.points[i]) - t.w);
  return best;
}

/** How far inside open ground a tile position is (negative: in the forest). */
export function openness(a: AreaDef, x: number, y: number): number {
  let open = -trailEdge(a, x, y);
  for (const c of a.clearings) open = Math.max(open, c.r - Math.hypot(x - c.x, y - c.y));
  open += wobble(x, y);
  for (const s of a.secrets) open = Math.max(open, s.r - Math.hypot(x - s.x, y - s.y), 1.05 - segment(x, y, s.from, [s.x, s.y]));
  return Math.min(open, x - 2.5, y - 2.5, a.size.w - 2.5 - x, a.size.h - 2.5 - y);
}

export function waterDepth(a: AreaDef, x: number, y: number): number {
  let d = -9;
  for (const p of a.water) d = Math.max(d, 1 - Math.hypot((x - p.x) / p.rx, (y - p.y) / p.ry) + wobble(x * 2, y * 2) * 0.09);
  return d;
}

export function buildWorld(area: AreaDef): World {
  const cols = (area.size.w * TILE) / CELL, rows = (area.size.h * TILE) / CELL;
  const rng = createRng(area.seed);
  const w: World = { area, w: cols * CELL, h: rows * CELL, cols, rows, solid: new Uint8Array(cols * rows), clear: new Uint8Array(cols * rows), gateCells: [], gateOpen: false, props: [] };
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = (c + 0.5) / 2, y = (r + 0.5) / 2;
    if (openness(area, x, y) <= 0 || waterDepth(area, x, y) > 0) w.solid[r * cols + c] = 1;
  }

  const g = area.gate;
  for (let c = Math.floor((g.x - g.w / 2) * 2); c < (g.x + g.w / 2) * 2; c++) for (const r of [Math.floor(g.y * 2), Math.floor(g.y * 2) - 1]) {
    const i = r * cols + c;
    if (!w.solid[i]) { w.gateCells.push(i); w.solid[i] = 1; }
  }
  w.props.push({ kind: 'gate', x: g.x * TILE, y: g.y * TILE + 8, variant: 0 });

  /** Solid things stand on their base; `half` is how many cells they block to each side. */
  const put = (kind: PropKind, x: number, y: number, half = 0, variant = Math.floor(rng() * 4)) => {
    w.props.push({ kind, x, y, variant });
    if (half < 0) return;
    const c0 = Math.floor(x / CELL), r0 = Math.floor((y - 4) / CELL);
    for (let c = c0 - half; c <= c0 + half; c++) for (let r = r0 - (half > 0 ? 1 : 0); r <= r0; r++) if (c >= 0 && r >= 0 && c < cols && r < rows) w.solid[r * cols + c] = 1;
  };

  // Camps: a fire in the middle, tents along the back, crates and a banner at the sides.
  allCamps(area).forEach((c, i) => {
    const x = c.x * TILE, y = c.y * TILE, boss = i === area.camps.length;
    put('fire', x, y, 0, 0);
    for (let t = 0; t < c.tents; t++) put('tent', x + (t - (c.tents - 1) / 2) * 118 + (c.tents === 1 ? 58 : 0), y - 92 + Math.abs(t - (c.tents - 1) / 2) * 20, 2, t);
    put('banner', x - 104, y - 48, 0, boss ? 1 : 0);
    put('crate', x + 122, y - 26, 0); put('crate', x + 138, y - 6, 0);
    if (boss) { put('banner', x + 104, y - 48, 0, 1); put('totem', x - 150, y + 60, 0, 0); put('totem', x + 150, y + 60, 0, 0); }
  });

  // Forest: jittered rows of trees, denser than a unit can pass.
  for (let y = 26, row = 0; y < w.h + 70; y += 38, row++) for (let x = (row % 2) * 26 - 10; x < w.w + 40; x += 52) {
    const tx = x + (rng() - 0.5) * 20, ty = y + (rng() - 0.5) * 14;
    const o = openness(area, tx / TILE, ty / TILE);
    if (o < -0.2 && waterDepth(area, tx / TILE, ty / TILE) < -0.4) w.props.push({ kind: 'tree', x: tx, y: ty, variant: Math.floor(rng() * 4) });
    else if (o < 0.35 && o > -0.2 && rng() < 0.6) w.props.push({ kind: 'bush', x: tx, y: ty, variant: Math.floor(rng() * 3) });
  }

  // A few rocks and stumps to walk around, away from trails, camps and chests.
  const busy = [...allCamps(area), ...area.chests, area.start];
  for (let i = 0, tries = 0; i < 34 && tries < 2000; tries++) {
    const x = rng() * area.size.w, y = rng() * area.size.h;
    if (openness(area, x, y) < 1.4 || trailEdge(area, x, y) < 1 || waterDepth(area, x, y) > -0.5) continue;
    if (busy.some((b) => Math.hypot(b.x - x, b.y - y) < 3.2)) continue;
    busy.push({ x, y }); i++;
    put(rng() < 0.65 ? 'rock' : 'stump', x * TILE, y * TILE, 0);
  }

  // Branches hang over the way into a hidden spot, so it looks like more forest.
  for (const s of area.secrets) {
    const dx = s.x - s.from[0], dy = s.y - s.from[1], len = Math.hypot(dx, dy);
    for (let d = 0; d < len - s.r + 0.6; d += 1.1) {
      const x = s.from[0] + (dx / len) * d, y = s.from[1] + (dy / len) * d;
      const main = Math.max(...area.clearings.map((c) => c.r - Math.hypot(x - c.x, y - c.y)));
      if (main < 0.4) w.props.push({ kind: 'canopy', x: x * TILE + (rng() - 0.5) * 12, y: y * TILE + 30, variant: Math.floor(rng() * 4) });
    }
  }
  w.props.sort((a, b) => a.y - b.y);
  refreshClear(w);
  return w;
}

function refreshClear(w: World) {
  for (let r = 0; r < w.rows; r++) for (let c = 0; c < w.cols; c++) w.clear[r * w.cols + c] = standable(w, (c + 0.5) * CELL, (r + 0.5) * CELL) ? 1 : 0;
}

export function openGate(w: World) {
  if (w.gateOpen) return;
  w.gateOpen = true;
  for (const i of w.gateCells) w.solid[i] = 0;
  refreshClear(w);
}

const solidAt = (w: World, x: number, y: number) => {
  const c = Math.floor(x / CELL), r = Math.floor(y / CELL);
  return c < 0 || r < 0 || c >= w.cols || r >= w.rows || w.solid[r * w.cols + c] === 1;
};
export function standable(w: World, x: number, y: number): boolean {
  return !solidAt(w, x - BODY_X, y - BODY_Y) && !solidAt(w, x + BODY_X, y - BODY_Y) && !solidAt(w, x - BODY_X, y + BODY_Y) && !solidAt(w, x + BODY_X, y + BODY_Y);
}

export function lineClear(w: World, x0: number, y0: number, x1: number, y1: number): boolean {
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 8);
  for (let i = 1; i < n; i++) if (!standable(w, x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n)) return false;
  return true;
}

/** The nearest spot a unit can stand on. */
export function nearestStand(w: World, x: number, y: number): { x: number; y: number } {
  if (standable(w, x, y)) return { x, y };
  for (let d = 8; d < 400; d += 8) for (let a = 0; a < 16; a++) {
    const nx = x + Math.cos((a * Math.PI) / 8) * d, ny = y + Math.sin((a * Math.PI) / 8) * d;
    if (standable(w, nx, ny)) return { x: nx, y: ny };
  }
  return { x, y };
}

const FAR = 65535;
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
/** Steps to a goal from every cell. One flood serves any number of units walking to the same place. */
export type Flow = Uint16Array;

export function flowField(w: World, x: number, y: number, into: Flow = new Uint16Array(w.cols * w.rows)): Flow {
  into.fill(FAR);
  const queue = new Int32Array(w.cols * w.rows);
  const at = nearestStand(w, x, y);
  let start = Math.floor(at.y / CELL) * w.cols + Math.floor(at.x / CELL);
  if (!w.clear[start]) start = [1, -1, w.cols, -w.cols, w.cols + 1, w.cols - 1, 1 - w.cols, -1 - w.cols].map((d) => start + d).find((i) => w.clear[i]) ?? start;
  let head = 0, tail = 0;
  queue[tail++] = start; into[start] = 0;
  while (head < tail) {
    const i = queue[head++], c = i % w.cols, r = (i - c) / w.cols;
    for (const [dc, dr] of DIRS) {
      const nc = c + dc, nr = r + dr, n = nr * w.cols + nc;
      if (nc < 0 || nr < 0 || nc >= w.cols || nr >= w.rows || into[n] !== FAR || !w.clear[n]) continue;
      if (dc && dr && (!w.clear[r * w.cols + nc] || !w.clear[nr * w.cols + c])) continue;
      into[n] = into[i] + 1;
      queue[tail++] = n;
    }
  }
  return into;
}

/** Steps to the goal from a position, or Infinity when there is no way. */
export function steps(w: World, flow: Flow, x: number, y: number): number {
  const c = Math.floor(x / CELL), r = Math.floor(y / CELL);
  let best = FAR;
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    const nc = c + dc, nr = r + dr;
    if (nc >= 0 && nr >= 0 && nc < w.cols && nr < w.rows) best = Math.min(best, flow[nr * w.cols + nc]);
  }
  return best === FAR ? Infinity : best;
}
export const reachable = (w: World, flow: Flow, x: number, y: number) => { const p = nearestStand(w, x, y); return steps(w, flow, p.x, p.y) < Infinity; };

/** Where to head next to follow a flow: as far along it as can be walked in a straight line. */
export function follow(w: World, flow: Flow, x: number, y: number, ahead = 7): { x: number; y: number } | null {
  let c = Math.floor(x / CELL), r = Math.floor(y / CELL);
  let best: { x: number; y: number } | null = null;
  // Squeezed against a tree, in a cell the flow does not cover: step to the best free cell nearby first.
  if (!w.clear[r * w.cols + c]) {
    let low = FAR, to: [number, number] | null = null;
    for (let rr = Math.max(0, r - 2); rr <= Math.min(w.rows - 1, r + 2); rr++) for (let cc = Math.max(0, c - 2); cc <= Math.min(w.cols - 1, c + 2); cc++) {
      const v = flow[rr * w.cols + cc] + Math.hypot(cc - c, rr - r);
      if (flow[rr * w.cols + cc] < FAR && v < low && lineClear(w, x, y, (cc + 0.5) * CELL, (rr + 0.5) * CELL)) { low = v; to = [cc, rr]; }
    }
    if (!to) return null;
    [c, r] = to;
    best = { x: (c + 0.5) * CELL, y: (r + 0.5) * CELL };
  }
  for (let i = 0; i < ahead; i++) {
    let low = flow[r * w.cols + c], nc = c, nr = r;
    for (const [dc, dr] of DIRS) {
      const cc = c + dc, rr = r + dr;
      if (cc < 0 || rr < 0 || cc >= w.cols || rr >= w.rows) continue;
      if (dc && dr && (!w.clear[r * w.cols + cc] || !w.clear[rr * w.cols + c])) continue;
      const v = flow[rr * w.cols + cc];
      if (v < low) { low = v; nc = cc; nr = rr; }
    }
    if (nc === c && nr === r) break;
    c = nc; r = nr;
    const p = { x: (c + 0.5) * CELL, y: (r + 0.5) * CELL };
    if (best && !lineClear(w, x, y, p.x, p.y)) break;
    best = p;
  }
  return best;
}
