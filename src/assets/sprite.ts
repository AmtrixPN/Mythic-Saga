import { assets, type AssetEntry } from './registry';
import { isRecruitId } from '../data/recruits';
import { placeholderUrl, type PlaceholderSpec } from './placeholder';

/**
 * Builds DOM elements for registry assets. If the asset is not delivered yet, or its file fails
 * to load, a procedural placeholder is shown instead, so missing art never breaks a screen.
 */
export interface SpriteOptions {
  /** Display height in CSS px. Width follows the frame aspect ratio. */
  height: number;
  className?: string;
  /** Mirror horizontally. */
  flip?: boolean;
  alt?: string;
}

export function spriteEl(assetId: string, fallback: PlaceholderSpec, opts: SpriteOptions): HTMLElement {
  const el = document.createElement('div');
  el.className = `sprite ${opts.className ?? ''}`;
  el.setAttribute('role', 'img');
  if (opts.alt) el.setAttribute('aria-label', opts.alt);
  el.style.height = `${opts.height}px`;
  if (opts.flip) el.style.transform = 'scaleX(-1)';

  const showPlaceholder = () => {
    el.classList.add('placeholder');
    el.style.scale = '';
    el.style.animation = 'none';
    el.style.backgroundImage = `url(${placeholderUrl(fallback)})`;
    el.style.backgroundSize = 'contain';
    el.style.backgroundPosition = 'center bottom';
    el.style.backgroundRepeat = 'no-repeat';
    el.style.width = fallback.kind === 'splash' ? `${opts.height * (2 / 3)}px` : fallback.kind === 'background' ? '100%' : `${opts.height}px`;
  };

  const url = assets.url(assetId);
  const entry = assets.get(assetId);
  if (!url || !entry) { showPlaceholder(); return el; }

  applyEntry(el, entry, url, opts.height);
  // Enemy art faces left; on the player's side it has to face right. `scale` leaves transforms alone.
  if (fallback.kind === 'hero' && isRecruitId(fallback.heroId)) el.style.scale = '-1 1';
  const probe = new Image();
  probe.onerror = () => { assets.markBroken(assetId); showPlaceholder(); };
  probe.src = url;
  return el;
}

function applyEntry(el: HTMLElement, entry: AssetEntry, url: string, height: number) {
  const anim = entry.animation;
  const fw = anim?.frameWidth ?? entry.width;
  const fh = anim?.frameHeight ?? entry.height;
  const scale = height / fh;
  el.style.width = `${fw * scale}px`;
  el.style.backgroundImage = `url(${url})`;
  el.style.backgroundRepeat = 'no-repeat';
  if (!entry.pixelArt) el.classList.add('smooth');
  if (anim && anim.frames > 1) {
    el.style.backgroundSize = `${fw * anim.frames * scale}px ${height}px`;
    el.style.setProperty('--sheet-width', `${-fw * anim.frames * scale}px`);
    el.style.animation = `sprite-play ${anim.frames / anim.fps}s steps(${anim.frames}) ${anim.loop ? 'infinite' : '1 forwards'}`;
  } else {
    el.style.backgroundSize = 'contain';
    el.style.backgroundPosition = 'center bottom';
  }
}

/** Full-bleed background layer for screens. */
export function backgroundEl(assetId: string): HTMLElement {
  const el = document.createElement('div');
  el.className = 'screen-bg';
  const url = assets.url(assetId);
  const set = (u: string) => { el.style.backgroundImage = `url(${u})`; };
  if (url) {
    set(url);
    const probe = new Image();
    probe.onerror = () => { assets.markBroken(assetId); set(placeholderUrl({ kind: 'background', id: assetId })); };
    probe.src = url;
  } else {
    set(placeholderUrl({ kind: 'background', id: assetId }));
  }
  return el;
}
