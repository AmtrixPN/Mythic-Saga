import { game } from '../../core/game';
import { assetIds, assets, bestTierAsset } from '../../assets/registry';
import { ELEMENT_COLORS } from '../../assets/placeholder';
import { spriteEl } from '../../assets/sprite';
import { serialize, deserialize } from '../../core/save';
import { TIER_COUNT } from '../../data/types';
import { confirmDialog, currencyBar, heroBustEl, itemIcon, menuScene, modal, soulIcon } from '../components/common';
import { ownedSouls, sellSouls } from '../../systems/soulstones';
import { xpToNext } from '../../systems/account';
import { addEnergy, currentEnergy, maxEnergy } from '../../systems/energy';
import { pendingOutput } from '../../systems/village';
import type { OwnedHero } from '../../systems/player';
import { fmt, h } from '../dom';
import type { Screen } from '../router';
import { logoEl } from './title';

/** The kingdom behind the home screen: ChatGPT's painting when delivered, a moonlit crystal bay until then. */
export const homeScene = () => (assets.url('bg.home_kingdom') ? 'bg.home_kingdom' : 'bg.starter.water');

/** Plain gold line icons for the bottom bar until ChatGPT's `icon.dock.*` set lands. */
const DOCK_GLYPH: Record<string, string> = {
  home: '<path d="M12 2.5 1.8 11.4l1.6 1.8L5 11.9V21h5v-6h4v6h5v-9.1l1.6 1.3 1.6-1.8-3.2-2.8V4h-3v2z"/>',
  units: '<path d="M12 2C6.8 2 4 5.8 4 11v7l5 3.5V14l-3-2.5V10h5v11.5h2V10h5v1.5L15 14v7.5l5-3.5v-7c0-5.200-2.8-9-8-9z"/>',
  enhance: '<path d="M2 8h5v-1.5h15V9c-3 .4-5.5 1.8-6 4.5l1.5 3.5H20v3H6v-3h2.5l1.5-3C6 14 2.8 12 2 8z"/>',
  evolve: '<path d="M12 2.5 21 10v4.5l-9-7.5-9 7.5V10z"/><path d="M12 10.5 21 18v4l-9-7.5L3 22v-4z"/>',
  inventory: '<path d="M9 5V3.5A1.5 1.5 0 0 1 10.5 2h3A1.5 1.5 0 0 1 15 3.5V5h1a4 4 0 0 1 4 4v3.5h-6V11h-4v1.5H4V9a4 4 0 0 1 4-4zM10.5 5h3V3.8h-3zM4 14h6v2h4v-2h6v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/>',
  menu: '<path d="M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z"/>',
};

function dockIcon(key: string): HTMLElement {
  const id = `icon.dock.${key}`;
  if (assets.url(id)) return spriteEl(id, { kind: 'icon', label: '', color: '#f3d98a' }, { height: 40, className: 'icon', alt: '' });
  const s = h('span.dock-glyph', { 'aria-hidden': 'true' });
  s.innerHTML = `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" fill="url(#dockGold)" stroke="#05071a" stroke-width=".7" paint-order="stroke"><defs><linearGradient id="dockGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".5" stop-color="#f0bf4c"/><stop offset="1" stop-color="#b87a22"/></linearGradient></defs>${DOCK_GLYPH[key]}</svg>`;
  return s;
}

/** The picture `id`, or `standIn` from the art the game already has. */
const iconOr = (id: string, standIn: string, size: number) =>
  spriteEl(assets.url(id) ? id : standIn, { kind: 'icon', label: '', color: '#6f9cff', shape: 'gem' }, { height: size, className: 'icon', alt: '' });

/** The unit on the home screen: the leader, or the first unit that has a full painting. */
function homeHero(): OwnedHero {
  const all = [...game.teamHeroes(), ...game.player.heroes];
  return all.find((o) => assets.url(bestTierAsset(assetIds.heroSplash, o.heroId, o.tier))) ?? all[0];
}

const villageReady = () => [...game.db.buildings.values()].some((b) => pendingOutput(game.db, game.player, b.id, Date.now()).full);
const expeditionReady = () => game.player.expeditions.active.some((a) => a.endsAt <= Date.now());

export const menuScreen: Screen = ({ navigate, has }) => {
  if (!game.player.heroes.length) { navigate('starter'); return { el: h('main.screen') }; }
  const p = game.player;
  const cur = currencyBar(true);
  const hero = homeHero();
  const def = game.db.hero(hero.heroId);
  const level = p.progress.summonerLevel ?? 1;
  const xp = p.progress.summonerXp ?? 0;

  // Energy, called stamina in the design. The number and the bar follow the clock.
  const staText = h('b');
  const staFill = h('span.hb-fill');

  /** Small button at the right edge. Its badge shows only while something is really waiting there. */
  const side = (key: string, label: string, standIn: string, route: string, waiting?: () => boolean) => {
    const badge = h('i.side-badge', { hidden: true }, '!');
    const el = h('button.home-side-btn', { type: 'button', onclick: () => navigate(route) }, iconOr(`icon.home.${key}`, standIn, 46), badge, h('span', null, label));
    return { el, tick: () => { const on = !!waiting?.(); badge.hidden = !on; el.setAttribute('aria-label', on ? `${label}, ready to collect` : label); } };
  };
  const sides = [
    side('village', 'Village', 'icon.nav.village', 'village', villageReady),
    side('expeditions', 'Expeditions', 'icon.item.booster_might', 'expeditions', expeditionReady),
    ...(has('roam') ? [side('explore', 'Explore', 'icon.map.camp', 'roam')] : []),
  ];

  const tick = () => {
    const now = currentEnergy(game.player), max = maxEnergy(game.player);
    staText.textContent = `${now} / ${max}`;
    staFill.style.width = `${Math.min(100, (now / max) * 100)}%`;
    sides.forEach((s) => s.tick());
  };
  tick();
  const timer = setInterval(tick, 1000);
  const off = game.events.on('change', tick);

  const tile = (key: string, label: string, standIn: string, onclick: () => void, soon = false) =>
    h('button.home-tile', { type: 'button', class: soon ? 'soon' : '', onclick }, iconOr(`icon.home.${key}`, standIn, 84), h('span.ht-label', null, label), soon ? h('span.ht-soon', null, 'Coming soon') : null);
  const dock = (key: string, label: string, onclick: () => void, on = false) =>
    h('button.home-tab', { type: 'button', class: on ? 'on' : '', 'aria-current': on ? 'page' : undefined, onclick }, dockIcon(key), h('span', null, label));

  const header = assets.url('ui.kit.home_header') ?? assets.url('ui.menu.header');
  const el = h('main.screen.home-screen', { style: { '--el': ELEMENT_COLORS[def.element] } as unknown as CSSStyleDeclaration },
    menuScene(homeScene(), 'bg.menu'),
    h('button.home-hero', { type: 'button', 'aria-label': `${def.name}, open unit`, onclick: () => navigate(`hero/${hero.uid}`) }, homeHeroArt(hero)),
    h('header.home-head', header ? { style: { backgroundImage: `url("${header}")` } } : { class: 'plain' },
      h('span.home-face', null, heroBustEl(hero.heroId, hero.tier)),
      h('div.home-id', null,
        h('div.home-name', null, h('small', null, `Lv. ${level}`), h('b', null, p.profile.name)),
        h('div.home-bar.exp', { 'aria-label': 'Experience' }, h('span.hb-fill', { style: { width: `${Math.min(100, (xp / xpToNext(level)) * 100)}%` } }), h('small', null, 'EXP'), h('b', null, `${fmt(xp)} / ${fmt(xpToNext(level))}`)),
        h('div.home-bar.sta', { 'aria-label': 'Energy' }, staFill, h('small', null, 'STA'), staText)),
      h('div.home-wallet', null, cur.el)),
    h('div.home-logo', null, logoEl(assets.url('ui.logo_crest') ? 132 : 102, assets.url('ui.logo_crest') ? 'ui.logo_crest' : 'ui.logo')),
    h('nav.home-side', { 'aria-label': 'Places' }, ...sides.map((s) => s.el)),
    h('div.home-foot', null,
      h('nav.home-tiles', { 'aria-label': 'Play' },
        tile('summon', 'Summon', 'icon.soul.dark.4', () => navigate('summon')),
        tile('quest', 'Quest', 'icon.kingdom_points', () => navigate('campaign')),
        tile('shop', 'Shop', 'icon.soul.water.4', () => game.toast('The shop is coming soon'), true)),
      h('nav.home-dock', { 'aria-label': 'Main' },
        dock('home', 'Home', () => {}, true),
        dock('units', 'Units', () => navigate('heroes')),
        dock('enhance', 'Enhance', () => navigate('heroes/feed')),
        dock('evolve', 'Evolve', () => navigate('heroes/evolve')),
        dock('inventory', 'Inventory', openBag),
        dock('menu', 'Menu', () => openMore(navigate, has)))),
  );
  return { el, dispose: () => { cur.dispose(); off(); clearInterval(timer); } };
};

/** The full painting, or the cut-out made for this screen when there is one. */
function homeHeroArt(o: OwnedHero): HTMLElement {
  const cutout = assetIds.heroHome(o.heroId, o.tier);
  const id = assets.url(cutout) ? cutout : bestTierAsset(assetIds.heroSplash, o.heroId, o.tier);
  return spriteEl(id, { kind: 'splash', heroId: o.heroId, tier: o.tier }, { height: 640, className: 'splash', alt: '' });
}

/** Everything that is not on the home screen itself. */
function openMore(navigate: (p: string) => void, has: (s: string) => boolean) {
  const go = (route: string) => { m.close(); navigate(route); };
  const place = (key: string, label: string, onclick: () => void) =>
    h('button.more-place', { type: 'button', onclick }, spriteEl(`icon.nav.${key}`, { kind: 'icon', label: label[0], color: '#1b8f88' }, { height: 60, className: 'icon', alt: '' }), h('span', null, label));
  /** Wide painted banner. Without a route it says so instead of pretending to work. */
  const banner = (key: string, label: string, sub: string, route?: string) => {
    const art = assets.url(`ui.modepill.${key}`);
    return h('button.mode-banner', { type: 'button', class: route ? '' : 'soon', onclick: () => (route ? go(route) : game.toast(`${label} is coming soon`)) },
      h('div.mb-art', art ? { style: { backgroundImage: `url("${art}")` } } : null),
      h('span.mb-text', null, h('span.mb-title', null, label), h('span.mb-sub', null, route ? sub : 'Coming soon')));
  };
  const m = modal(h('div.more', null,
    h('h2', null, 'Menu'),
    h('div.more-places', null, place('team', 'Team', () => go('team')), place('village', 'Village', () => go('village')), place('forge', 'Forge', () => go('forge'))),
    has('roam') ? banner('explore', 'Explore', 'Walk the open world', 'roam') : null,
    banner('expeditions', 'Expeditions', 'Send units out to gather', 'expeditions'),
    banner('world_map', 'World Map', 'Six acts, thirty chapters', 'world'),
    banner('dungeons', 'Dungeons', ''),
    banner('raids', 'Raids', ''),
    h('button.btn', { type: 'button', onclick: () => { m.close(); openSettings(navigate); } }, 'Settings')), { closeX: true });
}

/** Quick look at materials and resources. Opened from the Units screen. */
export function openBag() {
  const body = h('div.bag');
  modal(body, { closeX: true });
  function render() {
    const items = [...game.db.items.values()].filter((it) => !it.soul && (game.player.inventory[it.id] ?? 0) > 0);
    const souls = ownedSouls(game.db, game.player);
    const sell = (id: string, n: number) => { const g = game.update((p) => sellSouls(game.db, p, id, n)); if (g) game.toast(`Sold to the guild for ${fmt(g)} gold`, 'good'); render(); };
    body.replaceChildren(h('h2', null, 'Bag'),
      items.length ? h('div.bag-grid', null, ...items.map((it) => h('div.bag-item', { title: it.description }, itemIcon(it.id, 32), h('b', null, fmt(game.player.inventory[it.id] ?? 0)), h('span.small', null, it.name))))
        : h('p.small', null, 'Your bag is empty. Clear quests and send out expeditions to find materials.'),
      h('h3', null, 'Soul stones'),
      souls.length ? h('div', null,
        h('p.small', null, 'Tap a stone to sell one to the guild. Infuse them from a unit\'s page, or temper them at the Forge.'),
        h('div.soul-list', null, ...souls.map(({ itemId, qty }) => {
          const it = game.db.item(itemId);
          return h('button.soul-row', { onclick: () => sell(itemId, 1), title: it.description }, soulIcon(itemId, 30),
            h('span', null, h('div.sr-name', null, it.name), h('div.sr-sub', null, `Sells for ${fmt(it.soul!.gold)} gold`)), h('b.sr-qty', null, `×${qty}`));
        })),
        h('div.soul-actions', null, h('button.btn', { onclick: () => { for (const x of ownedSouls(game.db, game.player).filter((y) => game.db.item(y.itemId).soul!.quality === 'cracked')) sell(x.itemId, x.qty); } }, 'Sell all cracked')))
        : h('p.small', null, 'Monsters drop soul stones in their element\'s colour when you clear quests.'));
  }
  render();
}

/** A settings row: the label on the left, its choices on the right. */
function choiceRow(label: string, options: string[], picked: number, pick: (i: number) => void): HTMLElement {
  const buttons = options.map((o, i) => h('button.seg', { type: 'button', class: i === picked ? 'on' : '', 'aria-pressed': String(i === picked), onclick: () => {
    pick(i);
    buttons.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', String(k === i)); });
  } }, o));
  return h('div.set-row', null, h('b', null, label), h('div.segmented', null, ...buttons));
}

function openSettings(navigate: (p: string) => void) {
  const name = h('input.input', { value: game.player.profile.name, maxLength: 16, 'aria-label': 'Player name' }) as HTMLInputElement;
  const io = h('textarea.input.save-io', { rows: 2, placeholder: 'Exported save appears here. Paste a save here to import it.' }) as HTMLTextAreaElement;
  const stats = assets.stats();
  const s = game.player.settings;
  const m = modal(h('div.settings', null,
    h('h2', null, 'Settings'),
    h('div.set-row', null, h('b', null, 'Name'), name,
      h('button.btn.btn-small', { onclick: () => { game.update((p) => { p.profile.name = name.value.trim() || 'Summoner'; }); game.toast('Name saved', 'good'); } }, 'Save')),
    choiceRow('Battle speed', ['1x', '2x'], s.battleSpeed === 1 ? 0 : 1, (i) => game.update((p) => { p.settings.battleSpeed = i === 0 ? 1 : 2; })),
    choiceRow('Tap sparkles', ['On', 'Off'], s.effects ? 0 : 1, (i) => game.update((p) => { p.settings.effects = i === 0; })),
    h('h3', null, 'Save data'),
    h('p.small', null, 'Progress saves by itself on this device. Export it to keep a backup or move to another device.'),
    io,
    h('div.set-actions', null,
      h('button.btn', { onclick: () => { io.value = serialize(game.player); io.select(); void navigator.clipboard?.writeText(io.value).catch(() => {}); game.toast('Save exported (copied if allowed)'); } }, 'Export'),
      h('button.btn', { onclick: () => { try { const p = deserialize(io.value.trim()); game.update((cur) => Object.assign(cur, p)); game.toast('Save imported', 'good'); m.close(); navigate('menu'); } catch (e) { game.toast(`Import failed: ${(e as Error).message}`, 'bad'); } } }, 'Import'),
      h('button.btn.danger', { onclick: () => confirmDialog('Erase all progress on this device?', 'Erase', () => { game.reset(); m.close(); navigate('menu'); }) }, 'Reset')),
    h('details.dev', null,
      h('summary', null, 'Developer tools'),
      h('p.small', null, `Art registry: ${Object.entries(stats).map(([k, v]) => `${v} ${k}`).join(', ')}.`),
      h('div.set-actions', null,
        h('button.btn.btn-small', { onclick: () => { game.update((p) => { p.currencies.gems += 5000; p.currencies.gold += 200000; p.currencies.orbs += 5000; addEnergy(p, 100); for (const it of game.db.items.values()) p.inventory[it.id] = (p.inventory[it.id] ?? 0) + (it.kind === 'consumable' ? 20 : 60); }); game.toast('Granted gems, gold and materials', 'good'); } }, 'Resources'),
        h('button.btn.btn-small', { onclick: () => { game.update((p) => { for (const hero of p.heroes) hero.level = game.db.heroTier(hero.heroId, hero.tier).maxLevel; }); game.toast('All heroes at max level', 'good'); } }, 'Max levels'),
        h('button.btn.btn-small', { onclick: () => { game.update((p) => { for (const def of game.db.heroes.values()) { const owned = p.heroes.find((x) => x.heroId === def.id); if (owned) owned.tier = TIER_COUNT as 8; } }); game.toast('Owned heroes set to tier 8', 'good'); } }, 'Tier 8'))),
  ), { closeX: true });
}
