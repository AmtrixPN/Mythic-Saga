import { assets } from '../../assets/registry';
import { paintScene } from '../../assets/battle-scene';
import { motionOff } from '../motion';
import { h } from '../dom';
import { STAGE_W, stageScale } from '../stage';
import { pixelCrop } from './pixel-crop';

/**
 * The battlefield backdrop: starts close, slowly zooms out, and fades into the dark sigil area below.
 *
 * Android's web view re-rasterises a scaled image on every frame, which jitters. So the art is drawn once,
 * at screen size, into a canvas: that is already a GPU texture and the zoom only moves it. The fade is
 * baked into the same pixels, which saves a full-screen mask.
 */
const ZOOM_FROM = 1.3;
const ZOOM_MS = 12000;
const PUSH_MS = 480;

export class Backdrop {
  readonly el: HTMLCanvasElement;
  private zoom?: Animation;
  private disposed = false;

  /** `height` in stage units; `solid` is the share of it that is fully opaque before the fade starts. */
  constructor(id: string, height: number, solid = 0.6) {
    const density = Math.max(1, stageScale() * (window.devicePixelRatio || 1));
    const scale = Math.min(1080 / STAGE_W, density);
    this.el = h('canvas.bt-backdrop', { 'aria-hidden': 'true' });
    this.el.width = Math.round(STAGE_W * scale);
    this.el.height = Math.round(height * scale);
    this.el.style.height = `${height}px`;
    const url = assets.url(id);
    if (!url) { this.paint(solid, (g, w, ht) => paintScene(g, id, w, ht)); return; }
    const img = new Image();
    const pixelArt = assets.get(id)?.pixelArt;
    img.onload = () => this.paint(solid, (g, w, ht) => {
      if (pixelArt) {
        const c = pixelCrop(img.width, img.height, STAGE_W, height, STAGE_W * density);
        this.el.width = c.width; this.el.height = c.height;
        g.imageSmoothingEnabled = false;
        g.drawImage(img, c.sx, 0, c.sw, c.sh, 0, 0, c.width, c.height);
        return;
      }
      // Cover, anchored to the top so the scenery is never cropped away.
      const k = Math.max(w / img.width, ht / img.height);
      g.imageSmoothingQuality = 'high';
      g.drawImage(img, (w - img.width * k) / 2, 0, img.width * k, img.height * k);
    });
    img.onerror = () => { assets.markBroken(id); this.paint(solid, (g, w, ht) => paintScene(g, id, w, ht)); };
    img.src = url;
  }

  private paint(solid: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
    if (this.disposed) return;
    const g = this.el.getContext('2d')!;
    draw(g, this.el.width, this.el.height);
    const { width: w, height: ht } = this.el; // pixel art picks its own canvas size
    const fade = g.createLinearGradient(0, ht * solid, 0, ht);
    fade.addColorStop(0, '#000f'); fade.addColorStop(0.45, '#0009'); fade.addColorStop(1, '#0000');
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = fade;
    g.fillRect(0, 0, w, ht);
  }

  /** Slow zoom out from close up. Plays once and then rests, so a waiting battle costs nothing. */
  open() {
    this.zoom?.cancel();
    if (motionOff()) return;
    this.zoom = this.el.animate([{ transform: `scale(${ZOOM_FROM})` }, { transform: 'scale(1)' }], { duration: ZOOM_MS, easing: 'cubic-bezier(0.25, 0.6, 0.35, 1)' });
  }

  /** Between waves: the party pushes forward, then the view eases back out again. */
  async advance(speed: number): Promise<void> {
    if (motionOff()) return;
    const now = new DOMMatrix(getComputedStyle(this.el).transform).a;
    this.zoom?.cancel();
    this.zoom = this.el.animate([{ transform: `scale(${now})` }, { transform: `scale(${ZOOM_FROM})` }], { duration: PUSH_MS / speed, easing: 'cubic-bezier(0.5, 0, 0.8, 0.6)', fill: 'forwards' });
    await this.zoom.finished.catch(() => undefined);
    if (!this.disposed) this.open();
  }

  dispose() {
    this.disposed = true;
    this.zoom?.cancel();
    this.el.width = this.el.height = 0; // give the texture back straight away
  }
}
