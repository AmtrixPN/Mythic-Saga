import { game } from '../../core/game';
import { assetIds } from '../../assets/registry';
import { backgroundEl, spriteEl } from '../../assets/sprite';
import { ELEMENT_COLORS } from '../../assets/placeholder';
import { ELEMENT_LABEL } from '../../data/types';
import { STARTER_IDS, addStarter } from '../../systems/player';
import { confirmDialog, elementIcon, heroIdleSprite } from '../components/common';
import { h } from '../dom';
import type { Screen } from '../router';

/** New players choose their first unit: one per public element. */
export const starterScreen: Screen = ({ navigate }) => {
  if (game.player.heroes.length) { navigate('menu'); return { el: h('main.screen') }; }
  let pick: string = STARTER_IDS[0];
  const detail = h('section.starter-detail.panel');
  const tabs = h('div.starter-tabs', { role: 'tablist' });

  function render() {
    tabs.replaceChildren(...STARTER_IDS.map((id) => {
      const d = game.db.hero(id);
      return h('button.starter-tab', { role: 'tab', 'aria-selected': String(id === pick), class: id === pick ? 'on' : '', style: { '--el': ELEMENT_COLORS[d.element] } as unknown as CSSStyleDeclaration, onclick: () => { pick = id; render(); } },
        elementIcon(d.element, 20), h('span', null, ELEMENT_LABEL[d.element]));
    }));
    const d = game.db.hero(pick);
    const t = d.tiers[0];
    const skill = t.abilities.skill ? game.db.ability(t.abilities.skill) : null;
    detail.style.setProperty('--el', ELEMENT_COLORS[d.element]);
    detail.replaceChildren(
      h('div.starter-art', null, spriteEl(assetIds.heroSplash(d.id, 1), { kind: 'splash', heroId: d.id, tier: 1 }, { height: 260, className: 'splash' }), h('div.starter-idle', null, heroIdleSprite(d.id, 1, 96))),
      h('div.starter-info', null,
        h('p.kicker', null, `${ELEMENT_LABEL[d.element]} · ${d.heroClass}`),
        h('h2', null, `${d.name} ${d.epithet}`),
        h('p', null, d.lore),
        skill ? h('p.small', null, h('b', null, `Skill: ${skill.name}. `), skill.description) : null,
        h('p.small', null, `Evolves up to tier ${d.tiers.length}.`),
        h('button.btn.primary.big', { onclick: choose }, `Choose ${d.name}`)));
  }

  function choose() {
    const d = game.db.hero(pick);
    confirmDialog(`Begin your saga with ${d.name} ${d.epithet}? You can summon the others later.`, 'Choose', () => {
      game.update((p) => { addStarter(p, pick); });
      game.toast(`${d.name} joins your party!`, 'good');
      navigate('menu');
    }, 'primary');
  }

  render();
  const el = h('main.screen.starter-screen', null, backgroundEl('bg.summon_altar'),
    h('div.content', null,
      h('h1.section-title', null, 'Choose your first unit'),
      h('p.center.small', null, 'Pick one of the six elements. Fire beats Earth, Earth beats Lightning, Lightning beats Water, Water beats Fire; Light and Dark Magic beat each other.'),
      tabs, detail));
  return { el };
};
