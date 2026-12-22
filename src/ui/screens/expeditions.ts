import { game } from '../../core/game';
import { assetIds } from '../../assets/registry';
import { spriteEl } from '../../assets/sprite';
import { ELEMENT_COLORS } from '../../assets/placeholder';
import { ELEMENT_LABEL, type ExpeditionDef } from '../../data/types';
import { busyUnits, claimExpedition, isUnlocked, recallExpedition, startExpedition, yieldMultiplier } from '../../systems/expeditions';
import { expeditionSlots } from '../../systems/village';
import { confirmDialog, currencyIcon, elementIcon, heroTile, itemIcon, modal, topBar, menuScene } from '../components/common';
import { formatDuration, minutesLabel } from '../components/village';
import { fmt, h } from '../dom';
import type { Screen } from '../router';

function expeditionIcon(e: ExpeditionDef, size = 40) {
  return spriteEl(assetIds.expedition(e.id), { kind: 'icon', label: e.name[0], color: ELEMENT_COLORS[e.affinity], shape: 'square' }, { height: size, className: 'icon', alt: '' });
}

/** Expeditions: send units out to gather, watch timers, claim the haul once. */
export const expeditionsScreen: Screen = ({ navigate }) => {
  const bar = topBar('Expeditions', () => navigate('menu'));
  const activeEl = h('section.panel');
  const listEl = h('section.panel');

  function renderActive() {
    const p = game.player;
    const now = Date.now();
    const slots = expeditionSlots(game.db, p);
    const rows = p.expeditions.active.map((a) => {
      const e = game.db.expedition(a.expeditionId);
      const u = game.hero(a.unitUid);
      const done = now >= a.endsAt;
      const pct = Math.min(100, ((now - a.startedAt) / (a.endsAt - a.startedAt)) * 100);
      return h('div.exp-active', { class: done ? 'done' : '' },
        u ? heroTile(u) : null,
        h('div.exp-info', null, h('b', null, e.name),
          h('div.bar.xp', null, h('div.fill', { dataset: { tick: a.id }, style: { width: `${pct}%` } })),
          h('span.small', { dataset: { left: a.id } }, done ? 'Returned! Claim the haul.' : `Back in ${formatDuration(a.endsAt - now)}`)),
        done ? h('button.btn.primary', { onclick: () => claim(a.id) }, 'Claim')
          : h('button.btn.btn-ghost', { onclick: () => confirmDialog(`Recall ${u ? game.db.hero(u.heroId).name : 'this unit'}? Nothing will be gathered.`, 'Recall', () => game.update((pp) => recallExpedition(pp, a.id))) }, 'Recall'));
    });
    const free = Math.max(0, slots - p.expeditions.active.length);
    activeEl.replaceChildren(
      h('h3', null, `Active expeditions ${p.expeditions.active.length}/${slots}`),
      ...rows,
      free ? h('p.small', null, `${free} free slot${free > 1 ? 's' : ''}. Pick a destination below.`) : h('p.small', null, 'All slots busy. Upgrade the Expedition Hall in your village for more.'));
  }

  function renderList() {
    listEl.replaceChildren(h('h3', null, 'Destinations · Orc Frontier'),
      ...[...game.db.expeditions.values()].map((e) => {
        const unlocked = isUnlocked(game.db, game.player, e.id);
        return h('button.exp-row', { class: unlocked ? '' : 'locked', disabled: !unlocked, onclick: () => chooseUnit(e) },
          expeditionIcon(e),
          h('div.exp-info', null,
            h('b', null, e.name), h('p.small', null, e.description),
            h('div.exp-rewards', null, currencyIcon('gold', 14), h('span', null, fmt(e.rewards.gold)),
              ...e.rewards.items.map((r) => h('span.r', null, itemIcon(r.itemId, 14), `${r.min}-${r.max}`)),
              e.rewards.rare ? h('span.r.rare', null, itemIcon(e.rewards.rare.itemId, 14), 'rare') : null),
            h('span.small', null, unlocked ? h('span', null, 'Bonus for ', elementIcon(e.affinity, 12), ` ${ELEMENT_LABEL[e.affinity]} units`) : `Clear ${game.db.stage(e.requiresStage!).name} to unlock`)),
          h('span.exp-time', null, minutesLabel(e.minutes)));
      }));
  }

  function chooseUnit(e: ExpeditionDef) {
    const p = game.player;
    if (p.expeditions.active.length >= expeditionSlots(game.db, p)) { game.toast('All expedition slots are busy', 'bad'); return; }
    const busy = busyUnits(p);
    const units = [...p.heroes].sort((a, b) => yieldMultiplier(game.db, p, e.id, b.uid) - yieldMultiplier(game.db, p, e.id, a.uid));
    const m = modal(h('div.unit-picker', null,
      h('h2', null, `Send a unit to ${e.name}`),
      h('p.small', null, `${minutesLabel(e.minutes)} trip. ${ELEMENT_LABEL[e.affinity]} units bring back 50% more, and each evolution tier adds 10%. Units can still fight while away.`),
      h('div.hero-grid', null, ...units.map((u) => heroTile(u, {
        badge: busy.has(u.uid) ? 'Away' : `×${yieldMultiplier(game.db, p, e.id, u.uid).toFixed(1)}`,
        dim: busy.has(u.uid),
        onClick: busy.has(u.uid) ? undefined : () => {
          const r = game.update((pp) => startExpedition(game.db, pp, e.id, u.uid, Date.now()));
          if (r.ok) game.toast(`${game.db.hero(u.heroId).name} set out for ${e.name}`, 'good');
          m.close();
        },
      }))),
      h('button.btn.btn-ghost', { onclick: () => m.close() }, 'Cancel')), { closeX: true });
  }

  function claim(id: string) {
    const haul = game.update((p) => claimExpedition(game.db, p, id, Date.now(), game.rng));
    if (!haul) return;
    const m = modal(h('div.result', null, h('h2', null, haul.rare ? 'Rare find!' : 'Expedition complete'),
      h('div.row.center.haul', null, h('span.r', null, currencyIcon('gold', 22), fmt(haul.gold)), ...haul.items.map((it) => h('span.r', null, itemIcon(it.itemId, 26), `×${it.qty}`))),
      h('button.btn.primary', { onclick: () => m.close() }, 'Collect')));
  }

  /** Updates timers in place so buttons are not rebuilt under the player's finger; redraws when a trip ends. */
  let doneCount = -1;
  function tick() {
    const now = Date.now();
    const done = game.player.expeditions.active.filter((a) => now >= a.endsAt).length;
    if (done !== doneCount) { doneCount = done; renderActive(); return; }
    for (const a of game.player.expeditions.active) {
      const fill = activeEl.querySelector<HTMLElement>(`[data-tick="${a.id}"]`);
      const left = activeEl.querySelector<HTMLElement>(`[data-left="${a.id}"]`);
      if (fill) fill.style.width = `${Math.min(100, ((now - a.startedAt) / (a.endsAt - a.startedAt)) * 100)}%`;
      if (left) left.textContent = `Back in ${formatDuration(a.endsAt - now)}`;
    }
  }
  const render = () => { doneCount = -1; renderList(); tick(); };
  render();
  const off = game.events.on('change', render);
  const timer = window.setInterval(tick, 1000);
  const el = h('main.screen', null, menuScene('bg.expedition_hall', 'bg.expeditions'), bar.el, h('div.content', null, activeEl, listEl));
  return { el, dispose: () => { bar.dispose(); off(); clearInterval(timer); } };
};
