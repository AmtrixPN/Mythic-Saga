import { assets, type AssetEntry } from '../assets/registry';
import { battleMotion, clipConfig, clipTiming, resolveClip, type AnimState } from '../systems/animation';
import { sleep } from './dom';

/**
 * Drives one battlefield unit's sprite: swaps the idle strip for an action strip and back again.
 * A unit without a delivered strip for a state simply keeps idling, and the screen's CSS motion covers it.
 */
export class UnitAnimator {
  /** Goes up with every clip, so a clip that was replaced never puts the unit back to idle. */
  private token = 0;
  private readonly base: string;

  constructor(
    private readonly el: HTMLElement,
    idleId: string,
    private readonly kind: 'hero' | 'enemy' | 'boss',
    private readonly height: number,
    private readonly speed: () => number,
  ) {
    this.base = idleId.replace(/idle$/, '');
  }

  has(state: AnimState): boolean {
    return !!assets.get(this.base + state)?.animation && !!assets.url(this.base + state);
  }

  /** The strip that would play for a state, after fallbacks. */
  clip(state: AnimState): AnimState | null {
    return resolveClip(state, (s) => this.has(s));
  }

  /** Fetch every delivered strip up front, so the first swing doesn't blink while it loads. */
  preload() {
    const states: AnimState[] = ['move', 'attack', 'skill', 'burst', 'hurt', 'ko', 'victory', 'revive'];
    preloadArt(states.filter((s) => this.has(s)).map((s) => this.base + s));
  }

  timing(state: AnimState, rate = 1) {
    const a = assets.get(this.base + state)!.animation!;
    return clipTiming(a.frames, a.fps, clipConfig(this.kind, state)?.hitFrame, rate * this.speed());
  }

  /** Play a strip once, then hold its last frame or go back to idle. Resolves when it ends or is replaced. */
  async play(state: AnimState, { rate = 1, hold = false }: { rate?: number; hold?: boolean } = {}): Promise<void> {
    if (!this.has(state)) return;
    const mine = ++this.token;
    const { totalMs } = this.timing(state, rate);
    this.show(state, 0, totalMs, false);
    await sleep(totalMs);
    if (mine === this.token && !hold) this.idle();
  }

  idle() {
    this.token++;
    if (this.has('idle')) this.show('idle', 0, this.timing('idle', 1 / this.speed()).totalMs, true);
  }

  /** Victory pose: the opening once, then only the closing frames repeat (loopFrom). */
  async victory(): Promise<void> {
    if (!this.has('victory')) return;
    const mine = this.token + 1;
    await this.play('victory', { hold: true });
    if (mine !== this.token) return;
    const a = assets.get(`${this.base}victory`)!.animation!;
    const from = Math.min(clipConfig(this.kind, 'victory')?.loopFrom ?? 0, a.frames - 1);
    this.show('victory', from, ((a.frames - from) * 1000) / a.fps, true);
  }

  /** Freeze the current frame for a moment on contact. */
  async hitStop(ms: number): Promise<void> {
    this.el.style.animationPlayState = 'paused';
    await sleep(ms / this.speed());
    this.el.style.animationPlayState = '';
  }

  private show(state: AnimState, from: number, ms: number, loop: boolean) {
    const entry = assets.get(this.base + state) as AssetEntry;
    const a = entry.animation!;
    const scale = this.height / a.frameHeight;
    const s = this.el.style;
    s.animation = 'none';
    s.width = `${a.frameWidth * scale}px`;
    s.backgroundImage = `url(${assets.url(entry.id)})`;
    s.backgroundSize = `${a.frameWidth * a.frames * scale}px ${this.height}px`;
    s.setProperty('--clip-from', `${-a.frameWidth * from * scale}px`);
    s.setProperty('--clip-to', `${-a.frameWidth * (a.frames - 1) * scale}px`);
    void this.el.offsetWidth; // restart the CSS animation even when the same strip plays twice
    // jump-none shows both the first and the last frame, so a held clip rests on its last frame.
    s.animation = a.frames - from > 1 ? `sprite-clip ${ms}ms steps(${a.frames - from}, jump-none) ${loop ? 'infinite' : '1 forwards'}` : 'none';
    s.backgroundPosition = `${-a.frameWidth * from * scale}px 0`;
  }
}

const kept = new Map<string, HTMLImageElement>();
/** Start fetching art and keep a handle on it. Missing assets are skipped. */
export function preloadArt(ids: string[]) {
  for (const id of ids) {
    const url = assets.url(id);
    if (!url || kept.has(url)) continue;
    const img = new Image();
    img.onerror = () => { assets.markBroken(id); kept.delete(url); };
    img.src = url;
    kept.set(url, img);
  }
}

/** How far (in stage units) a unit has to travel so that it stops just short of its target. */
export function dashOffset(from: HTMLElement, to: HTMLElement): { x: number; y: number } {
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
  const scale = from.offsetWidth ? a.width / from.offsetWidth : 1;
  const right = b.left + b.width / 2 > a.left + a.width / 2;
  const x = (b.left + b.width / 2 - (a.left + a.width / 2)) / scale - (right ? 1 : -1) * (battleMotion.dash.stopShortPx + b.width / scale / 4);
  return { x: right ? Math.max(0, x) : Math.min(0, x), y: (b.bottom - a.bottom) / scale };
}
