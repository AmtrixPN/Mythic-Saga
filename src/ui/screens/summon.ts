import { game } from '../../core/game';
import { backgroundEl } from '../../assets/sprite';
import { summon } from '../../systems/gacha';
import { currencyIcon, heroSplashEl, modal, topBar } from '../components/common';
import { h } from '../dom';
import { playSummon, type SummonShow } from '../summon/show';
import type { Screen } from '../router';

export const summonScreen: Screen = ({ navigate }) => {
  const bar = topBar('Summon', () => navigate('menu'));
  const banner = [...game.db.banners.values()][0];
  const featured = banner.featured[0];
  const topTier = Math.max(...Object.keys(banner.tierRates).map(Number));
  let show: SummonShow | undefined;
  const pityEl = h('p.pity');
  const buttons = h('div.summon-buttons');

  function render() {
    const pity = game.player.summon.pity[banner.id] ?? 0;
    pityEl.textContent = `Featured tier-3 hero guaranteed within ${banner.pity - pity} summon${banner.pity - pity === 1 ? '' : 's'}`;
    const gems = game.player.currencies.gems;
    buttons.replaceChildren(
      h('button.btn.summon-btn', { disabled: gems < banner.costSingle, onclick: () => run(1) }, h('span.label', null, 'Summon ×1'), h('span.cost', null, currencyIcon('gems', 16), banner.costSingle)),
      h('button.btn.summon-btn.primary', { disabled: gems < banner.costMulti, onclick: () => run(10) }, h('span.label', null, `Summon ×${banner.multiCount}`), h('span.cost', null, currencyIcon('gems', 16), banner.costMulti)),
    );
  }

  async function run(count: 1 | 10) {
    const results = game.update((p) => summon(game.db, p, banner.id, count, game.rng));
    if (typeof results === 'string') { game.toast('Not enough gems', 'bad'); return; }
    render();
    show?.dispose();
    show = playSummon(results, topTier);
    await show.done;
  }

  function showRates() {
    const total = Object.values(banner.tierRates).reduce((s, v) => s + (v ?? 0), 0);
    const nonFeatured = banner.pool.filter((p) => !banner.featured.includes(p));
    modal(h('div.rates', null,
      h('h2', null, 'Summon rates'),
      h('table', null,
        h('tr', null, h('th', null, 'Tier'), h('th', null, 'Chance'), h('th', null, 'Each featured'), h('th', null, 'Each other hero')),
        ...Object.entries(banner.tierRates).map(([t, w]) => {
          const p = (w ?? 0) / total;
          return h('tr', null, h('td', null, `Tier ${t}`), h('td', null, `${(p * 100).toFixed(1)}%`),
            h('td', null, `${((p * banner.featuredShare) / banner.featured.length * 100).toFixed(2)}%`),
            h('td', null, `${((p * (1 - banner.featuredShare)) / nonFeatured.length * 100).toFixed(2)}%`));
        })),
      h('p.small', null, `Pity: if ${banner.pity - 1} summons in a row miss the featured hero, the next is the featured hero at tier 3. Duplicates of a hero you own turn into sigils and Saga Crystals; a duplicate at a higher tier than your copy raises your copy to that tier instead.`),
      h('p.small', null, `Pool: ${banner.pool.map((id) => game.db.hero(id).name).join(', ')}.`)));
  }

  render();
  const off = game.events.on('change', render);
  const fdef = game.db.hero(featured);
  const el = h('main.screen.summon-screen', null, backgroundEl(banner.background), bar.el,
    h('div.content', null,
      h('section.banner.panel', null,
        h('div.banner-art', null, heroSplashEl(featured, 3, 280)),
        h('div.banner-info', null,
          h('p.kicker', null, 'Featured summon'),
          h('h2', null, banner.name),
          h('p', null, `${fdef.name}, ${fdef.epithet}`),
          h('p.small', null, banner.description),
          h('button.btn.btn-ghost.btn-small', { onclick: showRates }, 'Rates and details'))),
      pityEl, buttons));
  return { el, dispose: () => { show?.dispose(); off(); bar.dispose(); } };
};
