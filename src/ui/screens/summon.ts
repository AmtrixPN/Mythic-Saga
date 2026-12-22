import { game } from '../../core/game';
import { ELEMENT_COLORS } from '../../assets/placeholder';
import { assetIds, assets, bestTierAsset } from '../../assets/registry';
import { backgroundEl } from '../../assets/sprite';
import type { TierNumber } from '../../data/types';
import { activeBanner, summon } from '../../systems/gacha';
import { currencyIcon, elementIcon, heroBustEl, heroSplashEl, modal, tierStars, topBar } from '../components/common';
import { ctaButton, diamondButton } from '../components/kit';
import { h } from '../dom';
import { playSummon, type SummonShow } from '../summon/show';
import type { Screen } from '../router';
import { abilityList } from './hero';

/** "6d 4h", "3h 12m" or "12m". */
export function timeLeft(ms: number): string {
  const m = Math.max(1, Math.ceil(ms / 60_000)), d = Math.floor(m / 1440), hr = Math.floor((m % 1440) / 60);
  return d ? `${d}d ${hr}h` : hr ? `${hr}h ${m % 60}m` : `${m}m`;
}

/**
 * Summon screen: a limited-time strip, a showcase card with the featured unit's first and final forms,
 * and one big Summon button. Tapping it asks how many, so one tap never spends gems.
 */
export const summonScreen: Screen = ({ navigate }) => {
  const bar = topBar('Summon', () => navigate('menu'));
  const base = [...game.db.banners.values()][0];
  const topTier = Math.max(...Object.keys(base.tierRates).map(Number));
  let show: SummonShow | undefined;
  let shown = '';
  const strip = h('section.sm-strip');
  const card = h('section.sm-card');
  const pity = h('p.sm-pity');
  const cta = h('div.sm-cta');
  const current = () => activeBanner(base, Date.now());

  function render() {
    const { banner, endsAt } = current();
    const def = game.db.hero(banner.featured[0]);
    if (shown !== def.id) { shown = def.id; drawFeature(); }
    const timer = strip.querySelector('.sm-time');
    if (timer) timer.textContent = endsAt ? `Ends in ${timeLeft(endsAt - Date.now())}` : '';
    const left = banner.pity - (game.player.summon.pity[banner.id] ?? 0);
    pity.textContent = `${def.name} at tier ${topTier} guaranteed within ${left} summon${left === 1 ? '' : 's'}`;
    cta.replaceChildren(ctaButton('Summon ×1', [currencyIcon('gems', 20), String(banner.costSingle)], chooseCount));
  }

  function drawFeature() {
    const { banner, endsAt } = current();
    const def = game.db.hero(banner.featured[0]);
    const el = { '--el': ELEMENT_COLORS[def.element] } as unknown as CSSStyleDeclaration;
    const maxTier = def.tiers.length;
    // Show the evolved form only when it has its own art; otherwise the card shows one large form.
    const best = bestTierAsset(assetIds.heroSplash, def.id, maxTier);
    const evolved = best !== assetIds.heroSplash(def.id, 1) && !!assets.url(best);
    strip.setAttribute('style', `--el: ${ELEMENT_COLORS[def.element]}`);
    strip.replaceChildren(
      h('div.sm-strip-art', null, heroBustEl(def.id, 1)),
      h('div.sm-strip-text', null, h('b', null, endsAt ? 'Limited-time summon' : 'Featured summon'), h('h2', null, banner.name), h('span.sm-time')));
    card.replaceChildren(h('div.sm-card-in', { class: evolved ? 'evolved' : 'single', style: el },
      h('div.sm-bg'), h('div.sm-slash'),
      evolved ? h('div.sm-before', null, heroSplashEl(def.id, 1, 190)) : null,
      h('div.sm-after', null, heroSplashEl(def.id, maxTier, evolved ? 420 : 372)),
      h('div.sm-id', null, tierStars(maxTier, maxTier), h('div.sm-name', null, elementIcon(def.element, 24), h('span', null, def.name)), h('p', null, def.epithet)),
      evolved ? h('span.sm-tag.before', null, 'Before') : null,
      evolved ? h('span.sm-tag.after', null, 'After') : null,
      evolved ? h('span.sm-arrow', null, `Tier ${maxTier}`) : null),
    diamondButton('i', `About ${def.name}`, () => showUnit(def.id, maxTier as TierNumber), 'Details'));
  }

  function showUnit(id: string, tier: TierNumber) {
    const def = game.db.hero(id), t = game.db.heroTier(id, tier);
    const m = modal(h('div.sm-unit', null, h('h2', null, `${def.name}, ${def.epithet}`), h('p.small', null, `Skills at tier ${tier}: ${t.name}`), abilityList(t, id),
      h('div.us-actions', null, h('button.btn.btn-ghost', { onclick: () => m.close() }, 'Close'))));
  }

  function chooseCount() {
    const { banner } = current();
    const gems = game.player.currencies.gems;
    const pick = (count: 1 | 10) => { m.close(); void run(count); };
    const option = (count: 1 | 10, n: number, cost: number) => h('button.btn.sm-option', { class: count === 1 ? 'primary' : '', disabled: gems < cost, onclick: () => pick(count) },
      h('b', null, `Summon ×${n}`), h('span', null, currencyIcon('gems', 20), String(cost)));
    const m = modal(h('div.sm-choose', null,
      h('h2', null, 'How many summons?'),
      option(1, 1, banner.costSingle), option(10, banner.multiCount, banner.costMulti),
      h('p.small', null, gems < banner.costSingle ? `You have ${gems} gems. Clear new quests to earn more.` : `You have ${gems.toLocaleString()} gems.`),
      h('button.btn.btn-ghost', { onclick: () => m.close() }, 'Cancel')));
  }

  async function run(count: 1 | 10) {
    const results = game.update((p) => summon(game.db, p, base.id, count, game.rng, Date.now()));
    if (typeof results === 'string') { game.toast('Not enough gems', 'bad'); return; }
    render();
    show?.dispose();
    show = playSummon(results, topTier);
    await show.done;
  }

  function showRates() {
    const { banner } = current();
    const total = Object.values(banner.tierRates).reduce((s, v) => s + (v ?? 0), 0);
    const nonFeatured = banner.pool.filter((p) => !banner.featured.includes(p));
    const m = modal(h('div.rates', null,
      h('h2', null, 'Summon rates'),
      h('table', null,
        h('tr', null, h('th', null, 'Tier'), h('th', null, 'Chance'), h('th', null, game.db.hero(banner.featured[0]).name), h('th', null, 'Each other unit')),
        ...Object.entries(banner.tierRates).map(([t, w]) => {
          const p = (w ?? 0) / total;
          return h('tr', null, h('td', null, `Tier ${t}`), h('td', null, `${(p * 100).toFixed(1)}%`),
            h('td', null, `${((p * banner.featuredShare) / banner.featured.length * 100).toFixed(2)}%`),
            h('td', null, `${((p * (1 - banner.featuredShare)) / nonFeatured.length * 100).toFixed(2)}%`));
        })),
      h('p.small', null, banner.description),
      h('p.small', null, `If ${banner.pity - 1} summons in a row miss the featured unit, the next one is the featured unit at tier ${topTier}. Your count carries over when the featured unit changes.`),
      h('p.small', null, 'Duplicates of a unit you own turn into sigils and Saga Crystals. A duplicate at a higher tier than your copy raises your copy to that tier instead.'),
      h('p.small', null, `Pool: ${banner.pool.map((id) => game.db.hero(id).name).join(', ')}.`),
      h('div.us-actions', null, h('button.btn.btn-ghost', { onclick: () => m.close() }, 'Close'))));
  }

  render();
  const off = game.events.on('change', render);
  const tick = setInterval(render, 30_000);
  // Until bg.summon_hall is painted, the Gate of Legends at night: the same gate the ceremony opens.
  const hall = assets.url('bg.summon_hall');
  const el = h('main.screen.summon-screen', { class: hall ? '' : 'night' }, backgroundEl(hall ? 'bg.summon_hall' : 'bg.menu'), bar.el,
    h('div.sm-body', null, strip, card, pity, cta, h('button.btn.btn-small.btn-ghost.sm-rates', { onclick: showRates }, 'Rates')));
  return { el, dispose: () => { clearInterval(tick); show?.dispose(); off(); bar.dispose(); } };
};
