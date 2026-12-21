import { game } from '../../core/game';
import { assets } from '../../assets/registry';
import { backgroundEl, spriteEl } from '../../assets/sprite';
import { serialize, deserialize } from '../../core/save';
import { TIER_COUNT } from '../../data/types';
import { confirmDialog, currencyBar, heroIdleSprite, modal } from '../components/common';
import { logoEl } from './title';
import { h } from '../dom';
import type { Screen } from '../router';

interface NavItem { key: string; label: string; sub: string; route?: string; color: string }

/** Main menu hub. Modes without a route yet show as "coming soon" so the layout is final. */
const NAV: NavItem[] = [
  { key: 'quest', label: 'Quest', sub: 'Story campaign', route: 'campaign', color: '#c9a54a' },
  { key: 'world_map', label: 'World Map', sub: 'Roam the regions', color: '#5fae4a' },
  { key: 'village', label: 'Village', sub: 'Build and upgrade', route: 'village', color: '#b07a4a' },
  { key: 'units', label: 'Units', sub: '', route: 'heroes', color: '#3b8fd9' },
  { key: 'summon', label: 'Summon', sub: 'The Verdant Grimoire', route: 'summon', color: '#8a52c9' },
  { key: 'expeditions', label: 'Expeditions', sub: 'Gather resources', route: 'expeditions', color: '#2f9a6a' },
  { key: 'equipment', label: 'Equipment', sub: 'Craft and equip', route: 'forge', color: '#9fb0c0' },
  { key: 'dungeons', label: 'Dungeons', sub: 'Farm materials', color: '#6b5bbf' },
  { key: 'raids', label: 'Raids', sub: 'Massive bosses', color: '#e8572a' },
];

export const menuScreen: Screen = ({ navigate }) => {
  if (!game.player.heroes.length) { navigate('starter'); return { el: h('main.screen') }; }
  const cur = currencyBar();
  const leader = game.teamHeroes()[0];
  const ldef = leader ? game.db.hero(leader.heroId) : null;
  NAV.find((n) => n.key === 'units')!.sub = `${game.player.heroes.length} collected · team ${game.player.team.length}/5`;

  const tile = (n: NavItem) => h('button.nav-tile', {
    class: n.route ? '' : 'soon',
    style: { '--tile': n.color } as unknown as CSSStyleDeclaration,
    onclick: () => (n.route ? navigate(n.route) : game.toast(`${n.label} is coming soon`)),
  },
    spriteEl(`icon.nav.${n.key}`, { kind: 'icon', label: n.label[0], color: n.color, shape: 'square' }, { height: 48, className: 'icon', alt: '' }),
    h('span.label', null, n.label),
    h('span.sub', null, n.route ? n.sub : 'Coming soon'));

  const el = h('main.screen.hub-screen', null,
    backgroundEl('bg.hub'),
    h('header.hub-top', null,
      h('div.profile', null, h('span.player-name', null, game.player.profile.name), h('span.small', null, `${game.player.progress.clearedStages.length} stages cleared`)),
      cur.el,
      h('button.btn.btn-icon', { onclick: () => openSettings(navigate), 'aria-label': 'Settings' }, '⚙')),
    h('section.hub-hero', null,
      h('div.hub-logo', null, logoEl(72)),
      leader && ldef ? h('button.hub-leader', { onclick: () => navigate(`hero/${leader.uid}`), 'aria-label': `Leader ${ldef.name}` },
        heroIdleSprite(leader.heroId, leader.tier, 128), h('div.pedestal'),
        h('div.leader-tag', null, h('b', null, ldef.name), h('span', null, ` ${ldef.epithet} · T${leader.tier} Lv ${leader.level}`))) : null),
    h('nav.nav-grid', null, ...NAV.map(tile)),
  );
  return { el, dispose: cur.dispose };
};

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
      h('button.btn', { onclick: () => { game.update((p) => { p.currencies.gems += 5000; p.currencies.gold += 200000; for (const it of game.db.items.values()) p.inventory[it.id] = (p.inventory[it.id] ?? 0) + (it.kind === 'consumable' ? 20 : 60); }); game.toast('Granted gems, gold and materials', 'good'); } }, 'Grant resources'),
      h('button.btn', { onclick: () => { game.update((p) => { for (const hero of p.heroes) hero.level = game.db.heroTier(hero.heroId, hero.tier).maxLevel; }); game.toast('All heroes at max level', 'good'); } }, 'Max levels'),
      h('button.btn', { onclick: () => { game.update((p) => { for (const def of game.db.heroes.values()) { const owned = p.heroes.find((x) => x.heroId === def.id); if (owned) owned.tier = TIER_COUNT as 8; } }); game.toast('Owned heroes set to tier 8', 'good'); } }, 'Tier 8 preview'),
    ),
    h('button.btn.primary.close', { onclick: () => m.close() }, 'Close'),
  ));
}
