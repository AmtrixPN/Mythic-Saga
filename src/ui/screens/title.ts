import { game } from '../../core/game';
import { assets } from '../../assets/registry';
import { backgroundEl, spriteEl } from '../../assets/sprite';
import { h } from '../dom';
import { ornateButton, sigilEl } from '../components/common';
import { menuBackdrop } from './menu';
import { introAvailable } from './intro';
import type { Screen } from '../router';

export function logoEl(height = 120): HTMLElement {
  return assets.url('ui.logo')
    ? spriteEl('ui.logo', { kind: 'icon', label: 'MS', color: '#c9a54a' }, { height, className: 'logo-img', alt: 'Mythic Saga' })
    : h('div.logo-text', null, h('span.l1', null, 'Mythic'), h('span.l2', null, 'Saga'));
}

/** Title screen: HD key art, logo and an ornate Start button. New players see the intro story, then the starter choice. */
export const titleScreen: Screen = ({ navigate }) => {
  const start = () => navigate(game.player.heroes.length ? 'menu' : introAvailable() ? 'intro' : 'starter');
  // Menus are crisp HD art only: one painted key art (bg.title_hd) when delivered, otherwise the
  // vector gate scene with Amtrix's HD splash. Never mix pixel art into this screen.
  const hd = assets.url('bg.title_hd');
  const el = h('main.screen.title-screen', { class: hd ? 'has-key-art' : '', onkeydown: (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') start(); } },
    hd ? backgroundEl('bg.title_hd') : menuBackdrop(),
    h('div.title-vignette'),
    h('div.title-logo', null, logoEl(140), h('p.tagline', null, 'A saga of heroes, summons and legends')),
    hd ? h('div.title-art') : h('div.title-art', null, sigilEl('title-sigil'),
      assets.url('hero.amtrix.t1.splash') ? spriteEl('hero.amtrix.t1.splash', { kind: 'splash', heroId: 'amtrix', tier: 1 }, { height: 300, className: 'splash', alt: 'Amtrix the Unchained' }) : null),
    h('div.title-cta', null, ornateButton(game.player.heroes.length ? 'Continue' : 'Start', (e) => { e.stopPropagation(); start(); }, 'gold', 'title-start')),
    h('p.version', null, 'Prototype 0.4.10'));
  return { el };
};
