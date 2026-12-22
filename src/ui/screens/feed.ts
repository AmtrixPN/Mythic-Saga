import { game } from '../../core/game';
import { backgroundEl } from '../../assets/sprite';
import { recruitConfig } from '../../data/content';
import { atMaxLevel, feed, feedXp, keepReason, previewFeed } from '../../systems/recruits';
import { busyUnits } from '../../systems/expeditions';
import { xpToNext } from '../../systems/progression';
import { confirmDialog, statBar, tierStars, topBar } from '../components/common';
import { sortedUnits, unitCell, unitFilters, view } from '../components/units';
import { fmt, h } from '../dom';
import type { Screen } from '../router';

/** Level a unit up by feeding it recruits: #/feed/<uid>. */
export const feedScreen: Screen = ({ navigate, params }) => {
  const eater = game.hero(params[0] ?? '');
  const bar = topBar('Level up', () => navigate(eater ? `hero/${eater.uid}` : 'heroes'));
  if (!eater) { navigate('heroes'); return { el: h('main.screen'), dispose: bar.dispose }; }
  const def = game.db.hero(eater.heroId);
  let picked: string[] = [];
  const head = h('section.panel.feed-head');
  const grid = h('div.unit-grid');
  const foot = h('div.storage-foot.panel');
  if (view.kind === 'heroes') view.kind = 'all'; // heroes are never food
  const filters = unitFilters(() => render(), false);

  const food = () => {
    const busy = busyUnits(game.player);
    return sortedUnits(game.player.heroes.filter((u) => u !== eater && !keepReason(game.player, u, busy)));
  };
  const plan = (uids: string[]) => previewFeed(game.db, game.player, eater.uid, uids);

  /** Weakest first, until the unit would reach its max level. */
  function pickEnough() {
    picked = [];
    const cheap = food().sort((a, b) => a.tier - b.tier || a.level - b.level);
    const max = game.db.heroTier(eater!.heroId, eater!.tier).maxLevel;
    for (const u of cheap) {
      if (plan(picked).level >= max) break;
      picked.push(u.uid);
    }
    render();
  }

  function doFeed() {
    const units = game.player.heroes.filter((u) => picked.includes(u.uid));
    const go = () => {
      const r = game.update((p) => feed(game.db, p, eater!.uid, picked));
      game.toast(`+${fmt(r.xp)} XP${r.levelsGained ? `, ${def.name} is now Lv ${eater!.level}` : ''}`, 'good');
      picked = [];
      render();
    };
    // Ask first when something the player has worked on would be used up.
    const precious = units.filter((u) => u.level > 1 || u.infused);
    if (precious.length) confirmDialog(`${precious.length === 1 ? `${game.db.hero(precious[0].heroId).name} has` : `${precious.length} of these units have`} been trained. Feed anyway? They will be gone for good.`, 'Feed', go);
    else go();
  }

  function render() {
    const list = food();
    const t = game.db.heroTier(eater!.heroId, eater!.tier);
    const max = atMaxLevel(game.db, eater!);
    const p = plan(picked);
    head.replaceChildren(unitCell(eater!),
      h('div', null,
        h('h2', null, def.name), tierStars(eater!.tier, def.tiers.length),
        h('p.feed-level', null, `Lv ${eater!.level}`, picked.length > 0 && p.level > eater!.level ? h('b.good', null, ` → ${p.level}`) : null, ` / ${t.maxLevel}`),
        max ? h('p.small.good', null, 'Max level for this star. Evolve it to go further.') : statBar(eater!.xp, xpToNext(eater!.level, eater!.tier), 'xp')));
    grid.replaceChildren(...(list.length ? list.map((u) => unitCell(u, {
      order: picked.indexOf(u.uid) + 1, note: `+${fmt(feedXp(game.db, eater!, u))}`,
      onClick: max ? undefined : () => { picked = picked.includes(u.uid) ? picked.filter((x) => x !== u.uid) : [...picked, u.uid]; render(); },
    })) : [h('p.grid-empty', null, 'No spare recruits here. Enemies you beat in quests sometimes join you. Units in your team, on expeditions or locked are not shown.')]));
    foot.replaceChildren(
      h('div.storage-count', null, h('span', null, 'Selected ', h('b', null, String(picked.length))), h('span', null, h('b', null, `+${fmt(p.xp)} XP`)),
        p.count < picked.length ? h('span.small', null, `Only ${p.count} needed`) : null),
      h('div.storage-actions', null,
        h('button.btn', { disabled: !picked.length, onclick: () => { picked = []; render(); } }, 'Clear'),
        h('button.btn', { disabled: max || !list.length, onclick: pickEnough }, 'Auto pick'),
        max && eater!.tier < def.tiers.length
          ? h('button.btn.primary', { onclick: () => navigate(`evolve/${eater!.uid}`) }, 'Evolve')
          : h('button.btn.primary', { disabled: !picked.length, onclick: doFeed }, 'Feed')));
  }
  render();

  const el = h('main.screen.storage-screen', null, backgroundEl('bg.hub'), bar.el,
    h('div.content', null, head, h('p.feed-tip', null, `Recruits of the same element give ${Math.round((recruitConfig.feedElementMatch - 1) * 100)}% more XP.`), filters, grid), foot);
  return { el, dispose: bar.dispose };
};
