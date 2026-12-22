import { compactButton } from '../components/kit';
import { stageScale } from '../stage';
import { addEnergy } from '../../systems/energy';
import { game } from '../../core/game';
import { assets } from '../../assets/registry';
import { backgroundEl, spriteEl } from '../../assets/sprite';
import { serialize, deserialize } from '../../core/save';
import { TIER_COUNT } from '../../data/types';
import { confirmDialog, currencyBar, elementIcon, energyChip, heroBustEl, itemIcon, modal, soulIcon } from '../components/common';
import { currentStage } from '../../systems/story';
import { ROMAN } from './world';
import { ownedSouls, sellSouls } from '../../systems/soulstones';
import { xpToNext } from '../../systems/account';
import { ELEMENT_COLORS } from '../../assets/placeholder';
import { TEAM_SIZE, type OwnedHero } from '../../systems/player';
import { fmt, h } from '../dom';
import type { Screen } from '../router';

interface Mode { key: string; label: string; sub: string; route?: string; color: string; art?: string }

/** Swipeable game modes in the centre of the hub. Modes without a route show as "coming soon". */
const MODES: Mode[] = [
  { key: 'quest', label: 'Quest', sub: 'Follow the story', route: 'campaign', color: '#c96a2a' },
  { key: 'explore', label: 'Explore', sub: 'Roam the Whispering Wilds', route: 'roam', color: '#3a7a3a', art: 'bg.battle.forest' },
  { key: 'expeditions', label: 'Expeditions', sub: 'Send units out to gather resources', route: 'expeditions', color: '#2f9a6a' },
  { key: 'world_map', label: 'World Map', sub: 'Six acts, thirty chapters', route: 'world', color: '#3b8fd9' },
  { key: 'dungeons', label: 'Dungeons', sub: 'Farm evolution materials', color: '#6b5bbf' },
  { key: 'raids', label: 'Raids', sub: 'Massive bosses, huge rewards', color: '#c92a3a' },
];

/** Bottom navigation bar. */
const DOCK: { key: string; label: string; route: string; color: string }[] = [
  { key: 'village', label: 'Village', route: 'village', color: '#b07a4a' },
  { key: 'units', label: 'Units', route: 'heroes', color: '#3b8fd9' },
  { key: 'summon', label: 'Summon', route: 'summon', color: '#8a52c9' },
  { key: 'forge', label: 'Forge', route: 'forge', color: '#9fb0c0' },
  { key: 'team', label: 'Team', route: 'team', color: '#c9a54a' },
];

const CAROUSEL_KEY = 'mythic-saga.hub-mode';

function navIcon(key: string, label: string, color: string, height: number) {
  return spriteEl(`icon.nav.${key}`, { kind: 'icon', label: label[0], color, shape: 'square' }, { height, className: 'icon', alt: '' });
}

/** A mode banner: ChatGPT's `ui.mode.<key>` art when delivered, otherwise a gradient with the mode's icon. */
function modeArt(m: Mode): HTMLElement {
  // The pill-shaped banner (batch 5) wins; the older square banner is the fallback.
  const url = assets.url(`ui.modepill.${m.key}`) ?? assets.url(`ui.mode.${m.key}`) ?? (m.art ? assets.url(m.art) : null);
  const art = h('div.mode-art', { style: { '--mode': m.color } as unknown as CSSStyleDeclaration });
  if (url) art.style.backgroundImage = `url(${url})`;
  else art.append(h('div.mode-rune'), navIcon(m.key, m.label, m.color, 88));
  return art;
}

/** Tall team card: a zoomed bust of the unit's splash art with just the name, like a character select. */
function teamCard(o: OwnedHero | undefined, index: number, navigate: (p: string) => void): HTMLElement {
  if (!o) return h('button.team-card.empty', { onclick: () => navigate('team'), 'aria-label': 'Add a unit to the team' }, h('span.plus', null, '+'));
  const def = game.db.hero(o.heroId);
  return h('button.team-card', {
    class: `el-${def.element}${index === 0 ? ' leader' : ''}`,
    style: { '--el': ELEMENT_COLORS[def.element], '--i': String(index) } as unknown as CSSStyleDeclaration,
    onclick: () => navigate(`hero/${o.uid}`), 'aria-label': `${def.name}${index === 0 ? ', leader' : ''}`,
  },
    heroBustEl(o.heroId, o.tier),
    h('span.card-el', null, elementIcon(def.element, 18)),
    index === 0 ? h('span.leader-crown', { 'aria-hidden': 'true' }, '♛') : null,
    h('span.card-stars', { 'aria-label': `Tier ${o.tier}` }, '★'.repeat(o.tier)),
    h('b.card-name.tx-name', null, def.name));
}

/**
 * The menu scene behind the hub. ChatGPT's `bg.menu` painting when delivered; until then a clean
 * animated stand-in: a fortress gate with a glowing portal, drifting clouds and swaying banners.
 */
export function menuBackdrop(): HTMLElement {
  if (assets.url('bg.menu')) return h('div.menu-scene.painted', null, backgroundEl('bg.menu'), h('div.scene-glow'));
  const svg = `
<svg viewBox="0 0 420 900" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d2a3a"/><stop offset="0.55" stop-color="#1d5552"/><stop offset="0.8" stop-color="#e2a85a"/></linearGradient>
    <linearGradient id="stone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d6b78"/><stop offset="1" stop-color="#2c3640"/></linearGradient>
    <radialGradient id="portal" cx="0.5" cy="0.55" r="0.6"><stop offset="0" stop-color="#d8fff4"/><stop offset="0.35" stop-color="#58e0c8"/><stop offset="1" stop-color="#1d5552" stop-opacity="0"/></radialGradient>
    <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f6b3e"/><stop offset="1" stop-color="#14301c"/></linearGradient>
  </defs>
  <rect width="420" height="900" fill="url(#sky)"/>
  <g class="clouds"><ellipse cx="60" cy="140" rx="70" ry="16" fill="#ffffff22"/><ellipse cx="330" cy="90" rx="90" ry="18" fill="#ffffff1c"/><ellipse cx="220" cy="210" rx="60" ry="12" fill="#ffffff18"/></g>
  <path d="M0 560 L60 470 L110 520 L170 430 L230 510 L290 450 L350 520 L420 460 L420 640 L0 640 Z" fill="#183c3a"/>
  <rect x="0" y="600" width="420" height="300" fill="url(#ground)"/>
  <g class="gate">
    <rect x="40" y="250" width="86" height="400" fill="url(#stone)" stroke="#c9a54a" stroke-width="3"/>
    <rect x="294" y="250" width="86" height="400" fill="url(#stone)" stroke="#c9a54a" stroke-width="3"/>
    <path d="M30 250 h106 l-8 -26 h-90 z M284 250 h106 l-8 -26 h-90 z" fill="#c9a54a"/>
    <path d="M38 224 l12 -40 l12 40 z M72 224 l12 -54 l12 54 z M106 224 l12 -40 l12 40 z M292 224 l12 -40 l12 40 z M326 224 l12 -54 l12 54 z M360 224 l12 -40 l12 40 z" fill="#2c3640" stroke="#c9a54a" stroke-width="2"/>
    <path d="M126 650 V380 Q210 250 294 380 V650 Z" fill="#1a2028" stroke="#c9a54a" stroke-width="5"/>
    <path class="portal" d="M140 650 V385 Q210 275 280 385 V650 Z" fill="url(#portal)"/>
    <circle class="rune" cx="210" cy="420" r="46" fill="none" stroke="#f3d98a" stroke-width="2" stroke-dasharray="6 8"/>
    <path d="M118 372 Q210 236 302 372" fill="none" stroke="#f3d98a" stroke-width="3"/>
  </g>
  <g class="banner b1"><path d="M58 290 h50 v120 l-25 -18 l-25 18 z" fill="#1d5552" stroke="#c9a54a" stroke-width="3"/><circle cx="83" cy="335" r="11" fill="none" stroke="#f3d98a" stroke-width="3"/></g>
  <g class="banner b2"><path d="M312 290 h50 v120 l-25 -18 l-25 18 z" fill="#1d5552" stroke="#c9a54a" stroke-width="3"/><circle cx="337" cy="335" r="11" fill="none" stroke="#f3d98a" stroke-width="3"/></g>
  <path d="M0 700 Q210 660 420 700 V900 H0 Z" fill="#102418"/>
</svg>`;
  const scene = h('div.menu-scene');
  scene.innerHTML = svg;
  return scene;
}

export const menuScreen: Screen = ({ navigate }) => {
  if (!game.player.heroes.length) { navigate('starter'); return { el: h('main.screen') }; }
  const p = game.player;
  const cur = currencyBar();
  const energy = energyChip();
  const team = game.teamHeroes();

  // Mode carousel: a transform-driven swipe. The rail follows the finger 1:1 and settles with one
  // eased animation, and card scale is computed from position, so nothing fights a scroll snap.
  const dots = h('div.mode-dots', null, ...MODES.map(() => h('span')));
  const caption = h('p.mode-caption');
  let active = Math.min(MODES.length - 1, Math.max(0, Number(sessionStorage.getItem(CAROUSEL_KEY) ?? 0) || 0));
  let dragged = false;
  const at = game.db.chapter(currentStage(game.db, game.player).chapter);
  const cards = MODES.map((m, i) => h('button.mode-card', {
    class: m.route ? '' : 'soon',
    onclick: () => {
      if (dragged) return;
      if (i !== active) { goTo(i); return; }
      if (m.route) navigate(m.route); else game.toast(`${m.label} is coming soon`);
    },
  }, modeArt(m), h('span.mode-title', null, m.label), h('span.mode-sub', null, m.key === 'quest' ? `Act ${ROMAN[at.act ?? 1]} · ${at.name}` : m.sub), m.route ? null : h('span.mode-soon', null, 'Coming soon')));
  const rail = h('div.mode-rail', null, ...cards);
  const track = h('div.mode-track', null, rail);
  const CARD_W = 300, GAP = 14, STEP = CARD_W + GAP;
  /** pos is a fractional card index: 0 = first card centred. */
  const paint = (pos: number) => {
    rail.style.transform = `translate3d(${-pos * STEP}px, 0, 0)`;
    cards.forEach((c, k) => {
      const d = Math.min(1, Math.abs(k - pos));
      c.style.transform = `scale(${1 - 0.16 * d})`;
      c.style.opacity = String(1 - 0.5 * d);
      c.style.filter = d > 0.01 ? `saturate(${1 - 0.4 * d}) brightness(${1 - 0.2 * d})` : '';
    });
  };
  const setActive = (i: number) => {
    active = i;
    cards.forEach((c, k) => c.classList.toggle('active', k === i));
    [...dots.children].forEach((d, k) => d.classList.toggle('on', k === i));
    caption.textContent = MODES[i].sub;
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
  const el = h('main.screen.hub-screen.hub-v2', null,
    menuBackdrop(),
    h('div.hub-motes', { 'aria-hidden': 'true' }, ...Array.from({ length: 14 }, (_, i) => h('span', { style: { left: `${(i * 37) % 100}%`, animationDelay: `${(i * 0.9) % 7}s`, animationDuration: `${7 + (i % 5)}s` } }))),
    h('header.hub-top', null,
      h('div.level-panel', null,
        h('span.level-badge', null, h('small', null, 'Lv'), String(level)),
        h('div.level-info', null,
          h('span.player-name.tx-gold', null, p.profile.name),
          h('div.bar.xp.level-bar', null, h('div.fill', { style: { width: `${(xp / xpToNext(level)) * 100}%` } })),
          h('span.level-xp.tx-teal', null, `EXP ${xp} / ${xpToNext(level)}`))),
      // Right side, two rows (Zane's sketch): gems and gold above, energy and settings below.
      h('div.wallet-panel', null,
        h('div.wallet-row', null, cur.el),
        h('div.wallet-row', null, energy.el,
          settingsBtn))),
    h('div.team-frame.gframe', null,
      h('section.team-strip', { 'aria-label': 'Your team' }, ...Array.from({ length: TEAM_SIZE }, (_, i) => teamCard(team[i], i, navigate)))),
    h('section.mode-carousel', null, h('div.mode-frame.gframe', null, track), dots),
    // Bottom bar: five real framed buttons (Summon raised and gold), not loose circle icons.
    h('nav.dock.dock-v2', null, ...DOCK.map((d) => h('button.dock-btn', { class: d.key === 'summon' ? 'main' : '', onclick: () => navigate(d.route) }, navIcon(d.key, d.label, d.color, 44), h('span.tx-gold', null, d.label)))),
  );
  return { el, dispose: () => { cur.dispose(); energy.dispose(); } };
};

/** Quick look at materials and resources. Opened from the Units screen. */
export function openBag() {
  const body = h('div.bag');
  const m = modal(body, { closeX: true });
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
        : h('p.small', null, 'Monsters drop soul stones in their element\'s colour when you clear quests.'),
      h('button.btn.primary', { onclick: () => m.close() }, 'Close'));
  }
  render();
}

function openSettings(navigate: (p: string) => void) {
  const name = h('input.input', { value: game.player.profile.name, maxLength: 16, 'aria-label': 'Player name' }) as HTMLInputElement;
  const speed = h('button.btn', { onclick: () => { game.update((p) => { p.settings.battleSpeed = p.settings.battleSpeed === 1 ? 2 : 1; }); speed.textContent = `Battle speed: ${game.player.settings.battleSpeed}x`; } }, `Battle speed: ${game.player.settings.battleSpeed}x`);
  const effects = h('button.btn', { onclick: () => { game.update((p) => { p.settings.effects = !p.settings.effects; }); effects.textContent = `Tap sparkles: ${game.player.settings.effects ? 'on' : 'off'}`; } }, `Tap sparkles: ${game.player.settings.effects ? 'on' : 'off'}`);
  const io = h('textarea.input.save-io', { rows: 3, placeholder: 'Exported save appears here. Paste a save here to import it.' }) as HTMLTextAreaElement;
  const stats = assets.stats();
  const m = modal(h('div.settings', null,
    h('h2', null, 'Settings'),
    h('label.field', null, 'Name', name),
    h('button.btn', { onclick: () => { game.update((p) => { p.profile.name = name.value.trim() || 'Summoner'; }); game.toast('Name saved', 'good'); } }, 'Save name'),
    speed,
    effects,
    h('h3', null, 'Save data'),
    h('p.small', null, 'Progress saves automatically on this device. Export to back it up or move it to another device.'),
    io,
    h('div.row', null,
      h('button.btn', { onclick: () => { io.value = serialize(game.player); io.select(); void navigator.clipboard?.writeText(io.value).catch(() => {}); game.toast('Save exported (copied if allowed)'); } }, 'Export'),
      h('button.btn', { onclick: () => { try { const p = deserialize(io.value.trim()); game.update((cur) => Object.assign(cur, p)); game.toast('Save imported', 'good'); m.close(); navigate('menu'); } catch (e) { game.toast(`Import failed: ${(e as Error).message}`, 'bad'); } } }, 'Import'),
      h('button.btn.danger', { onclick: () => confirmDialog('Erase all progress on this device?', 'Erase', () => { game.reset(); m.close(); navigate('menu'); }) }, 'Reset'),
    ),
    h('h3', null, 'Developer tools (playtest only)'),
    h('p.small', null, `Art registry: ${Object.entries(stats).map(([k, v]) => `${v} ${k}`).join(', ')}.`),
    h('div.row', null,
      h('button.btn', { onclick: () => { game.update((p) => { p.currencies.gems += 5000; p.currencies.gold += 200000; p.currencies.orbs += 5000; addEnergy(p, 100); for (const it of game.db.items.values()) p.inventory[it.id] = (p.inventory[it.id] ?? 0) + (it.kind === 'consumable' ? 20 : 60); }); game.toast('Granted gems, gold and materials', 'good'); } }, 'Grant resources'),
      h('button.btn', { onclick: () => { game.update((p) => { for (const hero of p.heroes) hero.level = game.db.heroTier(hero.heroId, hero.tier).maxLevel; }); game.toast('All heroes at max level', 'good'); } }, 'Max levels'),
      h('button.btn', { onclick: () => { game.update((p) => { for (const def of game.db.heroes.values()) { const owned = p.heroes.find((x) => x.heroId === def.id); if (owned) owned.tier = TIER_COUNT as 8; } }); game.toast('Owned heroes set to tier 8', 'good'); } }, 'Tier 8 preview'),
    ),
    h('button.btn.primary.close', { onclick: () => m.close() }, 'Close'),
  ), { closeX: true });
}
