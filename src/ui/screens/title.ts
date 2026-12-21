import { game } from '../../core/game';
import { assets } from '../../assets/registry';
import { backgroundEl, spriteEl } from '../../assets/sprite';
import { h } from '../dom';
import type { Screen } from '../router';

export function logoEl(height = 120): HTMLElement {
  return assets.url('ui.logo')
    ? spriteEl('ui.logo', { kind: 'icon', label: 'MS', color: '#c9a54a' }, { height, className: 'logo-img', alt: 'Mythic Saga' })
    : h('div.logo-text', null, h('span.l1', null, 'Mythic'), h('span.l2', null, 'Saga'));
}

/** Title screen: key art, logo and "tap to start". New players go to the starter choice. */
export const titleScreen: Screen = ({ navigate }) => {
  const start = () => navigate(game.player.heroes.length ? 'menu' : 'starter');
  const el = h('main.screen.title-screen', { onclick: start, onkeydown: (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') start(); } },
    backgroundEl('bg.title'),
    h('div.title-logo', null, logoEl(140), h('p.tagline', null, 'A saga of heroes, summons and legends')),
    // The title key art already shows Amtrix; his splash only adds to it once delivered.
    h('div.title-art', null, assets.url('hero.amtrix.t1.splash') ? spriteEl('hero.amtrix.t1.splash', { kind: 'splash', heroId: 'amtrix', tier: 1 }, { height: 300, className: 'splash', alt: 'Amtrix the Unchained' }) : null),
    h('button.btn.tap-start', { onclick: (e: Event) => { e.stopPropagation(); start(); }, autofocus: true }, game.player.heroes.length ? 'Tap to continue' : 'Tap to start'),
    h('p.version', null, 'Prototype 0.3.4'));
  return { el };
};
