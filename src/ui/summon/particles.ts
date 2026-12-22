import type { Element } from '../../data/types';

/**
 * One small canvas for every spark, leaf and shard of the summoning ceremony. All shapes are drawn
 * once into sprites and then blitted, the particle count is capped, and the loop sleeps when idle,
 * so it stays cheap in the Android web view.
 */
export type Shape = 'glow' | 'star' | 'leaf' | 'bubble' | 'bolt' | 'wisp' | 'link';

interface Particle {
  x: number; y: number; vx: number; vy: number; g: number; drag: number;
  age: number; life: number; size: number; rot: number; vr: number;
  sprite: HTMLCanvasElement; add: boolean; delay: number;
  /** Spirals into a point instead of flying free. */
  orbit?: { cx: number; cy: number; r: number; a: number; turn: number };
}
interface Ring { x: number; y: number; age: number; life: number; r: number; color: string; width: number }
interface Bolt { pts: [number, number][]; age: number; life: number; color: string }

const MAX = 220;
const sprites = new Map<string, HTMLCanvasElement>();

function sprite(shape: Shape, color: string): HTMLCanvasElement {
  const key = shape + color;
  const hit = sprites.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const halo = (r: number, alpha: string) => {
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, r);
    grad.addColorStop(0, color + alpha);
    grad.addColorStop(1, color + '00');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
  };
  if (shape === 'glow') {
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, '#ffffff'); grad.addColorStop(0.18, color); grad.addColorStop(0.45, color + '55'); grad.addColorStop(1, color + '00');
    g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
  } else if (shape === 'star') {
    halo(26, '66');
    g.fillStyle = '#fff';
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2, r = i % 2 ? 4 : 30;
      g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r);
    }
    g.fill();
  } else if (shape === 'leaf') {
    g.translate(32, 32);
    g.beginPath(); g.moveTo(0, -26); g.bezierCurveTo(20, -12, 16, 14, 0, 26); g.bezierCurveTo(-16, 14, -20, -12, 0, -26);
    g.fillStyle = color; g.fill();
    g.strokeStyle = '#173a12'; g.lineWidth = 3; g.stroke();
    g.beginPath(); g.moveTo(0, -20); g.lineTo(0, 22); g.strokeStyle = '#ffffff88'; g.lineWidth = 2; g.stroke();
  } else if (shape === 'bubble') {
    halo(30, '44');
    g.beginPath(); g.arc(32, 32, 22, 0, 7); g.strokeStyle = color; g.lineWidth = 4; g.stroke();
    g.beginPath(); g.arc(25, 24, 5, 0, 7); g.fillStyle = '#fff'; g.fill();
  } else if (shape === 'bolt') {
    halo(26, '55');
    g.beginPath(); g.moveTo(36, 4); g.lineTo(20, 36); g.lineTo(31, 34); g.lineTo(26, 60); g.lineTo(45, 26); g.lineTo(33, 28); g.closePath();
    g.fillStyle = '#fffbe0'; g.fill(); g.strokeStyle = color; g.lineWidth = 3; g.stroke();
  } else if (shape === 'wisp') {
    halo(32, '77');
  } else {
    // A broken chain link.
    g.lineCap = 'round';
    for (const [w, s] of [[15, '#1a1206'], [10, '#a97b28'], [4, '#ffe9a8']] as [number, string][]) {
      g.beginPath(); g.ellipse(32, 32, 12, 21, 0, 0.9, 6.1); g.lineWidth = w; g.strokeStyle = s; g.stroke();
    }
  }
  sprites.set(key, c);
  return c;
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);

export class Particles {
  readonly canvas = document.createElement('canvas');
  private readonly ctx = this.canvas.getContext('2d')!;
  private list: Particle[] = [];
  private rings: Ring[] = [];
  private bolts: Bolt[] = [];
  private raf = 0;
  private last = 0;
  private timer = 0;

  /** `res` is the backing-store scale. Soft glows do not need full device resolution. */
  constructor(private readonly w: number, private readonly hgt: number, private readonly res: number, private readonly enabled: boolean) {
    this.canvas.width = Math.round(w * res);
    this.canvas.height = Math.round(hgt * res);
    this.canvas.className = 'ss-fx';
  }

  private add(p: Partial<Particle> & Pick<Particle, 'x' | 'y' | 'life' | 'size' | 'sprite'>) {
    if (!this.enabled || this.list.length >= MAX) return;
    this.list.push({ vx: 0, vy: 0, g: 0, drag: 0, age: 0, rot: 0, vr: 0, add: true, delay: 0, ...p });
    this.wake();
  }

  /** Energy streaming in a spiral towards a point. */
  gather(x: number, y: number, color: string, count: number, ms: number) {
    for (let i = 0; i < count; i++) {
      this.add({
        x, y, life: rand(0.55, 0.95), size: rand(8, 22), sprite: sprite(i % 5 ? 'glow' : 'star', color), delay: rand(0, Math.max(0, ms / 1000 - 0.5)),
        orbit: { cx: x, cy: y, r: rand(150, 330), a: rand(0, 6.28), turn: rand(1.2, 2.4) },
      });
    }
  }

  burst(x: number, y: number, color: string, count: number, speed: number, shape: Shape = 'glow') {
    const spr = sprite(shape, color);
    for (let i = 0; i < count; i++) {
      const a = rand(0, 6.28), v = rand(0.25, 1) * speed;
      this.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: shape === 'link' ? 900 : 90, drag: shape === 'link' ? 0.6 : 2.4, life: rand(0.5, 1.1), size: rand(8, 24), rot: a, vr: rand(-7, 7), sprite: spr, add: shape !== 'link' && shape !== 'leaf' });
    }
  }

  /** Chain links torn off along a line. */
  shatter(from: [number, number], to: [number, number], count: number) {
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      this.add({ x: from[0] + (to[0] - from[0]) * t, y: from[1] + (to[1] - from[1]) * t, vx: rand(-260, 260), vy: rand(-380, 60), g: 1100, life: rand(0.8, 1.2), size: rand(20, 30), rot: rand(0, 6), vr: rand(-12, 12), sprite: sprite('link', '#c9a54a'), add: false });
    }
  }

  /** The element's own flourish around a revealed unit. */
  element(el: Element, color: string, big: boolean) {
    const n = big ? 34 : 16;
    const { w, hgt: H } = this;
    for (let i = 0; i < n; i++) {
      const x = rand(0, w), delay = rand(0, big ? 1.4 : 0.5);
      if (el === 'fire') this.add({ x, y: H * rand(0.6, 0.85), vx: rand(-20, 20), vy: rand(-260, -120), life: rand(0.9, 1.6), size: rand(6, 20), sprite: sprite('glow', i % 3 ? color : '#ffb347'), delay });
      else if (el === 'water') this.add({ x, y: H * rand(0.6, 0.85), vx: rand(-14, 14), vy: rand(-170, -70), life: rand(1, 1.8), size: rand(8, 24), sprite: sprite('bubble', color), delay });
      else if (el === 'earth') this.add({ x, y: rand(-20, H * 0.3), vx: rand(-60, 60), vy: rand(70, 150), life: rand(1.4, 2.4), size: rand(12, 22), rot: rand(0, 6), vr: rand(-3, 3), sprite: sprite('leaf', i % 4 ? color : '#ff9ccf'), add: false, delay });
      else if (el === 'thunder') this.add({ x, y: H * rand(0.15, 0.7), vx: rand(-50, 50), vy: rand(-50, 50), life: rand(0.3, 0.7), size: rand(14, 30), rot: rand(-0.5, 0.5), sprite: sprite('bolt', color), delay });
      else if (el === 'light') this.add({ x, y: H * rand(0.1, 0.7), vy: rand(-40, -10), life: rand(0.8, 1.7), size: rand(8, 28), sprite: sprite('star', '#fff0b0'), delay });
      else this.add({ x, y: H * rand(0.45, 0.8), vx: rand(-40, 40), vy: rand(-120, -40), life: rand(1.2, 2), size: rand(30, 80), sprite: sprite(i % 3 ? 'wisp' : 'star', color), delay });
    }
    if (el === 'thunder') for (let i = 0; i < (big ? 3 : 1); i++) this.lightning(rand(w * 0.15, w * 0.85), H * 0.68, color);
  }

  lightning(x: number, y: number, color: string) {
    if (!this.enabled) return;
    const pts: [number, number][] = [];
    for (let i = 0; i <= 12; i++) pts.push([x + (i === 12 ? 0 : rand(-22, 22)), (y * i) / 12]);
    this.bolts.push({ pts, age: 0, life: 0.45, color });
    this.wake();
  }

  ring(x: number, y: number, color: string, r = 260, life = 0.7, width = 10) {
    if (!this.enabled) return;
    this.rings.push({ x, y, age: 0, life, r, color, width });
    this.wake();
  }

  /** Souls flying out of the open gate, one per summoned unit. */
  souls(x: number, y: number, colors: string[]) {
    colors.forEach((c, i) => {
      const a = -Math.PI / 2 + ((i + 0.5) / colors.length - 0.5) * 2.6;
      this.add({ x, y, vx: Math.cos(a) * 420, vy: Math.sin(a) * 420, g: 260, drag: 0.8, life: 1.1, size: 64, sprite: sprite('glow', c), delay: i * 0.05 });
    });
  }

  /** Slow gold rain behind the best results. Runs until `calm()`. */
  rain(color: string) {
    if (!this.enabled) return;
    this.calm();
    this.timer = window.setInterval(() => {
      this.add({ x: rand(0, this.w), y: -10, vx: rand(-10, 10), vy: rand(80, 170), life: rand(2, 3.4), size: rand(6, 18), sprite: sprite(Math.random() < 0.4 ? 'star' : 'glow', color) });
    }, 90);
  }

  calm() { window.clearInterval(this.timer); this.timer = 0; }

  clear() { this.calm(); this.list = []; this.rings = []; this.bolts = []; }

  dispose() { this.clear(); cancelAnimationFrame(this.raf); this.raf = 0; }

  private wake() {
    if (this.raf) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  private frame = (now: number) => {
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    const { ctx, res } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.list = this.list.filter((p) => p.age < p.life);
    for (const p of this.list) {
      if (p.delay > 0) { p.delay -= dt; continue; }
      p.age += dt;
      const t = Math.min(1, p.age / p.life);
      let size = p.size, alpha = t < 0.15 ? t / 0.15 : 1 - Math.max(0, (t - 0.55) / 0.45);
      if (p.orbit) {
        const o = p.orbit, k = 1 - t * t * t, a = o.a + o.turn * t;
        p.x = o.cx + Math.cos(a) * o.r * k; p.y = o.cy + Math.sin(a) * o.r * k;
        size *= 0.5 + 0.5 * k; alpha = Math.min(1, t * 4);
      } else {
        const d = Math.exp(-p.drag * dt);
        p.vx *= d; p.vy = p.vy * d + p.g * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
      }
      p.rot += p.vr * dt;
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.globalCompositeOperation = p.add ? 'lighter' : 'source-over';
      const c = Math.cos(p.rot) * res, s = Math.sin(p.rot) * res;
      ctx.setTransform(c, s, -s, c, p.x * res, p.y * res);
      ctx.drawImage(p.sprite, -size / 2, -size / 2, size, size);
    }
    ctx.setTransform(res, 0, 0, res, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    this.rings = this.rings.filter((r) => (r.age += dt) < r.life);
    for (const r of this.rings) {
      if (r.age <= 0) continue; // a first frame can be timed before the ring began, and arc() throws on a negative radius
      const t = r.age / r.life, e = 1 - Math.pow(1 - t, 3);
      ctx.globalAlpha = 1 - t;
      ctx.strokeStyle = r.color; ctx.lineWidth = Math.max(0.5, r.width * (1 - t));
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r * e, 0, 7); ctx.stroke();
    }
    this.bolts = this.bolts.filter((b) => (b.age += dt) < b.life);
    for (const b of this.bolts) {
      ctx.globalAlpha = 1 - b.age / b.life;
      ctx.beginPath(); b.pts.forEach(([x, y]) => ctx.lineTo(x, y));
      ctx.strokeStyle = b.color; ctx.lineWidth = 7; ctx.stroke();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    }
    ctx.globalAlpha = 1;
    if (this.list.length || this.rings.length || this.bolts.length || this.timer) this.raf = requestAnimationFrame(this.frame);
    else this.raf = 0;
  };
}
