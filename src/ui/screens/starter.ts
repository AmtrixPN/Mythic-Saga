import { game } from '../../core/game';
import { assetIds, assets } from '../../assets/registry';
import { backgroundEl, spriteEl } from '../../assets/sprite';
import { ELEMENT_COLORS } from '../../assets/placeholder';
import { ELEMENT_LABEL, STAT_KEYS, type StatKey } from '../../data/types';
import { STARTER_IDS, addStarter } from '../../systems/player';
import { confirmDialog, elementIcon, ornateButton, sigilEl } from '../components/common';
import { h } from '../dom';
import type { Screen } from '../router';

/** Crisp vector stat glyphs until ChatGPT's HD `icon.stat.*` set lands. */
const STAT_GLYPH: Record<StatKey, string> = {
  hp: '<path d="M12 21s-7.5-4.6-9.3-9.4C1.4 8 3.6 4.5 7.1 4.5c2 0 3.6 1.1 4.9 2.9 1.3-1.8 2.9-2.9 4.9-2.9 3.5 0 5.7 3.5 4.4 7.1C19.5 16.4 12 21 12 21z"/>',
  atk: '<path d="M19.5 3l1.5 1.5-9.8 9.8 1.6 1.6-1.4 1.4-1.6-1.6L6 19.5l-1.5-1.5 3.8-3.8-1.6-1.6 1.4-1.4 1.6 1.6L19.5 3z"/><path d="M4 17l3 3-2 1-2-2z"/>',
  def: '<path d="M12 2l8 3v6c0 5-3.4 9.2-8 11-4.6-1.8-8-6-8-11V5l8-3z"/>',
  rec: '<path d="M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z"/>',
};
const STAT_LABEL: Record<StatKey, string> = { hp: 'HP', atk: 'ATK', def: 'DEF', rec: 'REC' };

function statIcon(stat: StatKey): HTMLElement {
  const id = `icon.stat.${stat}`;
  if (assets.url(id)) return spriteEl(id, { kind: 'icon', label: STAT_LABEL[stat], color: '#f3d98a' }, { height: 22, className: 'icon', alt: '' });
  const s = h('span.stat-glyph', { class: stat, 'aria-hidden': 'true' });
  s.innerHTML = `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" fill="currentColor">${STAT_GLYPH[stat]}</svg>`;
  return s;
}

/**
 * New players choose their first unit, one per public element. One unit fills the screen at a time:
 * HD splash on a backdrop themed to its element, name banner, a stat band and the leader skill.
 * Swipe, or tap the arrows, to see the others. Splash art only (no pixel sprite on menu screens).
 */
export const starterScreen: Screen = ({ navigate }) => {
  if (game.player.heroes.length) { navigate('menu'); return { el: h('main.screen') }; }
  let at = 0;
  const stage = h('div.starter-stage');
  const info = h('section.starter-card');
  const dots = h('div.starter-dots', null, ...STARTER_IDS.map((id, i) => h('button.starter-dot', {
    'aria-label': game.db.hero(id).name, onclick: () => go(i - at),
    style: { '--el': ELEMENT_COLORS[game.db.hero(id).element] } as unknown as CSSStyleDeclaration,
  }, elementIcon(game.db.hero(id).element, 18))));
  const themed = h('div.starter-theme');
  const el = h('main.screen.starter-screen', null,
    backgroundEl('bg.summon_altar'), themed, sigilEl('starter-sigil'),
    h('h1.starter-title', null, 'Choose your first unit'),
    stage,
    h('button.starter-arrow.prev', { 'aria-label': 'Previous unit', onclick: () => go(-1) }, '‹'),
    h('button.starter-arrow.next', { 'aria-label': 'Next unit', onclick: () => go(1) }, '›'),
    info, dots,
    h('div.starter-cta', null, ornateButton('Choose', () => choose(), 'gold', 'starter-choose')));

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
    const stars = Math.max(1, d.tiers.length);
    const parts: (HTMLElement | null)[] = [
      h('div.starter-banner', null,
        h('div.sb-stars', { 'aria-label': `Evolves to tier ${stars}` }, ...Array.from({ length: stars }, (_, i) => h('span', { class: i === 0 ? 'on' : '' }, '★'))),
        h('div.sb-name', null, d.name),
        h('div.sb-title', null, `${d.epithet}`)),
      h('div.starter-kicker', null, elementIcon(d.element, 16), h('span', null, `${ELEMENT_LABEL[d.element]} · ${d.heroClass}`)),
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
