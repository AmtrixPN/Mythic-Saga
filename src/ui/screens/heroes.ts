import { game } from '../../core/game';
import { ELEMENTS, type Element } from '../../data/types';
import { backgroundEl } from '../../assets/sprite';
import { elementIcon, heroTile, topBar } from '../components/common';
import { h } from '../dom';
import type { Screen } from '../router';
import { openBag } from './menu';

type Sort = 'tier' | 'level' | 'element' | 'name';

export const heroesScreen: Screen = ({ navigate }) => {
  const bar = topBar('Units', () => navigate('menu'));
  let filter: Element | 'all' = 'all';
  let sort: Sort = 'tier';
  const grid = h('div.hero-grid');
  const codex = h('div.hero-grid');
  const filters = h('div.chips');
  const sortSel = h('select.input.sort', { 'aria-label': 'Sort heroes', onchange: (e: Event) => { sort = (e.target as HTMLSelectElement).value as Sort; render(); } },
    ...(['tier', 'level', 'element', 'name'] as Sort[]).map((s) => h('option', { value: s }, `Sort: ${s}`)));

  const chip = (value: Element | 'all') => h('button.chip', { class: filter === value ? 'on' : '', onclick: () => { filter = value; render(); }, 'aria-label': `Filter ${value}` }, value === 'all' ? 'All' : elementIcon(value, 18));

  function render() {
    filters.replaceChildren(chip('all'), ...ELEMENTS.map(chip));
    const team = new Set(game.player.team);
    const owned = game.player.heroes
      .filter((o) => filter === 'all' || game.db.hero(o.heroId).element === filter)
      .sort((a, b) => {
        const da = game.db.hero(a.heroId), dbb = game.db.hero(b.heroId);
        if (sort === 'tier') return b.tier - a.tier || b.level - a.level;
        if (sort === 'level') return b.level - a.level || b.tier - a.tier;
        if (sort === 'element') return ELEMENTS.indexOf(da.element) - ELEMENTS.indexOf(dbb.element);
        return da.name.localeCompare(dbb.name);
      });
    grid.replaceChildren(...owned.map((o) => heroTile(o, { onClick: () => navigate(`hero/${o.uid}`), badge: o.uid === game.player.team[0] ? 'Leader' : team.has(o.uid) ? 'Team' : undefined })));
    const ownedIds = new Set(game.player.heroes.map((o) => o.heroId));
    const missing = [...game.db.heroes.values()].filter((d) => !ownedIds.has(d.id) && (filter === 'all' || d.element === filter));
    codex.replaceChildren(...missing.map((d) => heroTile({ heroId: d.id, tier: 1 }, { dim: true, badge: '?' })));
    codexTitle.hidden = missing.length === 0;
  }
  const codexTitle = h('h2.section-title', null, 'Not yet summoned');
  render();

  const el = h('main.screen', null, backgroundEl('bg.hub'), bar.el,
    h('div.content', null,
      h('div.toolbar', null, filters, sortSel, h('div.row', null, h('button.btn', { onclick: openBag }, 'Bag'), h('button.btn', { onclick: () => navigate('team') }, 'Edit team'))),
      h('h2.section-title', null, `Collection (${game.player.heroes.length}/${game.db.heroes.size})`),
      grid, codexTitle, codex));
  return { el, dispose: bar.dispose };
};
