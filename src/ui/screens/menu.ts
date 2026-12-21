import { stageScale } from '../stage';
import { addEnergy } from '../../systems/energy';
import { game } from '../../core/game';
import { assets } from '../../assets/registry';
import { backgroundEl, spriteEl } from '../../assets/sprite';
import { serialize, deserialize } from '../../core/save';
import { TIER_COUNT } from '../../data/types';
import { confirmDialog, currencyBar, elementIcon, energyChip, heroSplashEl, itemIcon, modal } from '../components/common';
import { ELEMENT_COLORS } from '../../assets/placeholder';
import { TEAM_SIZE, type OwnedHero } from '../../systems/player';
import { logoEl } from './title';
import { fmt, h } from '../dom';
import type { Screen } from '../router';

interface Mode { key: string; label: string; sub: string; route?: string; color: string }

/** Swipeable game modes in the centre of the hub. Modes without a route show as "coming soon". */
const MODES: Mode[] = [
  { key: 'quest', label: 'Quest', sub: 'Story campaign through the Orc Frontier', route: 'campaign', color: '#c96a2a' },
  { key: 'expeditions', label: 'Expeditions', sub: 'Send units out to gather resources', route: 'expeditions', color: '#2f9a6a' },
  { key: 'world_map', label: 'World Map', sub: 'Roam the regions and hunt for loot', color: '#3b8fd9' },
  { key: 'dungeons', label: 'Dungeons', sub: 'Farm evolution materials', color: '#6b5bbf' },
  { key: 'raids', label: 'Raids', sub: 'Massive bosses, huge rewards', color: '#c92a3a' },
];

/** Bottom navigation bar. */
const DOCK: { key: string; label: string; route: string; color: string }[] = [
  { key: 'village', label: 'Village', route: 'village', color: '#b07a4a' },
  { key: 'units', label: 'Units', route: 'heroes', color: '#3b8fd9' },
  { key: 'summon', label: 'Summon', route: 'summon', color: '#8a52c9' },
  { key: 'equipment', label: 'Forge', route: 'forge', color: '#9fb0c0' },
  { key: 'team', label: 'Team', route: 'team', color: '#c9a54a' },
];

const CAROUSEL_KEY = 'mythic-saga.hub-mode';

function navIcon(key: string, label: string, color: string, height: number) {
  return spriteEl(`icon.nav.${key}`, { kind: 'icon', label: label[0], color, shape: 'square' }, { height, className: 'icon', alt: '' });
}

/** A mode banner: ChatGPT's `ui.mode.<key>` art when delivered, otherwise a gradient with the mode's icon. */
function modeArt(m: Mode): HTMLElement {
  const url = assets.url(`ui.mode.${m.key}`);
  const art = h('div.mode-art', { style: { '--mode': m.color } as unknown as CSSStyleDeclaration });
  if (url) art.style.backgroundImage = `url(${url})`;
  else art.append(h('div.mode-rune'), navIcon(m.key, m.label, m.color, 88));
  return art;
}

/** Tall team card showing the unit's splash art, leader ribbon and element badge. */
function teamCard(o: OwnedHero | undefined, index: number, navigate: (p: string) => void): HTMLElement {
  if (!o) return h('button.team-card.empty', { onclick: () => navigate('team'), 'aria-label': 'Add a unit to the team' }, h('span.plus', null, '+'), h('span.small', null, 'Add unit'));
  const def = game.db.hero(o.heroId);
  return h('button.team-card', {
    class: `el-${def.element}`, style: { '--el': ELEMENT_COLORS[def.element] } as unknown as CSSStyleDeclaration,
    onclick: () => navigate(`hero/${o.uid}`), 'aria-label': `${def.name}, tier ${o.tier}`,
  },
    h('div.card-splash', null, heroSplashEl(o.heroId, o.tier, 200)),
    index === 0 ? h('span.leader-ribbon', null, 'Leader') : null,
    h('div.card-foot', null, h('b', null, def.name), h('span', null, `T${o.tier} · Lv ${o.level}`)),
    h('span.card-el', null, elementIcon(def.element, 20)));
}

export const menuScreen: Screen = ({ navigate }) => {
  if (!game.player.heroes.length) { navigate('starter'); return { el: h('main.screen') }; }
  const p = game.player;
  const cur = currencyBar();
  const energy = energyChip();
  const team = game.teamHeroes();
  const cleared = p.progress.clearedStages.length;
  const totalStages = game.db.stages.size;

  // Mode carousel: a transform-driven swipe. The rail follows the finger 1:1 and settles with one
  // eased animation, and card scale is computed from position, so nothing fights a scroll snap.
  const dots = h('div.mode-dots', null, ...MODES.map(() => h('span')));
  const caption = h('p.mode-caption');
  let active = Math.min(MODES.length - 1, Math.max(0, Number(sessionStorage.getItem(CAROUSEL_KEY) ?? 0) || 0));
  let dragged = false;
  const cards = MODES.map((m, i) => h('button.mode-card', {
    class: m.route ? '' : 'soon',
    onclick: () => {
      if (dragged) return;
      if (i !== active) { goTo(i); return; }
      if (m.route) navigate(m.route); else game.toast(`${m.label} is coming soon`);
    },
  }, modeArt(m), h('span.mode-title', null, m.label), m.route ? null : h('span.mode-soon', null, 'Coming soon')));
  const rail = h('div.mode-rail', null, ...cards);
  const track = h('div.mode-track', null, rail);
  const CARD_W = 300, GAP = 12, STEP = CARD_W + GAP;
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

  const el = h('main.screen.hub-screen', null,
    backgroundEl('bg.hub'),
    h('div.hub-motes', { 'aria-hidden': 'true' }, ...Array.from({ length: 14 }, (_, i) => h('span', { style: { left: `${(i * 37) % 100}%`, animationDelay: `${(i * 0.9) % 7}s`, animationDuration: `${7 + (i % 5)}s` } }))),
    h('header.hub-top', null,
      h('div.profile-panel', null,
        h('span.player-name', null, p.profile.name),
        h('div.rank-row', null, h('span.rank', null, `Chapter 1`), h('span.small', null, `${cleared}/${totalStages} stages`)),
        h('div.bar.rank-bar', null, h('div.fill', { style: { width: `${(cleared / Math.max(1, totalStages)) * 100}%` } }))),
      h('div.hub-logo', null, logoEl(64)),
      h('div.hub-wallet', null, h('div.wallet-stack', null, cur.el, energy.el), h('button.btn.btn-icon', { onclick: () => openSettings(navigate), 'aria-label': 'Settings' }, '⚙'))),
    h('section.team-strip', { 'aria-label': 'Your team' }, ...Array.from({ length: TEAM_SIZE }, (_, i) => teamCard(team[i], i, navigate))),
    h('div.hub-shortcuts', null,
      h('button.chip', { onclick: () => navigate('team') }, 'Edit team'),
      h('button.chip', { onclick: openBag }, 'Bag'),
      h('button.chip', { onclick: () => navigate('heroes') }, `${p.heroes.length} units`)),
    h('section.mode-carousel', null,
      h('div.mode-ring', { 'aria-hidden': 'true' }),
      h('button.mode-arrow.left', { onclick: () => goTo(active - 1), 'aria-label': 'Previous mode' }, '‹'),
      track,
      h('button.mode-arrow.right', { onclick: () => goTo(active + 1), 'aria-label': 'Next mode' }, '›'),
      dots),
    caption,
    h('nav.dock', null, ...DOCK.map((d) => h('button.dock-btn', { onclick: () => navigate(d.route) }, navIcon(d.key, d.label, d.color, 50), h('span', null, d.label)))),
  );
  return { el, dispose: () => { cur.dispose(); energy.dispose(); } };
};

/** Quick look at materials and resources. */
function openBag() {
  const items = [...game.db.items.values()].filter((it) => (game.player.inventory[it.id] ?? 0) > 0);
  const m = modal(h('div.bag', null, h('h2', null, 'Bag'),
    items.length ? h('div.bag-grid', null, ...items.map((it) => h('div.bag-item', { title: it.description }, itemIcon(it.id, 32), h('b', null, fmt(game.player.inventory[it.id] ?? 0)), h('span.small', null, it.name))))
      : h('p.small', null, 'Your bag is empty. Clear quests and send out expeditions to find materials.'),
    h('button.btn.primary', { onclick: () => m.close() }, 'Close')));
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
      h('button.btn', { onclick: () => { game.update((p) => { p.currencies.gems += 5000; p.currencies.gold += 200000; addEnergy(p, 100); for (const it of game.db.items.values()) p.inventory[it.id] = (p.inventory[it.id] ?? 0) + (it.kind === 'consumable' ? 20 : 60); }); game.toast('Granted gems, gold and materials', 'good'); } }, 'Grant resources'),
      h('button.btn', { onclick: () => { game.update((p) => { for (const hero of p.heroes) hero.level = game.db.heroTier(hero.heroId, hero.tier).maxLevel; }); game.toast('All heroes at max level', 'good'); } }, 'Max levels'),
      h('button.btn', { onclick: () => { game.update((p) => { for (const def of game.db.heroes.values()) { const owned = p.heroes.find((x) => x.heroId === def.id); if (owned) owned.tier = TIER_COUNT as 8; } }); game.toast('Owned heroes set to tier 8', 'good'); } }, 'Tier 8 preview'),
    ),
    h('button.btn.primary.close', { onclick: () => m.close() }, 'Close'),
  ));
}
