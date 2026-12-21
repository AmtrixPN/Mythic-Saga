import { game } from '../../core/game';
import { assets } from '../../assets/registry';
import { backgroundEl, spriteEl } from '../../assets/sprite';
import { serialize, deserialize } from '../../core/save';
import { TIER_COUNT } from '../../data/types';
import { confirmDialog, currencyBar, heroIdleSprite, modal } from '../components/common';
import { h } from '../dom';
import type { Screen } from '../router';

export const menuScreen: Screen = ({ navigate }) => {
  const cur = currencyBar();
  const leader = game.teamHeroes()[0];
  const logo = assets.url('ui.logo')
    ? spriteEl('ui.logo', { kind: 'icon', label: 'MS', color: '#c9a54a' }, { height: 120, className: 'logo-img', alt: 'Mythic Saga' })
    : h('div.logo-text', null, h('span.l1', null, 'Mythic'), h('span.l2', null, 'Saga'));
  const hint = game.player.heroes.length <= 1
    ? h('p.hint', null, 'Your grimoire stirs. Visit ', h('b', null, 'Summon'), ' to call your first allies, then set out on the ', h('b', null, 'Campaign'), '.')
    : null;

  const btn = (label: string, sub: string, path: string, cls = '') =>
    h('button.btn.menu-btn', { class: cls, onclick: () => navigate(path) }, h('span.label', null, label), h('span.sub', null, sub));

  const el = h('main.screen.menu-screen', null,
    backgroundEl('bg.main_menu'),
    h('div.menu-top', null, h('span.player-name', null, game.player.profile.name), cur.el),
    h('div.menu-hero', null, logo,
      leader ? h('div.menu-leader', null, heroIdleSprite(leader.heroId, leader.tier, 144), h('div.pedestal')) : null),
    hint,
    h('nav.menu-buttons', null,
      btn('Campaign', 'Chapter 1: Whispering Wilds', 'campaign', 'primary'),
      btn('Heroes', `${game.player.heroes.length} collected`, 'heroes'),
      btn('Summon', 'The Verdant Grimoire', 'summon', 'summon'),
      btn('Team', `${game.player.team.length}/5 heroes`, 'team'),
    ),
    h('button.btn.btn-ghost.settings-btn', { onclick: () => openSettings(navigate) }, '⚙ Settings'),
  );
  return { el, dispose: cur.dispose };
};

function openSettings(navigate: (p: string) => void) {
  const name = h('input.input', { value: game.player.profile.name, maxLength: 16, 'aria-label': 'Player name' }) as HTMLInputElement;
  const speed = h('button.btn', { onclick: () => { game.update((p) => { p.settings.battleSpeed = p.settings.battleSpeed === 1 ? 2 : 1; }); speed.textContent = `Battle speed: ${game.player.settings.battleSpeed}x`; } }, `Battle speed: ${game.player.settings.battleSpeed}x`);
  const io = h('textarea.input.save-io', { rows: 3, placeholder: 'Exported save appears here. Paste a save here to import it.' }) as HTMLTextAreaElement;
  const stats = assets.stats();
  const m = modal(h('div.settings', null,
    h('h2', null, 'Settings'),
    h('label.field', null, 'Name', name),
    h('button.btn', { onclick: () => { game.update((p) => { p.profile.name = name.value.trim() || 'Summoner'; }); game.toast('Name saved', 'good'); } }, 'Save name'),
    speed,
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
