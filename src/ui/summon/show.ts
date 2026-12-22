import { game } from '../../core/game';
import { ELEMENT_COLORS } from '../../assets/placeholder';
import { assetIds, assets, bestTierAsset } from '../../assets/registry';
import type { SummonResult } from '../../systems/gacha';
import { gateOmens, omenFor, revealStyle, type Omen } from '../../systems/summonShow';
import { elementIcon, heroBustEl, heroSplashEl, itemStack, ornateButton, sigilEl } from '../components/common';
import { h } from '../dom';
import { motionOff, shake } from '../motion';
import { STAGE_W, stageEl, stageScale } from '../stage';
import { buildGate, gatePoints, loadImage, type Gate } from './gate';
import { Particles, type Shape } from './particles';

/**
 * The summoning ceremony: the sealed Gate of Legends charges up, its sigil changing colour with the
 * best result; the chains burst, the doors swing open and each unit steps out of the light.
 * Results are already rolled and saved before this runs, so it can be skipped or closed at any time.
 *
 * Only transform and opacity are animated, and nothing scales a big splash (see motion notes in
 * docs/CHANGELOG.md 0.3.6), so the web view composites instead of repainting.
 */
const OMEN_COLOR: Record<Omen, string> = { common: '#58e0c8', rare: '#ffc83d', mythic: '#ff4f7a' };
const ELEMENT_SHAPE: Record<string, Shape> = { fire: 'glow', water: 'bubble', earth: 'leaf', thunder: 'bolt', light: 'star', dark: 'wisp' };
const TAG: Record<SummonResult['outcome'], string> = { new: 'New!', upgrade: 'Tier up!', duplicate: '' };
const EASE = 'cubic-bezier(.2,.8,.2,1)';

export interface SummonShow { done: Promise<void>; dispose: () => void }

export function playSummon(results: SummonResult[], topTier: number): SummonShow {
  const still = motionOff();
  const H = stageEl().clientHeight || 760;
  const fx = new Particles(STAGE_W, H, Math.min(1.5, Math.max(1, stageScale() * (window.devicePixelRatio || 1))), !still);
  const flash = h('div.ss-flash');
  const unitLayer = h('div.ss-units');
  const hint = h('div.ss-hint');
  const live = h('div.sr-only', { 'aria-live': 'polite' });
  const skipBtn = h('button.ss-skip', { onclick: (e: Event) => { e.stopPropagation(); skip(); } }, 'Skip');
  const world = h('div.ss-world', null, unitLayer, fx.canvas);
  const el = h('div.summon-show', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Summoning', tabindex: '-1' }, world, flash, hint, skipBtn, live);

  /** `skipped`: every wait and animation ends at once. `closed`: the overlay is gone. */
  let skipped = still, closed = false;
  let wake = new Set<() => void>();
  let onTap: (() => void) | null = null;
  const running = new Set<Animation>();
  const flush = () => { const w = wake; wake = new Set(); w.forEach((f) => f()); };
  const finishAll = () => { for (const a of [...running]) a.finish(); };
  function skip() { skipped = true; finishAll(); fx.clear(); flush(); }

  /** Pause. With `tap`, a tap ends it early. */
  const wait = (ms: number, tap = false) => new Promise<void>((resolve) => {
    if (skipped || closed) { resolve(); return; }
    const end = () => { clearTimeout(t); wake.delete(end); if (onTap === end) onTap = null; resolve(); };
    const t = setTimeout(end, ms);
    wake.add(end);
    if (tap) onTap = end;
  });
  /** Wait for a tap, however long it takes. Skip does not pass it; closing does. */
  const forTap = () => new Promise<void>((resolve) => {
    if (closed) { resolve(); return; }
    onTap = () => { onTap = null; resolve(); };
    closers.push(resolve);
  });
  const closers: (() => void)[] = [];

  const anim = (node: HTMLElement, frames: Keyframe[], duration: number, easing = EASE, delay = 0): Animation => {
    const a = node.animate(frames, { duration: Math.max(1, duration), easing, delay, fill: 'both' });
    running.add(a);
    a.finished.then(() => running.delete(a), () => running.delete(a));
    if (skipped) a.finish();
    return a;
  };
  const jolt = (px: number, ms = 320) => { if (!skipped) shake(world, px, ms); };

  el.addEventListener('click', () => onTap?.());
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); skip(); }
    if ((e.key === 'Enter' || e.key === ' ') && e.target === el) { e.preventDefault(); onTap?.(); }
  });
  stageEl().append(el);
  el.focus({ preventScroll: true });
  if (!still) anim(el, [{ opacity: 0 }, { opacity: 1 }], 220);

  const splashUrl = (r: SummonResult) => assets.url(bestTierAsset(assetIds.heroSplash, r.heroId, r.tier));
  const colorOf = (r: SummonResult) => ELEMENT_COLORS[game.db.hero(r.heroId).element];

  // ---------------------------------------------------------------- act 1: the gate
  async function gateAct(gate: Gate) {
    const { seal: [sx, sy], chains } = gatePoints(STAGE_W, H);
    const omens = gateOmens(results.map((r) => r.tier), topTier);
    const last = omens[omens.length - 1];
    const glows = omens.map((o) => gate.glow(OMEN_COLOR[o]));
    world.prepend(gate.el);
    const pulse = glows[0].map((g) => g.animate([{ opacity: 0 }, { opacity: 0.45 }, { opacity: 0 }], { duration: 1800, iterations: Infinity }));
    hint.textContent = 'Tap to open the gate';
    hint.classList.add('on');
    await wait(3500, true);
    pulse.forEach((p) => p.cancel());
    hint.classList.remove('on');
    if (skipped || closed) return;

    // Charge: the sigil lights up and steps through its colours.
    anim(gate.el, [{ transform: 'scale(1)' }, { transform: 'scale(1.07)' }], 900 * omens.length + 700, 'ease-in');
    for (let i = 0; i < omens.length; i++) {
      const color = OMEN_COLOR[omens[i]];
      el.style.setProperty('--omen', color);
      el.dataset.omen = omens[i];
      if (i) { fx.ring(sx, sy, color, 330, 0.8, 16); fx.burst(sx, sy, color, 26, 420, 'star'); jolt(4 + i * 3); glows[i - 1].forEach((g) => anim(g, [{ opacity: 1 }, { opacity: 0 }], 260)); }
      glows[i].forEach((g) => anim(g, [{ opacity: 0 }, { opacity: 1 }], i ? 180 : 700));
      fx.gather(sx, sy, color, 30, 850);
      anim(gate.seam, [{ opacity: i * 0.3 }, { opacity: (i + 1) * 0.3 }], 700);
      anim(gate.chains, Array.from({ length: 13 }, (_, k) => ({ transform: k === 0 || k === 12 ? 'none' : `translate(${(k % 2 ? 1 : -1) * (1.5 + i)}px, ${(k % 3) - 1}px)` })), 800, 'linear');
      await wait(850);
      if (skipped || closed) return;
    }

    // The chains burst.
    for (const [a, b] of chains) fx.shatter(a, b, 13);
    fx.burst(sx, sy, OMEN_COLOR[last], 34, 620);
    fx.ring(sx, sy, '#ffffff', 300, 0.6, 14);
    jolt(9, 380);
    anim(gate.chains, [{ opacity: 1 }, { opacity: 0 }], 90, 'linear');
    await wait(260);
    if (skipped || closed) return;

    // The doors swing inwards and light pours out.
    const swing = 'cubic-bezier(.55,.05,.35,1)';
    anim(gate.seam, [{ opacity: 1 }, { opacity: 0 }], 260);
    anim(gate.left, [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(82deg)' }], 1100, swing);
    anim(gate.right, [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-82deg)' }], 1100, swing);
    for (const n of [gate.spill, gate.mist]) anim(n, [{ opacity: 0 }, { opacity: 1 }], 900, 'ease-in');
    await wait(480);
    if (skipped || closed) return;
    if (results.length > 1) fx.souls(sx, sy + 40, results.map((r) => OMEN_COLOR[omenFor(r.tier, topTier)]));
    else fx.burst(sx, sy, OMEN_COLOR[last], 30, 480, 'star');
    await wait(results.length > 1 ? 760 : 420);
    if (skipped || closed) return;

    // Through the gate.
    anim(gate.el, [{ transform: 'scale(1.07)' }, { transform: 'scale(2.3)' }], 520, 'cubic-bezier(.6,0,.9,.4)');
    anim(flash, [{ opacity: 0 }, { opacity: 1 }], 420, 'ease-in', 100);
    await wait(530);
  }

  // ---------------------------------------------------------------- act 2: the units
  function unitScene(r: SummonResult, index: number) {
    const def = game.db.hero(r.heroId);
    const color = colorOf(r);
    const omen = omenFor(r.tier, topTier);
    const bg = assets.url(`bg.starter.${def.element}`);
    const banner = assets.url('ui.loading.name_banner');
    const starArt = assets.url('ui.loading.star');
    const height = Math.min(560, H * 0.62);
    const art = h('div.ss-art', { style: { height: `${height}px` } }, heroSplashEl(r.heroId, r.tier, height));
    const silhouette = h('div.ss-silhouette');
    art.append(silhouette);
    const stars = Array.from({ length: r.tier }, () => h('span.ss-star', { class: starArt ? 'art' : '' }, starArt ? '' : '★'));
    const plate = h('div.ss-plate', { class: banner ? 'art' : '' }, h('div.ss-name', null, def.name), h('div.ss-title', null, def.epithet), h('div.ss-el', null, elementIcon(def.element, 26)));
    const tag = TAG[r.outcome] ? h('div.ss-tag', { class: r.outcome }, TAG[r.outcome]) : null;
    const extra = r.outcome === 'duplicate' ? h('div.ss-dupe', null, h('span', null, 'Duplicate'), ...r.converted.map((c) => itemStack(c))) : null;
    const rays = h('div.ss-rays');
    const node = h('div.ss-unit', {
      class: `${omen} ${bg ? 'has-bg' : ''}`,
      style: { '--el': color, '--omen': OMEN_COLOR[omen], ...(bg ? { '--bg': `url("${bg}")` } : {}), ...(banner ? { '--banner': `url("${banner}")` } : {}), ...(starArt ? { '--star': `url("${starArt}")` } : {}) } as unknown as CSSStyleDeclaration,
    },
      h('div.ss-backdrop'), rays, sigilEl('ss-sigil'), art,
      h('div.ss-info', null, h('div.ss-stars', { 'aria-label': `Tier ${r.tier}` }, ...stars), plate, extra),
      tag, results.length > 1 ? h('div.ss-count', null, `${index + 1} / ${results.length}`) : null);
    return { node, art, silhouette, stars, plate, tag, extra, rays, color, omen, def };
  }

  /** White cut-out of a splash, drawn once per unit art while the gate charges; only its opacity changes later. */
  const cutouts = new Map<string, Promise<HTMLCanvasElement | null>>();
  function cutout(r: SummonResult): Promise<HTMLCanvasElement | null> {
    const url = splashUrl(r);
    if (!url) return Promise.resolve(null);
    let made = cutouts.get(url);
    if (!made) {
      made = loadImage(url).then((img) => {
        if (!img) return null;
        const c = document.createElement('canvas');
        c.width = 384; c.height = Math.round((384 * img.naturalHeight) / img.naturalWidth);
        const g = c.getContext('2d')!;
        g.drawImage(img, 0, 0, c.width, c.height);
        g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
        return c;
      });
      cutouts.set(url, made);
    }
    return made;
  }

  async function reveal(r: SummonResult, index: number) {
    const style = revealStyle(r, results.length, topTier);
    const full = style === 'full';
    const u = unitScene(r, index);
    const white = still ? null : await cutout(r);
    if (white) u.silhouette.append(white);
    if (closed || (skipped && results.length > 1)) return;
    fx.clear();
    const before = [...unitLayer.children];
    unitLayer.append(u.node);
    before.forEach((n) => n.remove());
    world.querySelector('.ss-scene')?.remove();
    live.textContent = `${u.def.name}, ${u.def.epithet}, tier ${r.tier}${r.outcome === 'new' ? ', new unit' : ''}`;

    const cx = STAGE_W / 2, cy = H * 0.4;
    const mythic = u.omen === 'mythic';
    if (full) {
      // Step out of the light as a silhouette, then take colour.
      anim(flash, [{ opacity: 1 }, { opacity: 0 }], 520, 'ease-out');
      anim(u.art, [{ transform: 'translateY(26px)' }, { transform: 'none' }], 900);
      anim(u.rays, [{ opacity: 0 }, { opacity: mythic ? 0.95 : 0.55 }], 700);
      [...u.stars, u.plate, u.tag, u.extra].forEach((n) => { if (n) n.style.opacity = '0'; });
      fx.gather(cx, cy, u.color, 24, 600);
      await wait(mythic ? 950 : 650, true);
      if (closed) return;
      fx.ring(cx, cy, u.color, 300, 0.7, 14);
      fx.burst(cx, cy, u.color, mythic ? 44 : 26, 560, ELEMENT_SHAPE[u.def.element]);
      if (mythic) { fx.ring(cx, cy, '#ffd36b', 420, 1, 20); jolt(8, 420); fx.rain('#ffd36b'); }
      fx.element(u.def.element, u.color, true);
      anim(u.silhouette, [{ opacity: 1 }, { opacity: 0 }], 520, 'ease-out');
    } else {
      anim(flash, [{ opacity: index ? 0.45 : 1 }, { opacity: 0 }], 260, 'ease-out');
      anim(u.art, [{ transform: 'translateX(46px)' }, { transform: 'none' }], 320);
      anim(u.silhouette, [{ opacity: 1 }, { opacity: 0 }], 300, 'ease-out', 60);
      fx.element(u.def.element, u.color, false);
    }
    [u.plate, u.extra].forEach((n) => { if (n) { n.style.opacity = ''; anim(n, [{ opacity: 0, transform: 'translateX(-40px)' }, { opacity: 1, transform: 'none' }], full ? 380 : 220); } });
    await wait(full ? 260 : 80);
    for (const s of u.stars) {
      if (closed) return;
      s.style.opacity = '';
      anim(s, [{ opacity: 0, transform: 'scale(2.6) rotate(-40deg)' }, { opacity: 1, transform: 'none' }], full ? 240 : 140, 'cubic-bezier(.5,0,.8,.5)');
      if (full) { await wait(230); if (!skipped) { const i = u.stars.indexOf(s); fx.burst(cx + (i - (u.stars.length - 1) / 2) * 38, H - 212, '#ffd36b', 9, 220, 'star'); jolt(3, 140); } }
    }
    if (u.tag) { u.tag.style.opacity = ''; anim(u.tag, [{ opacity: 0, transform: 'scale(1.8) rotate(-8deg)' }, { opacity: 1, transform: 'rotate(-8deg)' }], 240, 'cubic-bezier(.3,1.5,.6,1)'); }
  }

  // ---------------------------------------------------------------- act 3: everyone at once
  async function summary() {
    fx.clear();
    world.querySelector('.ss-scene')?.remove();
    unitLayer.replaceChildren();
    anim(flash, [{ opacity: 0 }, { opacity: 0 }], 1);
    skipBtn.hidden = true;
    const starArt = assets.url('ui.loading.star');
    const cards = results.map((r) => {
      const def = game.db.hero(r.heroId);
      const omen = omenFor(r.tier, topTier);
      return h('div.ss-card', { class: omen, style: { '--el': colorOf(r), '--omen': OMEN_COLOR[omen], ...(starArt ? { '--star': `url("${starArt}")` } : {}) } as unknown as CSSStyleDeclaration },
        h('div.ss-card-art', null, heroBustEl(r.heroId, r.tier), h('div.ss-card-el', null, elementIcon(def.element, 16)),
          TAG[r.outcome] ? h('div.ss-card-tag', { class: r.outcome }, TAG[r.outcome]) : null,
          h('div.ss-card-stars', { 'aria-label': `Tier ${r.tier}` }, ...Array.from({ length: r.tier }, () => h('span.ss-star', { class: starArt ? 'art' : '' }, starArt ? '' : '★')))),
        h('div.ss-card-name', null, def.name),
        r.converted.length ? h('div.ss-card-conv', null, ...r.converted.map((c) => itemStack(c))) : null);
    });
    const joined = results.filter((r) => r.outcome === 'new').length, up = results.filter((r) => r.outcome === 'upgrade').length;
    const text = [joined ? `${joined} new unit${joined > 1 ? 's' : ''}` : '', up ? `${up} tier up${up > 1 ? 's' : ''}` : ''].filter(Boolean).join(' · ') || 'Duplicates became evolution materials';
    const ok = ornateButton('Continue', (e) => { e.stopPropagation(); onTap?.(); }, 'gold', 'ss-ok');
    const board = h('div.ss-board', null, sigilEl('ss-sigil'), h('h2.ss-board-title', null, 'Summoned'), h('p.ss-board-sub', null, text), h('div.ss-grid', null, ...cards), ok);
    unitLayer.append(board);
    live.textContent = text;
    if (!still) cards.forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: i * 45, easing: EASE, fill: 'backwards' }));
    el.focus({ preventScroll: true }); // Enter continues
    await forTap();
  }

  async function run() {
    if (!still) {
      // Decode the art while the gate charges, so no reveal waits for it.
      void (async () => {
        for (const r of results) {
          if (closed || skipped) return;
          await Promise.all([cutout(r), loadImage(assets.url(`bg.starter.${game.db.hero(r.heroId).element}`))]);
        }
      })();
      const gate = await buildGate();
      if (closed) return;
      if (!skipped) await gateAct(gate);
    }
    if (closed) return;
    if (results.length === 1) {
      await reveal(results[0], 0);
      if (closed) return;
      skipBtn.hidden = true;
      hint.textContent = 'Tap to continue';
      hint.classList.add('on');
      await forTap();
      return;
    }
    for (let i = 0; i < results.length && !skipped && !closed; i++) {
      await reveal(results[i], i);
      // Hold on the unit; a tap moves on.
      await wait(revealStyle(results[i], results.length, topTier) === 'full' ? 2200 : 850, true);
      finishAll();
    }
    if (!closed) await summary();
  }

  function dispose() {
    if (closed) return;
    closed = true;
    flush();
    closers.forEach((f) => f());
    fx.dispose();
    if (still) { el.remove(); return; }
    el.style.pointerEvents = 'none';
    el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' });
    setTimeout(() => el.remove(), 220);
  }

  const done = run().catch((err) => { console.error('[summon] show failed', err); }).then(dispose);
  return { done, dispose };
}
