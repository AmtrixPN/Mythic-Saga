import { game } from '../../core/game';
import { backgroundEl, spriteEl } from '../../assets/sprite';
import { h } from '../dom';
import { energyChip } from '../components/common';
import type { Screen } from '../router';

/** A place on the world map. `route` opens it; places without one are still fogged ("coming soon"). */
interface WorldNode { key: string; name: string; sub: string; x: number; y: number; route?: string; icon: string }

/**
 * World map nodes, in percent of the painted map (map.world): the kingdom sits at the bottom,
 * the orc frontier and the warlord's fortress at the top. Chapter 1 opens the quest map.
 */
const NODES: WorldNode[] = [
  { key: 'kingdom', name: 'Your Kingdom', sub: 'Village', x: 50, y: 78, route: 'village', icon: 'icon.map.camp_cleared' },
  { key: 'c1', name: 'The Whispering Wilds', sub: 'Chapter 1', x: 30, y: 52, route: 'campaign', icon: 'icon.map.camp' },
  { key: 'c2', name: 'The Duskmire', sub: 'Chapter 2', x: 66, y: 34, icon: 'icon.map.camp_locked' },
  { key: 'c3', name: "Warlord's Crown", sub: 'Chapter 3', x: 72, y: 12, icon: 'icon.map.camp_locked' },
];

/** World map: the bigger world the kingdom grows into. Pick a region to play. */
export const worldScreen: Screen = ({ navigate }) => {
  const energy = energyChip();
  const nodes = NODES.map((n) => {
    const open = !!n.route;
    return h('button.camp.world-node', {
      class: open ? (n.key === 'kingdom' ? 'clear' : 'new') : 'locked',
      style: { left: `${n.x}%`, top: `${n.y}%` },
      onclick: () => (n.route ? navigate(n.route) : game.toast(`${n.name} is coming soon`)),
      'aria-label': open ? n.name : `${n.name}, coming soon`,
    },
      n.key === 'kingdom' ? null : spriteEl(n.icon, { kind: 'building', color: open ? '#7a5a32' : '#555', level: 2 }, { height: 64, className: 'camp-marker', alt: '' }),
      h('span.camp-plate', null, h('b.camp-name', null, n.name), h('span.camp-cost', null, open ? n.sub : 'Coming soon')));
  });
  const el = h('main.screen.map-screen.world-screen', null,
    backgroundEl('map.world'),
    h('header.map-top', null,
      h('button.btn.map-back', { onclick: () => navigate('menu'), 'aria-label': 'Back' }, '‹ Back'),
      energy.el),
    h('section.map-field', null, ...nodes),
    h('footer.map-foot', null, h('span.map-region', null, 'The Known World'), h('b.map-chapter', null, 'World Map')));
  return { el, dispose: energy.dispose };
};
