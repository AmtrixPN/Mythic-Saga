import { backButton, compactButton } from './kit';
import { stageEl } from '../stage';
import { currentEnergy, maxEnergy, nextEnergyIn } from '../../systems/energy';
import { game } from '../../core/game';
import { assetIds, assets, bestTierAsset } from '../../assets/registry';
import { backgroundEl, spriteEl } from '../../assets/sprite';
import { ELEMENT_COLORS } from '../../assets/placeholder';
import { soulConfig } from '../../data/content';
import { isRecruitId } from '../../data/recruits';
import type { Element, ItemStack, StatKey } from '../../data/types';
import type { OwnedHero } from '../../systems/player';
import { fmt, h } from '../dom';
import { motionOff } from '../motion';

export function elementIcon(el: Element, size = 18): HTMLElement {
  return spriteEl(assetIds.element(el), { kind: 'icon', label: el[0].toUpperCase(), color: ELEMENT_COLORS[el], shape: 'circle' }, { height: size, className: 'icon', alt: el });
}

export function currencyIcon(c: 'gems' | 'gold' | 'orbs', size = 18): HTMLElement {
  if (c === 'orbs') return spriteEl(assetIds.currency(c), { kind: 'icon', label: '', color: '#b98cff', shape: 'circle' }, { height: size, className: 'icon', alt: 'soul orbs' });
  return spriteEl(assetIds.currency(c), c === 'gems' ? { kind: 'icon', label: '', color: '#36d6b0', shape: 'gem' } : { kind: 'icon', label: 'G', color: '#e8c24a', shape: 'coin' }, { height: size, className: 'icon', alt: c });
}

/** Placeholder colour and letter for village resources until their icons are delivered. */
const RESOURCE_LOOK: Record<string, [string, string]> = {
  wood: ['#a0703a', 'W'], stone: ['#a8a8a8', 'S'], iron_ore: ['#7f93a8', 'I'], leather: ['#c9915a', 'L'], herbs: ['#6fcf5a', 'H'], crystal: ['#58e0e8', 'C'],
};

export function itemIcon(itemId: string, size = 28): HTMLElement {
  const item = game.db.items.get(itemId);
  if (item?.soul) return soulIcon(itemId, size);
  const res = RESOURCE_LOOK[itemId];
  const color = res?.[0] ?? (item?.element ? ELEMENT_COLORS[item.element] : item?.id === 'mythic_core' ? '#ff5ad1' : item?.id === 'saga_crystal' ? '#7fe3ff' : '#d8c38a');
  return spriteEl(assetIds.item(itemId), { kind: 'icon', label: res?.[1] ?? item?.name[0] ?? '?', color, shape: res ? 'circle' : item?.kind === 'consumable' ? 'square' : 'gem' }, { height: size, className: 'icon', alt: item?.name ?? itemId });
}

export function itemStack(stack: ItemStack, have?: number): HTMLElement {
  const item = game.db.items.get(stack.itemId);
  const short = have !== undefined && have < stack.qty;
  return h('div.item-stack', { title: item?.name ?? stack.itemId, class: short ? 'short' : '' },
    itemIcon(stack.itemId),
    h('span.qty', null, have !== undefined ? `${fmt(have)}/${fmt(stack.qty)}` : `×${fmt(stack.qty)}`));
}

/** Crisp vector stat glyphs until ChatGPT's HD `icon.stat.*` set lands. */
const STAT_GLYPH: Record<StatKey, string> = {
  hp: '<path d="M12 21s-7.5-4.6-9.3-9.4C1.4 8 3.6 4.5 7.1 4.5c2 0 3.6 1.1 4.9 2.9 1.3-1.8 2.9-2.9 4.9-2.9 3.5 0 5.7 3.5 4.4 7.1C19.5 16.4 12 21 12 21z"/>',
  atk: '<path d="M19.5 3l1.5 1.5-9.8 9.8 1.6 1.6-1.4 1.4-1.6-1.6L6 19.5l-1.5-1.5 3.8-3.8-1.6-1.6 1.4-1.4 1.6 1.6L19.5 3z"/><path d="M4 17l3 3-2 1-2-2z"/>',
  def: '<path d="M12 2l8 3v6c0 5-3.4 9.2-8 11-4.6-1.8-8-6-8-11V5l8-3z"/>',
  rec: '<path d="M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z"/>',
};
export const STAT_LABEL: Record<StatKey, string> = { hp: 'HP', atk: 'ATK', def: 'DEF', rec: 'REC' };

export function statIcon(stat: StatKey, size = 22): HTMLElement {
  const id = `icon.stat.${stat}`;
  if (assets.url(id)) return spriteEl(id, { kind: 'icon', label: STAT_LABEL[stat], color: '#f3d98a' }, { height: size, className: 'icon', alt: '' });
  const s = h('span.stat-glyph', { class: stat, 'aria-hidden': 'true' });
  s.innerHTML = `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" fill="currentColor">${STAT_GLYPH[stat]}</svg>`;
  return s;
}

export function tierStars(tier: number, max = 8): HTMLElement {
  return h('div.tier-stars', { 'aria-label': `Tier ${tier} of ${max}` }, ...Array.from({ length: max }, (_, i) => h('span', { class: i < tier ? 'on' : 'off' }, '★')));
}

export function heroPortrait(heroId: string, tier: number, size = 64, exact = false): HTMLElement {
  // An enemy that joined shows its battle sprite until its portrait is delivered.
  const recruitArt = isRecruitId(heroId) && !assets.url(assetIds.heroPortrait(heroId, tier)) ? assetIds.heroIdle(heroId, tier) : null;
  return spriteEl(recruitArt ?? (exact ? assetIds.heroPortrait(heroId, tier) : bestTierAsset(assetIds.heroPortrait, heroId, tier)), { kind: 'hero', heroId, tier, pose: 'portrait' }, { height: size, className: 'portrait' });
}

export function heroIdleSprite(heroId: string, tier: number, size = 96): HTMLElement {
  return spriteEl(bestTierAsset(assetIds.heroIdle, heroId, tier), { kind: 'hero', heroId, tier }, { height: size, className: 'unit-sprite' });
}

/** Tall card with a zoomed bust of the unit's splash art, stars and name at the foot. Used for the team. */
export function unitPillar(o: Pick<OwnedHero, 'heroId' | 'tier'>, opts: { onClick: () => void; label?: string; leader?: boolean; tag?: string }): HTMLElement {
  const def = game.db.hero(o.heroId);
  return h('button.team-pillar', {
    class: opts.leader ? 'leader' : '', style: { '--el': ELEMENT_COLORS[def.element] } as unknown as CSSStyleDeclaration,
    onclick: opts.onClick, 'aria-label': opts.label ?? `${def.name}${opts.leader ? ', leader' : ''}`,
  },
    heroBustEl(o.heroId, o.tier),
    h('span.tc-el', null, elementIcon(def.element, 18)),
    h('span.tc-foot', null,
      opts.tag ? h('span.tc-tag', null, opts.tag) : null,
      h('span.tc-stars', { 'aria-label': `Tier ${o.tier}` }, '★'.repeat(o.tier)),
      h('b.tc-name', null, def.name)));
}

/** An empty team place. */
export function emptyPillar(onClick?: () => void): HTMLElement {
  return h('button.team-pillar.empty', { onclick: onClick, disabled: !onClick, 'aria-label': 'Empty team place' }, h('span', null, '+'));
}

/** Live currency readout that updates on every game change. `full` writes 2,547,830 instead of 2.5M. */
export function currencyBar(full = false): { el: HTMLElement; dispose: () => void } {
  const gems = h('span.amount');
  const gold = h('span.amount');
  const render = () => { const text = (n: number) => (full ? Math.floor(n).toLocaleString('en-US') : fmt(n)); gems.textContent = text(game.player.currencies.gems); gold.textContent = text(game.player.currencies.gold); };
  render();
  const off = game.events.on('change', render);
  return { el: h('div.currencies', null, h('div.currency', null, currencyIcon('gems'), gems), h('div.currency', null, currencyIcon('gold'), gold)), dispose: off };
}

/** Energy icon: registry art when delivered, a teal bolt placeholder until then. */
export function energyIcon(size = 18): HTMLElement {
  return spriteEl('icon.energy', { kind: 'icon', label: '⚡', color: '#58e0c8' }, { height: size, className: 'icon', alt: 'energy' });
}

/** Live energy readout with a refill countdown. */
export function energyChip(): { el: HTMLElement; dispose: () => void } {
  const amount = h('span.amount');
  const timer = h('span.energy-timer');
  const meter = h('span.energy-fill');
  const render = () => {
    const now = Date.now();
    const cur = currentEnergy(game.player, now), max = maxEnergy(game.player);
    amount.textContent = `${cur}/${max}`;
    meter.style.width = `${Math.min(100, (cur / Math.max(1, max)) * 100)}%`;
    const ms = nextEnergyIn(game.player, now);
    timer.textContent = ms ? `${Math.floor(ms / 60000)}:${String(Math.floor((ms % 60000) / 1000)).padStart(2, '0')}` : 'Full';
  };
  render();
  const off = game.events.on('change', render);
  const id = setInterval(render, 1000);
  return { el: h('div.currency.energy', null, energyIcon(22), h('span.energy-stack', null, amount, timer), h('span.energy-meter', { 'aria-hidden': 'true' }, meter)), dispose: () => { off(); clearInterval(id); } };
}

export function topBar(title: string, back?: () => void): { el: HTMLElement; dispose: () => void } {
  const cur = currencyBar();
  const el = h('header.topbar', null,
    back ? backButton(back) : h('span.spacer'),
    h('h1.title', { class: title.length > 9 ? 'long' : '' }, title),
    cur.el);
  return { el, dispose: cur.dispose };
}

export function statBar(value: number, max: number, cls: string): HTMLElement {
  const fill = h('div.fill');
  fill.style.width = `${Math.max(0, Math.min(100, (value / Math.max(1, max)) * 100))}%`;
  return h('div.bar', { class: cls }, fill);
}

export function modal(content: HTMLElement, opts: { onClose?: () => void; dismissable?: boolean; art?: string; className?: string; closeX?: boolean } = {}): { close: () => void } {
  const backdrop = h('div.modal-backdrop', { class: opts.className ?? '' });
  // Optional full-screen painted scene behind the dialog (e.g. bg.prep for mission prep).
  if (opts.art && assets.url(opts.art)) { const bg = backgroundEl(opts.art); bg.classList.add('modal-art'); backdrop.append(bg); }
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    opts.onClose?.();
    if (motionOff()) { backdrop.remove(); return; }
    backdrop.classList.add('closing');
    backdrop.addEventListener('animationend', (e) => { if (e.target === backdrop) backdrop.remove(); });
    setTimeout(() => backdrop.remove(), 260); // safety net
  };
  if (opts.dismissable !== false) backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
  // closeX: a close control that stays in the corner of long, scrolling dialogs.
  backdrop.append(h('div.modal.panel', { class: opts.closeX ? 'has-x' : '' }, opts.closeX ? h('div.modal-x', null, compactButton('square', '✕', 'Close', close)) : null, content));
  stageEl().append(backdrop);
  return { close };
}

/** In-game yes/no dialog (native confirm() is blocked in some web views and app wrappers). */
export function confirmDialog(text: string, yes: string, onYes: () => void, yesClass = 'danger') {
  const m = modal(h('div.result', null, h('p', null, text),
    h('div.row.center', null,
      h('button.btn', { onclick: () => m.close() }, 'Cancel'),
      h('button.btn', { class: yesClass, onclick: () => { m.close(); onYes(); } }, yes))));
}

export function initToasts() {
  const host = h('div.toast-host', { 'aria-live': 'polite' });
  stageEl().append(host);
  game.events.on('toast', ({ text, kind }) => {
    const t = h('div.toast', { class: kind ?? 'info' }, text);
    host.append(t);
    setTimeout(() => t.classList.add('out'), 2200);
    setTimeout(() => t.remove(), 2700);
  });
}

/** Splash art; falls back to the nearest lower tier's art unless `exact` (evolution previews). */
/**
 * Zoomed bust of a unit's splash art, centred on the face (the registry entry's `focus`).
 * Fills its parent. Falls back to the pixel portrait when the splash is not delivered.
 *
 * Cards show a sixth of the painting's width, so they load a strip around the face instead of decoding
 * the whole painting. Pass `wide` where the CSS zoom (--z) is under 3.2, because the strip would run out.
 */
export function heroBustEl(heroId: string, tier: number, wide = false): HTMLElement {
  const id = bestTierAsset(assetIds.heroSplash, heroId, tier);
  const url = assets.url(id);
  const wrap = h('div.bust');
  const fallback = () => wrap.replaceChildren(h('div.bust-fallback', null, heroPortrait(heroId, tier, 96)));
  if (!url) { fallback(); return wrap; }
  const e = assets.get(id)!;
  const f = e.focus ?? { x: 50, y: 14 };
  wrap.style.setProperty('--fx', String(f.x / 100));
  wrap.style.setProperty('--fy', String(f.y / 100));
  wrap.style.setProperty('--ar', String(e.height / e.width));
  const strip = wide ? null : assets.bust(id);
  const img = h('img', { src: strip?.url ?? url, alt: '', draggable: false, decoding: 'async' });
  img.onerror = () => { assets.markBroken(id); fallback(); };
  if (strip) {
    // The box keeps the size of the full painting, so the CSS that places it is the same either way.
    img.style.cssText = `position:absolute;top:0;height:100%;max-width:none;left:${strip.x * 100}%;width:${strip.w * 100}%`;
    wrap.append(h('div.bust-img', { style: { aspectRatio: `${e.width} / ${e.height}` } }, img));
  } else {
    img.className = 'bust-img';
    wrap.append(img);
  }
  return wrap;
}

export function heroSplashEl(heroId: string, tier: number, height: number, exact = false): HTMLElement {
  return spriteEl(exact ? assetIds.heroSplash(heroId, tier) : bestTierAsset(assetIds.heroSplash, heroId, tier), { kind: 'splash', heroId, tier }, { height, className: 'splash' });
}

/**
 * Faded decorative sigil (a magic circle) drawn behind UI: battle lower panel, loading screen,
 * pop-ups. Uses ChatGPT's `ui.sigil` art when delivered, otherwise a vector circle.
 */
export function sigilEl(className = ''): HTMLElement {
  const url = assets.url('ui.sigil');
  const el = h('div.sigil', { class: className, 'aria-hidden': 'true' });
  if (url) { el.style.backgroundImage = `url(${url})`; el.classList.add('art'); return el; }
  const ticks = Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2, r1 = 88, r2 = i % 4 ? 84 : 80;
    return `<line x1="${(100 + Math.cos(a) * r1).toFixed(1)}" y1="${(100 + Math.sin(a) * r1).toFixed(1)}" x2="${(100 + Math.cos(a) * r2).toFixed(1)}" y2="${(100 + Math.sin(a) * r2).toFixed(1)}"/>`;
  }).join('');
  const glyphs = Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * Math.PI * 2 - Math.PI / 2, x = 100 + Math.cos(a) * 66, y = 100 + Math.sin(a) * 66;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9"/><path d="M${(x - 4).toFixed(1)} ${(y + 3).toFixed(1)} L${x.toFixed(1)} ${(y - 5).toFixed(1)} L${(x + 4).toFixed(1)} ${(y + 3).toFixed(1)}"/>`;
  }).join('');
  el.innerHTML = `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="currentColor" stroke-width="1.2">
    <circle cx="100" cy="100" r="96"/><circle cx="100" cy="100" r="90" stroke-dasharray="2 3"/><g>${ticks}</g>
    <circle cx="100" cy="100" r="76"/><g class="sg-spin">${glyphs}</g>
    <path d="M100 40 L152 130 L48 130 Z M100 160 L48 70 L152 70 Z"/><circle cx="100" cy="100" r="40"/><circle cx="100" cy="100" r="22" stroke-dasharray="4 3"/>
    <path d="M100 82 L104 96 L118 100 L104 104 L100 118 L96 104 L82 100 L96 96 Z" fill="currentColor" fill-opacity="0.5"/></g></svg>`;
  return el;
}

/**
 * Wide call-to-action button (title START, starter choice, summon results) in the teal and gold kit,
 * with a light sweep. Crimson is the danger variant.
 */
export function ornateButton(label: string, onclick: (e: Event) => void, variant: 'gold' | 'teal' | 'crimson' = 'gold', className = ''): HTMLButtonElement {
  return h('button.ornate-btn', { class: `${variant} ${className}`, onclick, type: 'button' },
    h('span.ob-label', null, label), h('span.ob-sheen', { 'aria-hidden': 'true' })) as HTMLButtonElement;
}

/**
 * Soul stone icon: ChatGPT's `icon.soul.<element>.<size>` art when delivered, otherwise a crisp
 * faceted gem drawn in SVG in the element colour. Cracked stones get a crack overlay, radiant ones
 * a glow and a trait pip. Bigger sizes get more facets.
 */
let soulGradId = 0;
export function soulIcon(itemId: string, size = 28): HTMLElement {
  const it = game.db.item(itemId);
  const s = it.soul!;
  const color = soulConfig.elements[s.element].color;
  const wrap = h('span.soul-icon', { class: `q-${s.quality} t${s.tier}`, style: { '--soul': color, width: `${size}px`, height: `${size}px` } as unknown as CSSStyleDeclaration, title: it.name });
  const art = assets.url(assetIds.soul(s.element, s.tier));
  if (art) wrap.append(spriteEl(assetIds.soul(s.element, s.tier), { kind: 'icon', label: '', color, shape: 'gem' }, { height: size, className: 'icon', alt: it.name }));
  else {
    const gid = `sg${++soulGradId}`;
    const pts = [[16, 2], [27, 10], [24, 26], [16, 31], [8, 26], [5, 10]];
    const facets = s.tier >= 3 ? '<path d="M16 2 L16 31 M5 10 L27 10 M8 26 L24 26" stroke="#ffffff55" stroke-width="0.8"/>' : '<path d="M16 2 L16 31" stroke="#ffffff44" stroke-width="0.8"/>';
    wrap.innerHTML = `<svg viewBox="0 0 32 33" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.85"/><stop offset="0.35" stop-color="${color}"/><stop offset="1" stop-color="#000" stop-opacity="0.55"/></linearGradient></defs><polygon points="${pts.map((p) => p.join(',')).join(' ')}" fill="${color}"/><polygon points="${pts.map((p) => p.join(',')).join(' ')}" fill="url(#${gid})" opacity="0.75" stroke="#1a1206" stroke-width="1.4" stroke-linejoin="round"/>${facets}<path d="M10 8 L15 5 L13 12 Z" fill="#fff" opacity="0.8"/></svg>`;
  }
  if (s.quality === 'cracked') wrap.append(h('span.soul-crack', { 'aria-hidden': 'true' }));
  if (s.trait) wrap.append(h('span.soul-trait', null, s.trait === 'hp' ? 'HP' : s.trait === 'atk' ? 'AT' : s.trait === 'def' ? 'DF' : 'RC'));
  return wrap;
}

/** Painted scene in the unit's element (`bg.starter.<element>`) that settles from a slight zoom. */
export function elementScene(el: Element): HTMLElement {
  const url = assets.url(`bg.starter.${el}`);
  return h('div.el-scene', { style: { '--el': ELEMENT_COLORS[el], ...(url ? { backgroundImage: `url("${url}")` } : {}) } as unknown as CSSStyleDeclaration });
}

/** Menu backdrop: the HD painting when delivered (settling from a slight zoom), otherwise `fallback`. */
export function menuScene(hdId: string, fallback: string): HTMLElement {
  if (!assets.url(hdId)) return backgroundEl(fallback);
  const bg = backgroundEl(hdId);
  bg.classList.add('hd-scene');
  return bg;
}
