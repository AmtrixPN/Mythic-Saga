import { game } from '../../core/game';
import { backgroundEl, spriteEl } from '../../assets/sprite';
import { ELEMENT_COLORS } from '../../assets/placeholder';
import { actCleared, chapterProgress, chapterUnlocked, currentStage, settlementEra } from '../../systems/story';
import { h } from '../dom';
import { elementIcon, energyChip } from '../components/common';
import type { Screen } from '../router';

export const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];

/** Where an act's five chapters sit on the painted world map, in percent. The kingdom is at the bottom. */
const SPOTS = [{ x: 28, y: 67 }, { x: 71, y: 55 }, { x: 29, y: 42 }, { x: 70, y: 29 }, { x: 43, y: 13 }];

/** World map: one page per act with its five chapters, and the growing kingdom below. */
export const worldScreen: Screen = ({ navigate, params }) => {
  const here = currentStage(game.db, game.player);
  const now = game.db.chapter(here.chapter).act ?? 1;
  const act = game.db.acts.get(Number(params[0])) ?? game.db.act(now);
  const energy = energyChip();
  const nodes = act.chapters.map((c, i) => {
    const open = chapterUnlocked(game.db, game.player, c.id);
    const { cleared, total } = chapterProgress(game.db, game.player, c.id);
    const done = cleared === total;
    const finale = i === act.chapters.length - 1;
    const icon = !open ? 'icon.map.camp_locked' : done ? 'icon.map.camp_cleared' : finale ? 'icon.map.camp_boss' : 'icon.map.camp';
    return h('button.camp.world-node', {
      class: open ? (done ? 'clear' : 'new') : 'locked',
      style: { left: `${SPOTS[i].x}%`, top: `${SPOTS[i].y}%` },
      onclick: () => (open ? navigate(`campaign/ch/${c.id}/${here.chapter === c.id ? here.area ?? 1 : 1}`) : game.toast(`Finish the chapter before ${c.name} first`)),
      'aria-label': open ? `${c.name}, ${cleared} of ${total} cleared` : `${c.name}, locked`,
    },
      here.chapter === c.id && !done ? h('span.camp-status', null, 'NOW') : null,
      spriteEl(icon, { kind: 'building', color: open ? '#7a5a32' : '#555', level: finale ? 5 : 2 }, { height: finale ? 76 : 60, className: 'camp-marker', alt: '' }),
      h('span.camp-plate', null, h('b.camp-name', null, c.name), h('span.camp-cost', null, open ? `Chapter ${c.id} · ${cleared}/${total}` : 'Locked')));
  });
  const kingdom = h('button.camp.world-node.clear', { style: { left: '50%', top: '88%' }, onclick: () => navigate('village'), 'aria-label': 'Your kingdom' },
    h('span.camp-plate', null, h('b.camp-name', null, `Your ${settlementEra(game.db, game.player)}`), h('span.camp-cost', null, 'Village')));
  const tabs = h('div.act-tabs', { role: 'tablist', 'aria-label': 'Acts' }, ...[...game.db.acts.values()].map((a) => {
    const open = a.id <= now;
    return h('button.act-tab', {
      class: [a.id === act.id ? 'on' : '', open ? '' : 'locked'].join(' '), role: 'tab', 'aria-selected': String(a.id === act.id), 'aria-label': `Act ${a.id}: ${a.name}`,
      onclick: () => navigate(`world/${a.id}`),
    }, actCleared(game.db, game.player, a) ? h('span.act-star', null, '★') : null, ROMAN[a.id]);
  }));
  const el = h('main.screen.map-screen.world-screen', { style: { '--tint': act.chapters[4].color } as unknown as CSSStyleDeclaration },
    act.id === 1 ? backgroundEl('map.world') : h('div.map-tinted', null, backgroundEl('map.world'), h('div.map-tint')),
    h('header.map-top', null,
      h('button.btn.map-back', { onclick: () => navigate('menu'), 'aria-label': 'Back' }, '‹ Back'),
      energy.el),
    h('section.map-field.world-field', null, ...nodes, kingdom),
    h('footer.map-foot.with-areas', null,
      h('span.map-region', { style: { color: ELEMENT_COLORS[act.element] } }, elementIcon(act.element, 22), ` Act ${ROMAN[act.id]} · ${act.name}`),
      h('b.map-chapter', null, act.id <= now ? act.summary : `Defeat the boss of Act ${ROMAN[act.id - 1]} to travel here.`),
      tabs));
  return { el, dispose: energy.dispose };
};
