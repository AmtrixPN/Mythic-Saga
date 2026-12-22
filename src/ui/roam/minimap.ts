import type { Roam } from '../../roam/sim';
import { CELL, TILE, waterDepth } from '../../roam/world';
import { allCamps } from '../../roam/area';
import { h } from '../dom';

/** Small map of the area. The forest stays dark until the team has been close. One map pixel is one tile half. */
export function miniMap(sim: Roam) {
  const { world: w } = sim, land = h('canvas', { width: w.cols, height: w.rows }), fog = h('canvas', { width: w.cols, height: w.rows });
  const canvas = h('canvas.roam-map-canvas', { width: w.cols * 2, height: w.rows * 2 }), g = canvas.getContext('2d')!;
  const lg = land.getContext('2d')!, fg = fog.getContext('2d')!;
  for (let r = 0; r < w.rows; r++) for (let c = 0; c < w.cols; c++) {
    const solid = w.solid[r * w.cols + c], wet = solid && waterDepth(w.area, ((c + 0.5) * CELL) / TILE, ((r + 0.5) * CELL) / TILE) > 0;
    lg.fillStyle = wet ? '#3a8a98' : solid ? '#17301a' : '#8aa04e';
    lg.fillRect(c, r, 1, 1);
  }
  fg.fillStyle = '#071410'; fg.fillRect(0, 0, w.cols, w.rows);
  let seen = -1;
  const dot = (x: number, y: number, r: number, color: string) => { g.fillStyle = '#0b0f10'; g.beginPath(); g.arc((x / CELL) * 2, (y / CELL) * 2, r + 2, 0, 6.283); g.fill(); g.fillStyle = color; g.beginPath(); g.arc((x / CELL) * 2, (y / CELL) * 2, r, 0, 6.283); g.fill(); };
  function draw() {
    const l = sim.leader, cell = Math.floor(l.y / 32) * 1000 + Math.floor(l.x / 32);
    if (cell !== seen) {
      seen = cell;
      fg.globalCompositeOperation = 'destination-out';
      const x = l.x / CELL, y = l.y / CELL, fade = fg.createRadialGradient(x, y, 14, x, y, 24);
      fade.addColorStop(0, '#000'); fade.addColorStop(1, '#0000'); fg.fillStyle = fade; fg.fillRect(x - 24, y - 24, 48, 48);
    }
    g.imageSmoothingEnabled = false;
    g.drawImage(land, 0, 0, canvas.width, canvas.height); g.drawImage(fog, 0, 0, canvas.width, canvas.height);
    const camps = allCamps(sim.area);
    camps.forEach((c, i) => { const boss = i === camps.length - 1; dot(c.x * TILE, c.y * TILE, boss ? 8 : 6, sim.cleared[i] ? '#6a7a6a' : boss ? '#e0a020' : '#e0442e'); });
    for (const c of sim.chests) if (!c.open && Math.hypot(c.x - l.x, c.y - l.y) < 330) dot(c.x, c.y, 4, '#ffd86a');
    dot(l.x, l.y, 6, '#5ff0dc');
  }
  return { canvas, draw };
}
