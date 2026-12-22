import { game } from '../../core/game';
import type { ItemStack } from '../../data/types';
import { currencyIcon, itemIcon } from './common';
import { fmt, h } from '../dom';

/** Resources shown in the village and forge header strips. */
export const RESOURCE_IDS = ['wood', 'stone', 'iron_ore', 'leather', 'herbs', 'crystal'] as const;

export function resourceStrip(): { el: HTMLElement; dispose: () => void } {
  const el = h('div.resource-strip');
  const render = () => el.replaceChildren(...RESOURCE_IDS.map((id) =>
    h('div.res', { title: game.db.items.get(id)?.name ?? id }, itemIcon(id, 18), h('span', null, fmt(game.player.inventory[id] ?? 0)))));
  render();
  return { el, dispose: game.events.on('change', render) };
}

/** A cost line: gold plus items, each marked short when the player lacks it. */
export function costRow(gold: number, items: ItemStack[]): HTMLElement {
  const p = game.player;
  return h('div.cost-row', null,
    gold ? h('span.cost', { class: p.currencies.gold < gold ? 'short' : '' }, currencyIcon('gold', 16), fmt(gold)) : null,
    ...items.map((m) => {
      const have = p.inventory[m.itemId] ?? 0;
      return h('span.cost', { class: have < m.qty ? 'short' : '', title: game.db.items.get(m.itemId)?.name }, itemIcon(m.itemId, 16), `${fmt(have)}/${fmt(m.qty)}`);
    }),
    !gold && !items.length ? h('span.cost', null, 'Free') : null);
}

export function formatDuration(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const hh = Math.floor(s / 3600), mm = Math.floor((s % 3600) / 60), ss = s % 60;
  if (hh) return `${hh}h ${String(mm).padStart(2, '0')}m`;
  if (mm) return `${mm}m ${String(ss).padStart(2, '0')}s`;
  return `${ss}s`;
}

export function minutesLabel(min: number): string {
  return min >= 60 ? `${min / 60}h` : `${min}m`;
}
