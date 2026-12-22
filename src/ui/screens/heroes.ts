import { game } from '../../core/game';
import { recruitConfig } from '../../data/content';
import { backgroundEl } from '../../assets/sprite';
import type { OwnedHero } from '../../systems/player';
import { busyUnits } from '../../systems/expeditions';
import { atMaxLevel, disenchant, expandStorage, isRecruit, keepReason, orbsFor, recruitCount, storageUpgrade, type KeepReason } from '../../systems/recruits';
import { confirmDialog, currencyIcon, heroTile, topBar } from '../components/common';
import { stripTitle } from '../components/kit';
import { sortedUnits, unitCell, unitFilters, view } from '../components/units';
import { fmt, h } from '../dom';
import type { Screen } from '../router';
import { openBag } from './menu';

/** What a tap on a unit does. */
type Mode = 'open' | 'feed' | 'disenchant' | 'lock';
const KEEP_LABEL: Record<KeepReason, string> = { hero: 'Hero', team: 'Team', expedition: 'Away', locked: 'Locked' };

/** Unit storage: every hero and every enemy that joined, in one portrait grid. */
export const heroesScreen: Screen = ({ navigate }) => {
  const bar = topBar('Units', () => navigate('menu'));
  let mode: Mode = 'open';
  let picked: string[] = [];
  const grid = h('div.unit-grid');
  const codex = h('div.hero-grid');
  const codexTitle = h('h2.section-title', null, 'Not yet summoned');
  const foot = h('div.storage-foot.panel');
  const filters = unitFilters(() => render());

  function setMode(next: Mode) {
    mode = next;
    picked = [];
    render();
  }

  function tap(u: OwnedHero) {
    if (mode === 'open') { navigate(`hero/${u.uid}`); return; }
    if (mode === 'feed') { navigate(`feed/${u.uid}`); return; }
    if (mode === 'lock') { game.update(() => { u.locked = !u.locked; }); render(); return; }
    picked = picked.includes(u.uid) ? picked.filter((x) => x !== u.uid) : [...picked, u.uid];
    render();
  }

  function cell(u: OwnedHero, busy: Set<string>): HTMLElement {
    const p = game.player;
    const tag = u.uid === p.team[0] ? 'Leader' : p.team.includes(u.uid) ? 'Team' : busy.has(u.uid) ? 'Away' : undefined;
    let blocked: string | undefined;
    if (mode === 'disenchant') { const why = keepReason(p, u, busy); blocked = why ? KEEP_LABEL[why] : undefined; }
    if (mode === 'feed' && atMaxLevel(game.db, u)) blocked = 'Max Lv';
    if (mode === 'lock' && !isRecruit(u)) blocked = 'Hero';
    return unitCell(u, { tag, blocked, order: picked.indexOf(u.uid) + 1, onClick: blocked ? undefined : () => tap(u) });
  }

  function askExpand() {
    const up = storageUpgrade(game.player);
    if (!up) { game.toast('Your storage is at its largest'); return; }
    if (game.player.currencies.orbs < up.orbs) { game.toast(`${up.slots} more slots cost ${fmt(up.orbs)} soul orbs`, 'bad'); return; }
    confirmDialog(`Add ${up.slots} storage slots for ${fmt(up.orbs)} soul orbs?`, 'Expand', () => { game.update((p) => expandStorage(p)); render(); }, 'primary');
  }

  function doDisenchant() {
    const units = game.player.heroes.filter((u) => picked.includes(u.uid));
    const orbs = units.reduce((n, u) => n + orbsFor(u), 0);
    confirmDialog(`Disenchant ${units.length} ${units.length === 1 ? 'unit' : 'units'} for ${fmt(orbs)} soul orbs? They will be gone for good. Any gear they wear goes back to your bag.`, 'Disenchant', () => {
      const r = game.update((p) => disenchant(p, picked));
      game.toast(`+${fmt(r.orbs)} soul orbs`, 'good');
      setMode('open');
    });
  }

  function renderFoot(shown: OwnedHero[], busy: Set<string>) {
    const p = game.player;
    const count = h('div.storage-count', null,
      h('span', null, currencyIcon('orbs', 20), h('b', null, fmt(p.currencies.orbs))),
      h('span', null, 'Recruits ', h('b', { class: recruitCount(p) >= p.storage.capacity ? 'full' : '' }, `${recruitCount(p)}/${p.storage.capacity}`)),
      p.storage.capacity < recruitConfig.storage.max ? h('button.btn.btn-small', { onclick: askExpand, 'aria-label': 'Expand storage' }, '+') : null);
    if (mode === 'open') {
      foot.replaceChildren(count, h('div.storage-actions', null,
        h('button.btn', { onclick: () => navigate('team') }, 'Team'),
        h('button.btn', { onclick: () => setMode('feed') }, 'Level up'),
        h('button.btn', { onclick: () => setMode('disenchant') }, 'Disenchant'),
        h('button.btn', { onclick: () => setMode('lock') }, 'Lock')));
      return;
    }
    const cancel = h('button.btn', { onclick: () => setMode('open') }, mode === 'lock' ? 'Done' : 'Cancel');
    if (mode !== 'disenchant') {
      foot.replaceChildren(h('p.storage-hint', null, mode === 'feed' ? 'Tap the unit you want to level up.' : 'Tap recruits to lock them. Locked recruits cannot be fed or disenchanted.'), h('div.storage-actions', null, cancel));
      return;
    }
    const free = shown.filter((u) => !keepReason(p, u, busy)).map((u) => u.uid);
    const orbs = p.heroes.filter((u) => picked.includes(u.uid)).reduce((n, u) => n + orbsFor(u), 0);
    foot.replaceChildren(
      h('div.storage-count', null, h('span', null, 'Selected ', h('b', null, String(picked.length))), h('span', null, currencyIcon('orbs', 20), h('b', null, `+${fmt(orbs)}`))),
      h('div.storage-actions', null, cancel,
        h('button.btn', { disabled: !free.length, onclick: () => { picked = picked.length ? [] : free; render(); } }, picked.length ? 'Clear' : 'Select all'),
        h('button.btn.danger', { disabled: !picked.length, onclick: doDisenchant }, 'Disenchant')));
  }

  function render() {
    const busy = busyUnits(game.player);
    const shown = sortedUnits(game.player.heroes);
    grid.replaceChildren(...shown.map((u) => cell(u, busy)));
    if (!shown.length) grid.replaceChildren(h('p.grid-empty', null, view.kind === 'recruits' && !recruitCount(game.player) ? 'No recruits yet. Enemies you beat in quests sometimes join you.' : 'No units match these filters.'));
    const owned = new Set(game.player.heroes.map((o) => o.heroId));
    const missing = mode !== 'open' || view.kind === 'recruits' ? [] : [...game.db.heroes.values()].filter((d) => !owned.has(d.id) && (view.element === 'all' || d.element === view.element));
    codex.replaceChildren(...missing.map((d) => heroTile({ heroId: d.id, tier: 1 }, { dim: true, badge: '?' })));
    codexTitle.hidden = missing.length === 0;
    renderFoot(shown, busy);
  }
  render();

  const el = h('main.screen.storage-screen', null, backgroundEl('bg.hub'), bar.el,
    h('div.content', null,
      h('div.storage-head', null, stripTitle('Unit storage'), h('button.btn.btn-small', { onclick: openBag }, 'Items')),
      filters, grid, codexTitle, codex),
    foot);
  return { el, dispose: bar.dispose };
};
