import { game } from '../../core/game';
import { ELEMENTS, type Element } from '../../data/types';
import type { OwnedHero } from '../../systems/player';
import { isRecruit } from '../../systems/recruits';
import { elementIcon, heroPortrait } from './common';
import { h } from '../dom';

/** Square portrait used by the storage grid, the feed screen and the spoils list. */
export function unitCell(u: Pick<OwnedHero, 'heroId' | 'tier' | 'level'> & { locked?: boolean }, opts: { onClick?: () => void; /** Number in the selection. */ order?: number; /** Why it cannot be picked. */ blocked?: string; tag?: string; note?: string } = {}): HTMLElement {
  const def = game.db.hero(u.heroId);
  return h('button.unit-cell', {
    class: [`tier-${u.tier}`, opts.order ? 'picked' : '', opts.blocked ? 'blocked' : ''].join(' '),
    onclick: opts.onClick, disabled: !opts.onClick,
    'aria-pressed': opts.order ? 'true' : undefined,
    'aria-label': `${def.name}, ${u.tier} stars, level ${u.level}${opts.tag ? `, ${opts.tag}` : ''}${u.locked ? ', locked' : ''}`,
  },
    h('span.uc-art', null, heroPortrait(u.heroId, u.tier, 70)),
    h('span.uc-el', null, elementIcon(def.element, 16)),
    opts.blocked ?? opts.tag ? h('span.uc-tag', null, opts.blocked ?? opts.tag!) : null,
    u.locked ? h('span.uc-lock', { 'aria-hidden': 'true' }) : null,
    opts.order ? h('b.uc-order', null, String(opts.order)) : null,
    h('span.uc-stars', { 'aria-hidden': 'true' }, `${u.tier}★`),
    h('b.uc-level', null, opts.note ?? `Lv.${u.level}`));
}

export type UnitSort = 'newest' | 'stars' | 'level' | 'element' | 'name';
export type UnitKind = 'all' | 'heroes' | 'recruits';
/** Kept while the game is open, so coming back from a unit does not reset the view. */
export const view = { sort: 'stars' as UnitSort, up: false, element: 'all' as Element | 'all', kind: 'all' as UnitKind };

export function sortedUnits(list: OwnedHero[]): OwnedHero[] {
  const name = (u: OwnedHero) => game.db.hero(u.heroId).name;
  const element = (u: OwnedHero) => game.db.hero(u.heroId).element;
  const strongest = (a: OwnedHero, b: OwnedHero) => b.tier - a.tier || b.level - a.level || Number(isRecruit(a)) - Number(isRecruit(b)) || name(a).localeCompare(name(b));
  const by: Record<UnitSort, (a: OwnedHero, b: OwnedHero) => number> = {
    newest: (a, b) => b.obtainedAt - a.obtainedAt,
    stars: strongest,
    level: (a, b) => b.level - a.level || b.tier - a.tier,
    element: (a, b) => ELEMENTS.indexOf(element(a)) - ELEMENTS.indexOf(element(b)) || strongest(a, b),
    name: (a, b) => name(a).localeCompare(name(b)) || strongest(a, b),
  };
  return list
    .filter((u) => (view.element === 'all' || element(u) === view.element) && (view.kind === 'all' || isRecruit(u) === (view.kind === 'recruits')))
    .sort((a, b) => by[view.sort](a, b) * (view.up ? -1 : 1));
}

/** Element chips, kind and sort controls above a unit grid. */
export function unitFilters(onChange: () => void, withKind = true): HTMLElement {
  const el = h('div.unit-filters');
  const changed = () => { render(); onChange(); };
  const chip = (value: Element | 'all') => h('button.chip', { class: view.element === value ? 'on' : '', 'aria-pressed': String(view.element === value), 'aria-label': `Show ${value}`, onclick: () => { view.element = value; changed(); } }, value === 'all' ? 'All' : elementIcon(value, 20));
  const select = <T extends string>(label: string, value: T, options: [T, string][], set: (v: T) => void) =>
    h('select.input', { 'aria-label': label, onchange: (e: Event) => { set((e.target as HTMLSelectElement).value as T); changed(); } },
      ...options.map(([v, text]) => h('option', { value: v, selected: v === value }, text)));
  function render() {
    el.replaceChildren(
      h('div.chips', null, chip('all'), ...ELEMENTS.map(chip)),
      h('div.uf-row', null,
        withKind ? select<UnitKind>('Show', view.kind, [['all', 'All units'], ['heroes', 'Heroes'], ['recruits', 'Recruits']], (v) => { view.kind = v; }) : null,
        select<UnitSort>('Sort by', view.sort, [['stars', 'Stars'], ['level', 'Level'], ['newest', 'Newest'], ['element', 'Element'], ['name', 'Name']], (v) => { view.sort = v; }),
        h('button.btn.btn-small', { 'aria-label': view.up ? 'Reversed order' : 'Normal order', onclick: () => { view.up = !view.up; changed(); } }, view.up ? '▲' : '▼')));
  }
  render();
  return el;
}
