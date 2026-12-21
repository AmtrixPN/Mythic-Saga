import { game } from '../../core/game';
import { backgroundEl } from '../../assets/sprite';
import { GEAR_SLOTS } from '../../data/types';
import { availableGear, canCraft, craft, equippedCount } from '../../systems/crafting';
import { buildingLevel } from '../../systems/village';
import { soulIcon, topBar } from '../components/common';
import { ownedSouls, SMITH_GEAR_BONUS, SMITH_MAX_LEVEL, smithXpToNext, temperSouls } from '../../systems/soulstones';
import { fmt } from '../dom';
import { costRow, resourceStrip } from '../components/village';
import { gearIcon, rarityColor, SLOT_LABEL, statText } from '../components/gear';
import { h } from '../dom';
import type { Screen } from '../router';

/** Equipment: craft gear at the Blacksmith and see what you own. Equip from a unit's page. */
export const forgeScreen: Screen = ({ navigate }) => {
  const bar = topBar('Equipment', () => navigate('menu'));
  const res = resourceStrip();
  const body = h('div.forge-body');
  let tab: 'craft' | 'owned' | 'temper' = 'craft';
  const tabs = h('div.tabs');

  function render() {
    const smith = buildingLevel(game.player, 'blacksmith');
    tabs.replaceChildren(
      h('button.tab', { class: tab === 'craft' ? 'active' : '', onclick: () => { tab = 'craft'; render(); } }, 'Craft'),
      h('button.tab', { class: tab === 'owned' ? 'active' : '', onclick: () => { tab = 'owned'; render(); } }, 'My gear'),
      h('button.tab', { class: tab === 'temper' ? 'active' : '', onclick: () => { tab = 'temper'; render(); } }, 'Temper'));
    if (tab === 'temper') { body.replaceChildren(temperPanel(render)); return; }
    if (tab === 'craft') {
      body.replaceChildren(
        smith ? h('p.small', null, `Blacksmith level ${smith}. Upgrade it in the village to unlock stronger recipes.`)
          : h('div.panel.notice', null, h('p', null, 'Build a Blacksmith in your village to start crafting.'), h('button.btn.primary', { onclick: () => navigate('village') }, 'Go to village')),
        ...GEAR_SLOTS.map((slot) => h('section.panel', null, h('h3', null, SLOT_LABEL[slot]),
          ...[...game.db.equipment.values()].filter((g) => g.slot === slot).map((g) => {
            const check = canCraft(game.db, game.player, g.id);
            const locked = !check.ok && check.reason === 'blacksmith';
            return h('div.recipe', { class: locked ? 'locked' : '' },
              gearIcon(g, 40),
              h('div.recipe-info', null,
                h('b', { style: { color: rarityColor(g.rarity) } }, g.name),
                h('p.small', null, statText(g)),
                locked ? h('p.small', null, `Needs Blacksmith level ${g.blacksmith}`) : costRow(g.recipe.gold, g.recipe.items)),
              h('button.btn', { class: check.ok ? 'primary' : '', disabled: !check.ok, onclick: () => {
                const r = game.update((p) => craft(game.db, p, g.id));
                if (r.ok) game.toast(`Crafted ${g.name}`, 'good');
              } }, 'Craft'));
          }))));
    } else {
      const owned = [...game.db.equipment.values()].filter((g) => (game.player.gear[g.id] ?? 0) > 0);
      body.replaceChildren(owned.length
        ? h('section.panel', null, ...owned.map((g) => h('div.recipe', null, gearIcon(g, 40),
            h('div.recipe-info', null, h('b', { style: { color: rarityColor(g.rarity) } }, g.name), h('p.small', null, `${SLOT_LABEL[g.slot]} · ${statText(g)}`), h('p.small', null, g.description)),
            h('span.small', null, `${game.player.gear[g.id]} owned · ${equippedCount(game.player, g.id)} equipped · ${availableGear(game.player, g.id)} free`))),
            h('p.small', null, 'Equip gear from a unit\'s page: Units → pick a unit → Equipment.'))
        : h('div.panel.notice', null, h('p', null, 'You have not crafted any gear yet.')));
    }
  }
  render();
  const off = game.events.on('change', render);
  const el = h('main.screen', null, backgroundEl('bg.forge'), bar.el, h('div.content', null, res.el, tabs, body));
  return { el, dispose: () => { bar.dispose(); res.dispose(); off(); } };
};

/** Temper: feed soul stones to the Blacksmith's forge. Mastery makes all equipped gear stronger. */
function temperPanel(render: () => void): HTMLElement {
  const sm = game.player.progress.smithing;
  const souls = ownedSouls(game.db, game.player).filter((x) => !game.db.item(x.itemId).soul!.trait);
  const maxed = sm.level >= SMITH_MAX_LEVEL;
  const need = smithXpToNext(sm.level);
  const feed = (id: string, n: number) => {
    const gained = game.update((p) => temperSouls(game.db, p, id, n));
    if (gained) game.toast(`Forge mastery ${game.player.progress.smithing.level}! Gear is now +${Math.round((game.player.progress.smithing.level - 1) * SMITH_GEAR_BONUS * 100)}%`, 'good');
    render();
  };
  return h('section.panel', null,
    h('h3', null, `Forge mastery ${sm.level}${maxed ? ' (max)' : ''}`),
    h('p.small', null, `Soul energy heats the forge. Every mastery level makes all equipped gear ${Math.round(SMITH_GEAR_BONUS * 100)}% stronger (now +${Math.round((sm.level - 1) * SMITH_GEAR_BONUS * 100)}%). Radiant stones are kept for infusing units.`),
    maxed ? null : h('div', null, h('div.bar.xp', null, h('div.fill', { style: { width: `${(sm.xp / need) * 100}%` } })), h('p.small', null, `${fmt(sm.xp)} / ${fmt(need)} soul energy`)),
    souls.length ? h('div.soul-list', null, ...souls.map(({ itemId, qty }) => {
      const it = game.db.item(itemId);
      return h('button.soul-row', { disabled: maxed, onclick: () => feed(itemId, 1), title: it.description },
        soulIcon(itemId, 30), h('span', null, h('div.sr-name', null, it.name), h('div.sr-sub', null, `+${it.soul!.smith} energy`)), h('b.sr-qty', null, `×${qty}`));
    })) : h('p.small', null, 'No soul stones to temper. Monsters drop them in quests.'),
    souls.length && !maxed ? h('div.soul-actions', null, h('button.btn.primary', { onclick: () => { for (const x of ownedSouls(game.db, game.player).filter((y) => game.db.item(y.itemId).soul!.quality === 'cracked')) feed(x.itemId, x.qty); } }, 'Temper all cracked')) : null);
}
