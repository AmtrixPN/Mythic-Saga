import { ELEMENT_COLORS } from '../../assets/placeholder';
import type { Element } from '../../data/types';
import type { Ally, Foe, Roam, RoamEvent } from '../../roam/sim';
import type { Prop } from '../../roam/world';
import { stageScale } from '../stage';
import { flat, groundTiles, sceneArt, slashArt, unitArt, type ClipName, type SceneArt, type Strip, type UnitArt } from './art';
import { Ground } from './ground';

/**
 * Draws the open world on one canvas. Everything that never changes is painted beforehand, so a frame is only
 * picture copies. The canvas uses a whole number of pixels per art pixel and gives up sharpness before speed.
 */
export const VIEW_W = 560;

interface Spark { x: number; y: number; vx: number; vy: number; t: number; life: number; size: number; color: string; fall: number }
interface Note { x: number; y: number; t: number; text: string; style: NoteStyle; big: boolean }
interface Slash { x: number; y: number; t: number; el: Element; size: number; flip: boolean }
interface Ring { x: number; y: number; t: number; life: number; r: number; color: string }
interface Ghost { art: UnitArt; x: number; y: number; t: number; left: boolean; boss: boolean }
type NoteStyle = 'hit' | 'crit' | 'weak' | 'hurt' | 'heal' | 'level';
const NOTE: Record<NoteStyle, [string, string]> = { hit: ['#ffffff', '#1a1420'], crit: ['#ffd84a', '#6a1c08'], weak: ['#ff9a3a', '#4a1208'], hurt: ['#ff6a5a', '#3a0810'], heal: ['#8af08a', '#0c3a18'], level: ['#fff0a0', '#0a4a4a'] };
const GLYPHS = '0123456789,+!ABCDEFGHIJKLMNOPQRSTUVWXYZ ';

export class RoamView {
  readonly canvas = document.createElement('canvas');
  private readonly g: CanvasRenderingContext2D;
  /** Canvas pixels per art pixel. */
  private k = 2;
  private viewH = 1000;
  private camX = 0;
  private camY = 0;
  private art = new Map<string, UnitArt>();
  private scene!: Record<SceneArt, Strip>;
  private slashes!: Map<string, Strip>;
  private ground!: Ground;
  private sparks: Spark[] = [];
  private notes: Note[] = [];
  private cuts: Slash[] = [];
  private rings: Ring[] = [];
  private ghosts: Ghost[] = [];
  private shakeT = 0;
  private shakeBy = 0;
  private time = 0;
  private alertT = new Map<string, number>();
  private readonly glyphs = new Map<string, { c: HTMLCanvasElement; w: number[]; x: number[] }>();
  private slow = 0;

  constructor(private readonly sim: Roam, private readonly calm: boolean) {
    this.canvas.className = 'roam-canvas';
    this.g = this.canvas.getContext('2d', { alpha: false })!;
  }

  async load(progress: (share: number) => void, cancelled: () => boolean) {
    const { team, foes, area } = this.sim;
    const enemies = [...new Set([...foes.map((f) => f.defId), ...area.boss.helpers])];
    const units: ['hero' | 'enemy', string, number][] = [...team.map((u) => ['hero', u.unit.defId, u.owned.tier] as ['hero', string, number]), ...enemies.map((e) => ['enemy', e, 1] as ['enemy', string, number])];
    const [arts, scene, slashes, tiles] = await Promise.all([Promise.all(units.map((u) => unitArt(...u))), sceneArt(), slashArt(team.map((u) => u.element)), groundTiles()]);
    units.forEach((u, i) => this.art.set(u[1], arts[i]));
    this.scene = scene; this.slashes = slashes;
    if (cancelled()) return;
    this.ground = new Ground(this.sim.world, tiles);
    progress(0.1);
    await this.ground.paint((s) => progress(0.1 + s * 0.9), cancelled);
    this.makeGlyphs();
  }

  /** Fits the canvas to the stage. Call on start and when the window changes. */
  resize(stageW: number, stageH: number) {
    const sharp = stageW * stageScale() * (window.devicePixelRatio || 1) / VIEW_W;
    this.k = Math.max(1, Math.min(2, Math.round(sharp)));
    this.size(stageW, stageH);
  }
  private stage = { w: 420, h: 800 };
  private size(w: number, h: number) {
    this.stage = { w, h };
    this.viewH = Math.round((VIEW_W * h) / w);
    this.canvas.width = VIEW_W * this.k; this.canvas.height = this.viewH * this.k;
    this.canvas.style.imageRendering = this.k === 1 ? 'pixelated' : 'auto';
  }

  /** Watches frame times: a device that cannot keep up gets fewer pixels to fill. */
  pace(ms: number) {
    this.slow = this.slow * 0.97 + (ms > 24 && ms < 120 ? 1 : 0) * 0.03;
    if (this.slow > 0.55 && this.k > 1) { this.k--; this.slow = 0; this.size(this.stage.w, this.stage.h); }
  }

  /** A special's name over the unit that uses it, for auto mode, where a big cut-in would hide the fight. */
  shout(id: string, name: string) { const u = this.sim.team.find((x) => x.id === id); if (u) this.note(u.x, u.y - 100, name.toUpperCase(), 'level', false); }
  snap() { const l = this.sim.leader; this.camX = l.x; this.camY = l.y; }
  /** Stage position to world position. */
  toWorld(x: number, y: number) { const s = VIEW_W / this.stage.w; return { x: this.left() + x * s, y: this.top() + y * s }; }
  private left() { return Math.max(0, Math.min(this.sim.world.w - VIEW_W, this.camX - VIEW_W / 2)); }
  private top() { return Math.max(0, Math.min(this.sim.world.h - this.viewH, this.camY - this.viewH * 0.45)); }

  dispose() { this.ground?.dispose(); this.canvas.width = this.canvas.height = 1; this.art.clear(); this.glyphs.clear(); }

  // ------------------------------------------------------------------ effects

  event(e: RoamEvent) {
    switch (e.type) {
      case 'hit': {
        const y = e.y - 40;
        this.note(e.x, y - 22, e.damage.toLocaleString('en-US') + (e.crit ? '!' : ''), e.side === 'team' ? 'hurt' : e.crit ? 'crit' : e.matchup === 'weak' ? 'weak' : 'hit', e.crit || e.special);
        if (e.side === 'foe') { if (this.cuts.length < 14) this.cuts.push({ x: e.x, y: y + 6, t: 0, el: e.element, size: e.special ? 124 : e.crit ? 92 : 72, flip: Math.random() < 0.5 }); this.burst(e.x, y, ELEMENT_COLORS[e.element], e.special ? 5 : e.crit ? 8 : 3, 110); }
        if (e.crit && e.side === 'foe') this.shake(2.5, 0.12);
        break;
      }
      case 'heal': this.note(e.x, e.y - 80, `+${e.amount.toLocaleString('en-US')}`, 'heal', false); this.burst(e.x, e.y - 30, '#8af08a', 3, 50, -40); break;
      case 'special': {
        const u = this.sim.team.find((x) => x.id === e.id)!;
        const col = ELEMENT_COLORS[u.element];
        this.rings.push({ x: u.x, y: u.y, t: 0, life: 0.55, r: e.radius || 90, color: col }, { x: u.x, y: u.y, t: -0.1, life: 0.6, r: (e.radius || 90) * 0.7, color: '#fff6d0' });
        this.burst(u.x, u.y - 30, col, 26, 260); this.shake(7, 0.4);
        break;
      }
      case 'slam': this.rings.push({ x: e.x, y: e.y, t: 0, life: 0.35, r: e.r * 1.15, color: '#ffb060' }); this.burst(e.x, e.y - 4, '#8a6a40', 12, 130, 60); this.shake(e.r > 60 ? 6 : 2, 0.22); break;
      case 'ko': {
        const f = e.side === 'foe' ? this.sim.foes.find((x) => x.id === e.id) : undefined;
        const art = f && this.art.get(f.defId);
        if (f && art) this.ghosts.push({ art, x: f.x, y: f.y, t: 0, left: f.fx < 0, boss: f.boss });
        this.burst(e.x, e.y - 30, e.side === 'team' ? '#c9d3dc' : '#e8dcc0', e.boss ? 46 : 12, e.boss ? 260 : 130, 80);
        if (e.boss) this.shake(11, 0.7);
        break;
      }
      case 'wake': for (const f of this.sim.foes) if (f.camp === e.camp) this.alertT.set(f.id, this.time); break;
      case 'crate': this.burst(e.x, e.y - 12, '#a87c48', 11, 150, 160); break;
      case 'chest': this.burst(e.x, e.y - 18, '#ffd86a', 22, 170, 90); this.rings.push({ x: e.x, y: e.y, t: 0, life: 0.5, r: 60, color: '#ffe58a' }); break;
      case 'level': this.note(e.x, e.y - 96, 'LEVEL UP', 'level', true); this.rings.push({ x: e.x, y: e.y, t: 0, life: 0.7, r: 50, color: '#ffe58a' }); this.burst(e.x, e.y - 20, '#ffe58a', 12, 90, -120); break;
      case 'pickup': if (e.kind === 'charge') this.burst(e.x, e.y - 24, '#7ffcf0', 2, 60); else if (e.kind === 'gold') this.burst(e.x, e.y - 16, '#ffe07a', 1, 50); break;
      case 'revive': { const u = this.sim.team.find((x) => x.id === e.id)!; this.rings.push({ x: u.x, y: u.y, t: 0, life: 0.6, r: 54, color: '#fff6d0' }); break; }
      case 'gate': this.shake(4, 0.5); break;
    }
  }

  private burst(x: number, y: number, color: string, n: number, speed: number, fall = 0) {
    if (this.calm) n = Math.ceil(n / 3);
    for (let i = 0; i < n && this.sparks.length < 260; i++) {
      const a = Math.random() * 6.283, v = speed * (0.3 + Math.random() * 0.7);
      this.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 0.25 + Math.random() * 0.35, size: 2 + Math.floor(Math.random() * 3), color: Math.random() < 0.3 ? '#fff6d0' : color, fall });
    }
  }
  private note(x: number, y: number, text: string, style: NoteStyle, big: boolean) {
    if (this.notes.length > 36) this.notes.shift();
    this.notes.push({ x: x + (Math.random() - 0.5) * 26, y: y + (Math.random() - 0.5) * 12, t: 0, text, style, big });
  }
  shake(by: number, s: number) { if (!this.calm && by >= this.shakeBy * (this.shakeT > 0 ? 1 : 0)) { this.shakeBy = by; this.shakeT = s; } }

  // ------------------------------------------------------------------ one frame

  frame(dt: number) {
    const { sim, g } = this, l = sim.leader;
    this.time += dt;
    // The camera looks a little ahead of where the leader walks.
    const ax = l.moving ? l.fx * 34 : 0, ay = l.moving ? l.fy * 44 : 0, ease = 1 - Math.exp(-dt * 7);
    this.camX += (l.x + ax - this.camX) * ease; this.camY += (l.y + ay - this.camY) * ease;
    this.shakeT = Math.max(0, this.shakeT - dt);
    const sh = this.shakeT > 0 ? this.shakeBy * Math.min(1, this.shakeT * 5) : 0;
    const px = (v: number) => Math.round(v * this.k) / this.k;
    const x0 = px(this.left() + (sh ? (Math.random() - 0.5) * sh : 0)), y0 = px(this.top() + (sh ? (Math.random() - 0.5) * sh : 0)), x1 = x0 + VIEW_W, y1 = y0 + this.viewH;
    g.setTransform(this.k, 0, 0, this.k, -x0 * this.k, -y0 * this.k);
    g.imageSmoothingEnabled = false;
    this.ground.draw(g, x0, y0, VIEW_W, this.viewH);
    this.groundMarks(dt);

    // Everything that stands up, from back to front.
    const props = sim.world.props;
    let i = lowerBound(props, y0 - 10);
    const things: { y: number; draw: () => void }[] = [];
    for (const u of sim.team) if (u.hp > 0) things.push({ y: u.y, draw: () => this.unit(u) });
    for (const f of sim.foes) if (near(f, x0, y0, x1, y1)) things.push({ y: f.y, draw: () => this.unit(f) });
    for (const c of sim.chests) if (near(c, x0, y0, x1, y1)) things.push({ y: c.y, draw: () => this.prop('chest', (c.secret ? 2 : 0) + (c.open ? 1 : 0), c.x, c.y) });
    for (const c of sim.crates) if (near(c, x0, y0, x1, y1)) things.push({ y: c.y, draw: () => this.prop('crate', Math.round(c.x) % 4, c.x, c.y) });
    for (const p of sim.pickups) if (near(p, x0, y0, x1, y1)) things.push({ y: p.y, draw: () => this.pickup(p) });
    for (const q of this.ghosts) things.push({ y: q.y, draw: () => this.ghost(q) });
    things.sort((a, b) => a.y - b.y);
    for (const t of things) {
      while (i < props.length && props[i].y <= t.y) this.scenery(props[i++], l, x0, x1);
      t.draw();
    }
    while (i < props.length && props[i].y < y1 + 130) this.scenery(props[i++], l, x0, x1);

    this.air(dt);
    for (const q of this.ghosts) q.t += dt;
    this.ghosts = this.ghosts.filter((q) => q.t < (q.boss ? 1.1 : 0.45));
  }

  private strip(s: Strip, frame: number, x: number, y: number, flip = false, scale = 1) {
    const g = this.g, w = s.fw * scale, h = s.fh * scale, k = this.k;
    const dx = Math.round((x - w / 2) * k) / k, dy = Math.round(y * k) / k;
    if (!flip) { g.drawImage(s.img, (frame % s.n) * s.fw, 0, s.fw, s.fh, dx, dy, w, h); return; }
    g.save(); g.translate(dx + w, dy); g.scale(-1, 1); g.drawImage(s.img, (frame % s.n) * s.fw, 0, s.fw, s.fh, 0, 0, w, h); g.restore();
  }
  private prop(kind: SceneArt, variant: number, x: number, y: number) {
    const s = this.scene[kind];
    this.strip(s, s.fps > 1 ? Math.floor(this.time * s.fps + variant) : variant, x, y - s.fh + 4);
  }

  private scenery(p: Prop, l: Ally, x0: number, x1: number) {
    if (p.x < x0 - 70 || p.x > x1 + 70 || p.kind === 'crate' || (p.kind === 'gate' && this.sim.world.gateOpen)) return;
    if (p.kind === 'gate') { this.prop('gate', 0, p.x, p.y); return; }
    const g = this.g;
    if (p.kind === 'tree' || p.kind === 'canopy') {
      // Trees in front of the leader turn see-through, and the ones hiding a secret do so when you are close.
      const dx = Math.abs(p.x - l.x), dy = p.y - l.y;
      const cover = p.kind === 'canopy' ? Math.hypot(p.x - l.x, p.y - 30 - l.y) < 84 : dx < 44 && dy > 0 && dy < 118;
      if (cover) { g.globalAlpha = p.kind === 'canopy' ? 0.28 : 0.45; this.prop('tree', p.variant, p.x, p.y); g.globalAlpha = 1; return; }
    }
    this.prop(p.kind, p.variant, p.x, p.y);
    if (p.kind === 'fire') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.1 + Math.sin(this.time * 9 + p.x) * 0.02; g.fillStyle = '#ff9a3a'; for (const r of [70, 46]) { g.beginPath(); g.ellipse(p.x, p.y - 8, r, r * 0.6, 0, 0, 6.283); g.fill(); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  }

  private groundMarks(dt: number) {
    const { g, sim } = this;
    g.fillStyle = '#0a160878';
    g.beginPath();
    for (const u of [...sim.team, ...sim.foes]) if (u.hp > 0) { const r = 'boss' in u && u.boss ? 44 : 19; g.moveTo(u.x + r, u.y); g.ellipse(u.x, u.y, r, r * 0.38, 0, 0, 6.283); }
    g.fill();
    // The unit you steer, and the enemy you picked.
    const l = sim.leader, pulse = 1 + Math.sin(this.time * 4) * 0.06;
    const mark = (x: number, y: number, r: number, c: string) => { g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, r * pulse, r * 0.42 * pulse, 0, 0, 6.283); g.stroke(); };
    if (l.hp > 0) mark(l.x, l.y, 22, '#5ff0dc');
    const t = sim.focus ?? l.target;
    if (t && t.hp > 0) mark(t.x, t.y, t.boss ? 50 : 24, sim.focus ? '#ffd84a' : '#ff6a4a');
    for (const z of sim.zones) {
      const p = Math.min(1, z.t / z.dur);
      g.fillStyle = '#d8281838'; g.beginPath(); g.ellipse(z.x, z.y, z.r, z.r / 1.4, 0, 0, 6.283); g.fill();
      g.fillStyle = '#ff4a2858'; g.beginPath(); g.ellipse(z.x, z.y, z.r * p, (z.r * p) / 1.4, 0, 0, 6.283); g.fill();
      g.strokeStyle = '#ff7a4a'; g.lineWidth = 2; g.beginPath(); g.ellipse(z.x, z.y, z.r, z.r / 1.4, 0, 0, 6.283); g.stroke();
    }
    for (const r of this.rings) {
      r.t += dt;
      if (r.t < 0) continue;
      const p = Math.min(1, r.t / r.life), e = 1 - (1 - p) ** 3;
      g.globalAlpha = 1 - p; g.strokeStyle = r.color; g.lineWidth = 2 + (1 - p) * 7;
      g.beginPath(); g.ellipse(r.x, r.y, r.r * e, r.r * e * 0.6, 0, 0, 6.283); g.stroke();
    }
    g.globalAlpha = 1;
    this.rings = this.rings.filter((r) => r.t < r.life);
  }

  private unit(u: Ally | Foe) {
    const art = this.art.get(u.side === 'team' ? u.unit.defId : u.defId);
    if (!art) return;
    const g = this.g, foe = u.side === 'foe';
    const want: ClipName = u.act === 'windup' ? 'windup' : u.act === 'attack' || u.act === 'special' || u.act === 'dash' ? 'attack' : u.moving ? 'walk' : 'idle';
    const clip = art.clips[want] ?? art.clips[want === 'walk' ? 'idle' : 'attack'] ?? art.clips.idle!;
    const strike = want === 'attack';
    let frame: number;
    if (want === 'windup' && clip === art.clips.attack) frame = u.t > 0.15 && clip.n > 2 ? 1 : 0;
    else if (strike && clip !== art.clips.idle) frame = Math.min(clip.n - 1, Math.floor((u.t / 0.4) * clip.n));
    else frame = Math.floor(this.time * clip.fps + u.x * 0.002) % clip.n;
    // Units without their own walk or swing get a hop in the step and a lunge in the swing.
    let ox = 0, oy = 0, squash = 1;
    if (u.moving && !art.clips.walk) { const s = Math.abs(Math.sin(this.time * 11 + u.id.charCodeAt(u.id.length - 1))); oy = -s * 6; squash = 1 - (1 - s) * 0.05; }
    if (strike) { const p = Math.min(1, u.t / 0.3), out = Math.sin(p * Math.PI) * (u.side === 'team' && u.ranged ? -5 : 13); ox = u.fx * out; oy += u.fy * out * 0.6; }
    if (u.act === 'windup') { const p = Math.min(1, u.t / 0.45); ox = -u.fx * 7 * p; }
    const scale = art.scale, w = clip.fw * scale, h = clip.fh * scale, k = this.k;
    const row = clip.rows ? (Math.abs(u.fx) > 0.6 ? 1 : u.fy < 0 ? 2 : 0) : 0;
    const flip = clip.rows ? row === 1 && u.fx < 0 : (u.fx < 0) !== art.left;
    const x = Math.round((u.x + ox) * k) / k, y = Math.round((u.y + oy - art.feet * scale) * k) / k;
    const sx = (clip.from + frame) * clip.fw, sy = row * clip.fh;
    const put = (img: CanvasImageSource) => {
      if (flip) { g.save(); g.translate(x + w / 2, y); g.scale(-1, 1); g.drawImage(img, sx, sy, clip.fw, clip.fh, 0, h * (1 - squash), w, h * squash); g.restore(); }
      else g.drawImage(img, sx, sy, clip.fw, clip.fh, x - w / 2, y + h * (1 - squash), w, h * squash);
    };
    put(clip.img);
    if (u.hurtT < 0.12 || (u.act === 'windup' && Math.sin(u.t * 34) > 0.2)) { g.globalAlpha = u.hurtT < 0.12 ? 0.75 : 0.35; put(flat(art, clip.img)); g.globalAlpha = 1; }

    const top = u.y - art.tall * (foe && u.boss ? 1.05 : 1) - 10;
    if (foe) {
      if (u.awake && !u.boss && u.hp < u.maxHp) this.bar(u.x, top, 38, u.hp / u.maxHp, '#e8483a');
      const woke = this.alertT.get(u.id);
      if (woke !== undefined && this.time - woke < 0.9) { const p = this.time - woke; g.fillStyle = '#2a0c08'; g.fillRect(u.x - 4, top - 22 - Math.sin(Math.min(1, p * 5) * 3.14) * 8, 8, 20); g.fillStyle = '#ffd84a'; g.fillRect(u.x - 2, top - 20 - Math.sin(Math.min(1, p * 5) * 3.14) * 8, 4, 10); g.fillRect(u.x - 2, top - 7 - Math.sin(Math.min(1, p * 5) * 3.14) * 8, 4, 4); }
    } else if (u.hp < u.maxHp) this.bar(u.x, top, 34, u.hp / u.maxHp, '#58d86a');
  }

  private bar(x: number, y: number, w: number, share: number, color: string) {
    const g = this.g, l = Math.round(x - w / 2);
    y = Math.round(y);
    g.fillStyle = '#120c10'; g.fillRect(l - 1, y - 1, w + 2, 6); g.fillStyle = '#3a2a30'; g.fillRect(l, y, w, 4);
    g.fillStyle = color; g.fillRect(l, y, Math.max(1, Math.round(w * share)), 4); g.fillStyle = '#ffffff50'; g.fillRect(l, y, Math.max(1, Math.round(w * share)), 1);
  }

  private ghost(q: Ghost) {
    const c = q.art.clips.idle!, g = this.g, p = q.t / (q.boss ? 1.1 : 0.45), s = q.art.scale, w = c.fw * s, h = c.fh * s * (1 - p * 0.45);
    g.globalAlpha = 1 - p;
    g.save(); g.translate(q.x, q.y); if (q.left !== q.art.left) g.scale(-1, 1);
    g.drawImage(p < 0.3 ? flat(q.art, c.img) : c.img, c.from * c.fw, 0, c.fw, c.fh, -w / 2, -h * (q.art.feet / c.fh), w, h); g.restore();
    g.globalAlpha = 1;
  }

  private pickup(p: Roam['pickups'][number]) {
    const s = this.scene[p.kind], hop = p.t < 0.35 ? Math.sin((p.t / 0.35) * Math.PI) * 26 : Math.sin(this.time * 4 + p.x) * 2;
    if (p.kind === 'charge') { const g = this.g; g.globalAlpha = 0.28; g.fillStyle = '#5ff0dc'; g.beginPath(); g.arc(p.x, p.y - 8 - hop, 13, 0, 6.283); g.fill(); g.globalAlpha = 1; }
    this.strip(s, Math.floor(this.time * s.fps + p.x), p.x, p.y - s.fh + 2 - hop);
  }

  /** Shots, sparks, slashes and numbers: above everything that stands. */
  private air(dt: number) {
    const { g, sim } = this;
    for (const s of sim.shots) {
      const c = ELEMENT_COLORS[s.element], v = Math.hypot(s.vx, s.vy) || 1, ux = s.vx / v, uy = s.vy / v;
      for (let i = 5; i >= 0; i--) { const r = 6 - i * 0.8; g.globalAlpha = 1 - i * 0.15; g.fillStyle = i ? c : '#fffbe0'; g.fillRect(Math.round(s.x - ux * i * 6 - r / 2), Math.round(s.y - uy * i * 6 - r / 2), Math.ceil(r), Math.ceil(r)); }
      if (!s.to) { g.globalAlpha = 0.6; g.strokeStyle = '#ff6a4a'; g.lineWidth = 2; g.beginPath(); g.arc(s.x, s.y, 9, 0, 6.283); g.stroke(); }
      g.globalAlpha = 1;
    }
    for (const c of this.cuts) {
      c.t += dt;
      const s = this.slashes.get(c.el), f = Math.floor(c.t * 24);
      if (s && f < s.n) this.strip(s, f, c.x, c.y - c.size / 2, c.flip, c.size / s.fw);
    }
    this.cuts = this.cuts.filter((c) => c.t < 0.26);
    for (const p of this.sparks) {
      p.t += dt; p.vy += p.fall * dt * 3; p.x += p.vx * dt; p.y += p.vy * dt;
      g.fillStyle = p.color; const s = p.t > p.life * 0.6 ? Math.max(1, p.size - 1) : p.size; g.fillRect(Math.round(p.x), Math.round(p.y), s, s);
    }
    this.sparks = this.sparks.filter((p) => p.t < p.life);
    for (const n of this.notes) {
      n.t += dt;
      const pop = n.t < 0.1 ? 0.7 + n.t * 5 : Math.max(1, 1.2 - (n.t - 0.1) * 2), size = (n.big ? 1.25 : 0.95) * pop;
      g.globalAlpha = n.t > 0.55 ? Math.max(0, 1 - (n.t - 0.55) / 0.25) : 1;
      this.text(n.text, n.style, n.x, n.y - n.t * 34, size);
    }
    g.globalAlpha = 1;
    this.notes = this.notes.filter((n) => n.t < 0.8);
  }

  /** Numbers are cut from ready-made sheets: writing outlined text every frame is slow on phones. */
  private makeGlyphs() {
    for (const style of Object.keys(NOTE) as NoteStyle[]) {
      const c = document.createElement('canvas'), g = c.getContext('2d')!, font = "900 40px 'Mythic Saga Numbers', 'Nunito', sans-serif", letters = "900 36px 'Nunito', sans-serif";
      const w: number[] = [], x: number[] = [];
      let at = 0;
      const pick = (ch: string) => (/[A-Z ]/.test(ch) ? letters : font);
      for (const ch of GLYPHS) { g.font = pick(ch); const m = Math.ceil(g.measureText(ch).width); x.push(at); w.push(m); at += m + 12; }
      c.width = at; c.height = 56;
      [...GLYPHS].forEach((ch, i) => { g.font = pick(ch); g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = NOTE[style][1]; g.fillStyle = NOTE[style][0]; g.strokeText(ch, x[i] + 6, 29); g.fillText(ch, x[i] + 6, 29); });
      this.glyphs.set(style, { c, w, x });
    }
  }
  private text(t: string, style: NoteStyle, x: number, y: number, size: number) {
    const f = this.glyphs.get(style)!, s = size * 0.5, idx = [...t].map((ch) => GLYPHS.indexOf(ch)).filter((i) => i >= 0);
    let at = x - idx.reduce((n, i) => n + f.w[i] * s, 0) / 2;
    this.g.imageSmoothingEnabled = true;
    for (const i of idx) { this.g.drawImage(f.c, f.x[i], 0, f.w[i] + 12, 56, at - 6 * s, y - 28 * s, (f.w[i] + 12) * s, 56 * s); at += f.w[i] * s; }
    this.g.imageSmoothingEnabled = false;
  }
}

const near = (p: { x: number; y: number }, x0: number, y0: number, x1: number, y1: number) => p.x > x0 - 90 && p.x < x1 + 90 && p.y > y0 - 20 && p.y < y1 + 170;
function lowerBound(list: Prop[], y: number): number {
  let lo = 0, hi = list.length;
  while (lo < hi) { const m = (lo + hi) >> 1; if (list[m].y < y) lo = m + 1; else hi = m; }
  return lo;
}
