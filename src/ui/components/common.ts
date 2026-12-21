import { stageEl } from '../stage';
import { currentEnergy, maxEnergy, nextEnergyIn } from '../../systems/energy';
import { game } from '../../core/game';
import { assetIds, assets, bestTierAsset } from '../../assets/registry';
import { spriteEl } from '../../assets/sprite';
import { ELEMENT_COLORS } from '../../assets/placeholder';
import type { Element, ItemStack } from '../../data/types';
import type { OwnedHero } from '../../systems/player';
import { fmt, h } from '../dom';

export function elementIcon(el: Element, size = 18): HTMLElement {
  return spriteEl(assetIds.element(el), { kind: 'icon', label: el[0].toUpperCase(), color: ELEMENT_COLORS[el], shape: 'circle' }, { height: size, className: 'icon', alt: el });
}

export function currencyIcon(c: 'gems' | 'gold', size = 18): HTMLElement {
  return spriteEl(assetIds.currency(c), c === 'gems' ? { kind: 'icon', label: '', color: '#36d6b0', shape: 'gem' } : { kind: 'icon', label: 'G', color: '#e8c24a', shape: 'coin' }, { height: size, className: 'icon', alt: c });
}

/** Placeholder colour and letter for village resources until their icons are delivered. */
const RESOURCE_LOOK: Record<string, [string, string]> = {
  wood: ['#a0703a', 'W'], stone: ['#a8a8a8', 'S'], iron_ore: ['#7f93a8', 'I'], leather: ['#c9915a', 'L'], herbs: ['#6fcf5a', 'H'], crystal: ['#58e0e8', 'C'],
};

export function itemIcon(itemId: string, size = 28): HTMLElement {
  const item = game.db.items.get(itemId);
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

export function tierStars(tier: number, max = 8): HTMLElement {
  return h('div.tier-stars', { 'aria-label': `Tier ${tier} of ${max}` }, ...Array.from({ length: max }, (_, i) => h('span', { class: i < tier ? 'on' : 'off' }, '★')));
}

export function heroPortrait(heroId: string, tier: number, size = 64, exact = false): HTMLElement {
  return spriteEl(exact ? assetIds.heroPortrait(heroId, tier) : bestTierAsset(assetIds.heroPortrait, heroId, tier), { kind: 'hero', heroId, tier, pose: 'portrait' }, { height: size, className: 'portrait' });
}

export function heroIdleSprite(heroId: string, tier: number, size = 96): HTMLElement {
  return spriteEl(bestTierAsset(assetIds.heroIdle, heroId, tier), { kind: 'hero', heroId, tier }, { height: size, className: 'unit-sprite' });
}

/** Square hero tile used in collection, team and summon results. */
export function heroTile(owned: Pick<OwnedHero, 'heroId' | 'tier' | 'level'> | { heroId: string; tier: number; level?: number }, opts: { onClick?: () => void; badge?: string; dim?: boolean; selected?: boolean } = {}): HTMLElement {
  const def = game.db.hero(owned.heroId);
  return h('button.hero-tile', {
    class: [`el-${def.element}`, opts.dim ? 'dim' : '', opts.selected ? 'selected' : ''].join(' '),
    onclick: opts.onClick, disabled: !opts.onClick,
    style: { '--el': ELEMENT_COLORS[def.element] } as unknown as CSSStyleDeclaration,
  },
    h('div.tile-art', null, heroPortrait(owned.heroId, owned.tier, 72)),
    h('div.tile-el', null, elementIcon(def.element, 16)),
    opts.badge ? h('div.tile-badge', null, opts.badge) : null,
    h('div.tile-name', null, def.name),
    h('div.tile-meta', null, `T${owned.tier}`, owned.level ? ` · Lv ${owned.level}` : ''),
  );
}

/** Live currency readout that updates on every game change. */
export function currencyBar(): { el: HTMLElement; dispose: () => void } {
  const gems = h('span.amount');
  const gold = h('span.amount');
  const render = () => { gems.textContent = fmt(game.player.currencies.gems); gold.textContent = fmt(game.player.currencies.gold); };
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
  const render = () => {
    const now = Date.now();
    amount.textContent = `${currentEnergy(game.player, now)}/${maxEnergy(game.player)}`;
    const ms = nextEnergyIn(game.player, now);
    timer.textContent = ms ? `${Math.floor(ms / 60000)}:${String(Math.floor((ms % 60000) / 1000)).padStart(2, '0')}` : 'Full';
  };
  render();
  const off = game.events.on('change', render);
  const id = setInterval(render, 1000);
  return { el: h('div.currency.energy', null, energyIcon(22), h('span.energy-stack', null, amount, timer)), dispose: () => { off(); clearInterval(id); } };
}

export function topBar(title: string, back?: () => void): { el: HTMLElement; dispose: () => void } {
  const cur = currencyBar();
  const el = h('header.topbar', null,
    back ? h('button.btn.btn-icon.back', { onclick: back, 'aria-label': 'Back' }, '‹') : h('span.spacer'),
    h('h1.title', null, title),
    cur.el);
  return { el, dispose: cur.dispose };
}

export function statBar(value: number, max: number, cls: string): HTMLElement {
  const fill = h('div.fill');
  fill.style.width = `${Math.max(0, Math.min(100, (value / Math.max(1, max)) * 100))}%`;
  return h('div.bar', { class: cls }, fill);
}

export function modal(content: HTMLElement, opts: { onClose?: () => void; dismissable?: boolean } = {}): { close: () => void } {
  const backdrop = h('div.modal-backdrop');
  const close = () => { backdrop.remove(); opts.onClose?.(); };
  if (opts.dismissable !== false) backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
  backdrop.append(h('div.modal.panel', null, content));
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
 */
export function heroBustEl(heroId: string, tier: number): HTMLElement {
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
  const img = h('img.bust-img', { src: url, alt: '', draggable: false });
  img.onerror = () => { assets.markBroken(id); fallback(); };
  wrap.append(img);
  return wrap;
}

export function heroSplashEl(heroId: string, tier: number, height: number, exact = false): HTMLElement {
  return spriteEl(exact ? assetIds.heroSplash(heroId, tier) : bestTierAsset(assetIds.heroSplash, heroId, tier), { kind: 'splash', heroId, tier }, { height, className: 'splash' });
}
