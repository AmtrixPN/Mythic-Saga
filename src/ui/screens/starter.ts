import { game } from '../../core/game';
import { assetIds, assets } from '../../assets/registry';
import { backgroundEl, spriteEl } from '../../assets/sprite';
import { ELEMENT_COLORS } from '../../assets/placeholder';
import { ELEMENT_LABEL, STAT_KEYS } from '../../data/types';
import { STARTER_IDS, addStarter } from '../../systems/player';
import { STAT_LABEL, confirmDialog, elementIcon, ornateButton, statIcon, tierStars } from '../components/common';
import { compactButton, namePlate } from '../components/kit';
import { h } from '../dom';
import type { Screen } from '../router';

/**
 * New players choose their first unit, one per public element. One unit fills the screen at a time:
 * HD splash on a backdrop themed to its element, name banner, a stat band and the leader skill.
 * Swipe, or tap the arrows, to see the others. Splash art only (no pixel sprite on menu screens).
 */
export const starterScreen: Screen = ({ navigate }) => {
  if (game.player.heroes.length) { navigate('menu'); return { el: h('main.screen') }; }
  let at = 0;
  const stage = h('div.starter-stage');
  const info = h('section.st-card');
  const dots = h('div.chips.st-chips', null, ...STARTER_IDS.map((id, i) => h('button.chip', {
    'aria-label': game.db.hero(id).name, onclick: () => go(i - at),
  }, elementIcon(game.db.hero(id).element, 24))));
  const arrow = (d: -1 | 1) => { const b = compactButton('square', d < 0 ? '‹' : '›', d < 0 ? 'Previous unit' : 'Next unit', () => go(d)); b.classList.add('st-arrow', d < 0 ? 'prev' : 'next'); return b; };
  const themed = h('div.starter-theme');
  const el = h('main.screen.starter-screen', null,
    backgroundEl('bg.summon_altar'), themed,
    h('h1.starter-title', null, 'Choose your first unit'),
    stage,
    arrow(-1), arrow(1),
    h('div.st-foot', null, info, dots, ornateButton('Choose', () => choose(), 'gold', 'starter-choose')));

  function render(dir = 0) {
    const id = STARTER_IDS[at];
    const d = game.db.hero(id);
    const t = d.tiers[0];
    const color = ELEMENT_COLORS[d.element];
    el.style.setProperty('--el', color);
    el.dataset.element = d.element;
    [...dots.children].forEach((b, i) => b.classList.toggle('on', i === at));
    // Element backdrop: ChatGPT's painted `bg.starter.<element>` once delivered, otherwise a lit gradient.
    const bg = assets.url(`bg.starter.${d.element}`);
    themed.style.backgroundImage = bg ? `url("${bg}")` : '';
    themed.classList.toggle('art', !!bg);

    const art = h('div.starter-art', { class: dir > 0 ? 'from-right' : dir < 0 ? 'from-left' : '' },
      spriteEl(assetIds.heroSplash(id, 1), { kind: 'splash', heroId: id, tier: 1 }, { height: 530, className: 'splash', alt: `${d.name} ${d.epithet}` }));
    stage.replaceChildren(art);

    const skill = t.abilities.skill ? game.db.ability(t.abilities.skill) : null;
    const leader = t.abilities.leader ? game.db.ability(t.abilities.leader) : null;
    const parts: (HTMLElement | null)[] = [
      namePlate(d.name, d.element),
      h('p.st-kicker', null, `${d.epithet} · ${ELEMENT_LABEL[d.element]} ${d.heroClass}`),
      tierStars(1, Math.max(1, d.tiers.length)),
      h('div.stat-band', null, ...STAT_KEYS.map((k) => h('div.stat-cell', { class: k }, statIcon(k), h('b', null, String(t.baseStats[k])), h('small', null, STAT_LABEL[k])))),
      skill ? h('p.starter-skill', null, h('b', null, skill.name), ` ${skill.description}`) : null,
      leader ? h('p.starter-skill.leader', null, h('b', null, `Leader: ${leader.name}`), ` ${leader.description}`) : null,
    ];
    info.replaceChildren(...parts.filter((n): n is HTMLElement => !!n));
  }

  function go(step: number) {
    if (!step) return;
    at = (at + step + STARTER_IDS.length) % STARTER_IDS.length;
    render(step);
  }

  // Swipe: a horizontal drag of 40px or more changes unit.
  let x0: number | null = null;
  el.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
  el.addEventListener('pointerup', (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) >= 40) go(dx < 0 ? 1 : -1);
  });
  el.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); });

  function choose() {
    const id = STARTER_IDS[at];
    const d = game.db.hero(id);
    confirmDialog(`Begin your saga with ${d.name} ${d.epithet}? You can summon the others later.`, 'Choose', () => {
      game.update((p) => { addStarter(p, id); });
      game.toast(`${d.name} joins your party!`, 'good');
      navigate('menu');
    }, 'primary');
  }

  render();
  return { el };
};
