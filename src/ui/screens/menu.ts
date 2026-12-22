import { compactButton } from '../components/kit';
import { stageScale } from '../stage';
import { addEnergy } from '../../systems/energy';
import { game } from '../../core/game';
import { assets } from '../../assets/registry';
import { spriteEl } from '../../assets/sprite';
import { serialize, deserialize } from '../../core/save';
import { TIER_COUNT } from '../../data/types';
import { confirmDialog, currencyBar, emptyPillar, energyChip, itemIcon, menuScene, modal, soulIcon, unitPillar } from '../components/common';
import { currentStage } from '../../systems/story';
import { ROMAN } from './world';
import { ownedSouls, sellSouls } from '../../systems/soulstones';
import { xpToNext } from '../../systems/account';
import { TEAM_SIZE } from '../../systems/player';
import { fmt, h } from '../dom';
import type { Screen } from '../router';

interface Mode { key: string; label: string; sub: string; route?: string; art?: string }

/** Swipeable game modes in the centre of the hub. Modes without a route show as "coming soon". */
const MODES: Mode[] = [
  { key: 'quest', label: 'Quest', sub: 'Follow the story', route: 'campaign' },
  { key: 'explore', label: 'Explore', sub: 'Roam the Whispering Wilds', route: 'roam', art: 'bg.battle.forest' },
  { key: 'expeditions', label: 'Expeditions', sub: 'Send units out to gather resources', route: 'expeditions' },
  { key: 'world_map', label: 'World Map', sub: 'Six acts, thirty chapters', route: 'world' },
  { key: 'dungeons', label: 'Dungeons', sub: 'Farm evolution materials' },
  { key: 'raids', label: 'Raids', sub: 'Massive bosses, huge rewards' },
];

/** Bottom navigation bar. */
const DOCK: { key: string; label: string; route: string }[] = [
  { key: 'village', label: 'Village', route: 'village' },
  { key: 'units', label: 'Units', route: 'heroes' },
  { key: 'summon', label: 'Summon', route: 'summon' },
  { key: 'forge', label: 'Forge', route: 'forge' },
  { key: 'team', label: 'Team', route: 'team' },
];

const CAROUSEL_KEY = 'mythic-saga.hub-mode';

/** A mode banner: ChatGPT's wide painting, or plain deep teal until it is delivered. */
function modeArt(m: Mode): HTMLElement {
  const url = assets.url(`ui.modepill.${m.key}`) ?? assets.url(`ui.mode.${m.key}`) ?? (m.art ? assets.url(m.art) : null);
  const art = h('div.mb-art');
  if (url) art.style.backgroundImage = `url(${url})`;
  return art;
}

export const menuScreen: Screen = ({ navigate }) => {
  if (!game.player.heroes.length) { navigate('starter'); return { el: h('main.screen') }; }
  const p = game.player;
  const cur = currencyBar();
  const energy = energyChip();
  const team = game.teamHeroes();

  // Mode carousel: a transform-driven swipe. The rail follows the finger 1:1 and settles with one
  // eased animation, and card scale is computed from position, so nothing fights a scroll snap.
  const dots = h('div.home-dots', null, ...MODES.map(() => h('span')));
  let active = Math.min(MODES.length - 1, Math.max(0, Number(sessionStorage.getItem(CAROUSEL_KEY) ?? 0) || 0));
  let dragged = false;
  const at = game.db.chapter(currentStage(game.db, game.player).chapter);
  const cards = MODES.map((m, i) => h('button.mode-banner', {
    class: m.route ? '' : 'soon',
    onclick: () => {
      if (dragged) return;
      if (i !== active) { goTo(i); return; }
      if (m.route) navigate(m.route); else game.toast(`${m.label} is coming soon`);
    },
  }, modeArt(m),
    h('span.mb-text', null, h('span.mb-title', null, m.label), h('span.mb-sub', null, m.key === 'quest' ? `Act ${ROMAN[at.act ?? 1]} · ${at.name}` : m.route ? m.sub : 'Coming soon'))));
  const rail = h('div.bn-rail', null, ...cards);
  const track = h('div.bn-track', null, rail);
  const CARD_W = 324, GAP = 6, STEP = CARD_W + GAP;
  /** pos is a fractional card index: 0 = first card centred. */
  const paint = (pos: number) => {
    rail.style.transform = `translate3d(${-pos * STEP}px, 0, 0)`;
    cards.forEach((c, k) => {
      const d = Math.min(1, Math.abs(k - pos));
      c.style.transform = `scale(${1 - 0.12 * d})`;
      c.style.opacity = String(1 - 0.5 * d);
    });
  };
  const setActive = (i: number) => {
    active = i;
    cards.forEach((c, k) => c.classList.toggle('active', k === i));
    [...dots.children].forEach((d, k) => d.classList.toggle('on', k === i));
    try { sessionStorage.setItem(CAROUSEL_KEY, String(i)); } catch { /* ignore */ }
  };
  const goTo = (i: number, animate = true) => {
    const next = Math.max(0, Math.min(MODES.length - 1, i));
    track.classList.toggle('settling', animate);
    setActive(next);
    paint(next);
  };
  let startX = 0, startY = 0, startT = 0, pointer = -1, horizontal: boolean | null = null;
  track.addEventListener('pointerdown', (e) => {
    pointer = e.pointerId; startX = e.clientX; startY = e.clientY; startT = performance.now();
    horizontal = null; dragged = false;
  });
  track.addEventListener('pointermove', (e) => {
    if (e.pointerId !== pointer) return;
    const dx = e.clientX - startX, dy = e.clientY - startY;
    if (horizontal === null && Math.hypot(dx, dy) > 8) {
      horizontal = Math.abs(dx) > Math.abs(dy);
      if (horizontal) { dragged = true; track.setPointerCapture(pointer); track.classList.remove('settling'); }
    }
    if (!horizontal) return;
    // Pointer deltas are in screen pixels; the stage is scaled, so convert.
    let pos = active - dx / stageScale() / STEP;
    if (pos < 0) pos *= 0.3; else if (pos > MODES.length - 1) pos = MODES.length - 1 + (pos - (MODES.length - 1)) * 0.3;
    paint(pos);
  });
  const release = (e: PointerEvent) => {
    if (e.pointerId !== pointer) return;
    pointer = -1;
    if (!horizontal) return;
    const dx = (e.clientX - startX) / stageScale();
    const v = dx / Math.max(1, performance.now() - startT); // stage px per ms
    let i = Math.round(active - dx / STEP);
    if (i === active && Math.abs(v) > 0.35) i = active - Math.sign(v);
    goTo(i);
    setTimeout(() => { dragged = false; }, 0);
  };
  track.addEventListener('pointerup', release);
  track.addEventListener('pointercancel', release);
  goTo(active, false);

  const level = p.progress.summonerLevel ?? 1;
  const xp = p.progress.summonerXp ?? 0;
  const settingsBtn = compactButton('round', '⚙\uFE0E', 'Settings', () => openSettings(navigate));
  settingsBtn.classList.add('settings-btn');
  const el = h('main.screen.home-screen', null,
    menuScene(assets.url('bg.menu_hall') ? 'bg.menu_hall' : 'bg.expedition_hall', 'bg.menu'),
    h('header.home-top', null,
      h('div.home-id', null,
        h('span.home-level', { 'aria-label': `Level ${level}` }, h('small', null, 'Lv'), h('b', null, String(level))),
        h('div.home-name', null,
          h('b', null, p.profile.name),
          h('div.bar.xp', null, h('div.fill', { style: { width: `${(xp / xpToNext(level)) * 100}%` } })),
          h('small', null, `${xp} / ${xpToNext(level)} XP`)),
        settingsBtn),
      h('div.home-wallet', null, cur.el, energy.el)),
    h('section.home-team', { 'aria-label': 'Your team' }, ...Array.from({ length: TEAM_SIZE }, (_, i) => (team[i] ? unitPillar(team[i], { leader: i === 0, onClick: () => navigate(`hero/${team[i].uid}`) }) : emptyPillar(() => navigate('team'))))),
    h('section.home-modes', null, track, dots),
    h('nav.home-dock', null, ...DOCK.map((d) => h('button.dock-item', { class: d.key === 'summon' ? 'main' : '', onclick: () => navigate(d.route) },
      spriteEl(`icon.nav.${d.key}`, { kind: 'icon', label: d.label[0], color: '#1b8f88', shape: 'circle' }, { height: 52, className: 'icon', alt: '' }), h('span', null, d.label)))),
  );
  return { el, dispose: () => { cur.dispose(); energy.dispose(); } };
};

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
