import { game } from '../../core/game';
import { assetIds, assets } from '../../assets/registry';
import { backgroundEl, spriteEl } from '../../assets/sprite';
import type { BuildingDef } from '../../data/types';
import { buildingLevel, canUpgrade, capHours, collect, collectAll, levelDef, pendingOutput, upgrade } from '../../systems/village';
import { currencyIcon, itemIcon, modal, topBar } from '../components/common';
import { costRow, resourceStrip } from '../components/village';
import { append, fmt, h } from '../dom';
import type { Screen } from '../router';

const REASON: Record<string, string> = {
  max_level: 'Fully upgraded', town_hall: 'Upgrade the Town Hall first', gold: 'Not enough gold', materials: 'Not enough materials',
};

/**
 * Building art: empty plots share one asset. Built levels use the highest delivered level at or
 * below the current one, so ChatGPT can deliver, say, levels 1, 3 and 5 and every level still has art.
 */
function buildingSprite(b: BuildingDef, level: number, height: number) {
  let id = 'building.empty_plot';
  for (let l = level; l >= 1; l--) { if (assets.url(assetIds.building(b.id, l))) { id = assetIds.building(b.id, l); break; } }
  if (level >= 1 && id === 'building.empty_plot') id = assetIds.building(b.id, level);
  return spriteEl(id, { kind: 'building', color: b.color, level }, { height, className: 'building-sprite', alt: b.name });
}

function producedIcon(b: BuildingDef, size = 16) {
  return b.produces === 'gold' ? currencyIcon('gold', size) : itemIcon(b.produces!, size);
}

/** The village: a blocky 5x3 settlement. Every building and plot is a registry asset id for ChatGPT to skin. */
export const villageScreen: Screen = ({ navigate }) => {
  const bar = topBar('Village', () => navigate('menu'));
  const res = resourceStrip();
  const grid = h('div.village-grid');
  const collectBtn = h('button.btn.primary', { onclick: () => {
    const got = game.update((p) => collectAll(game.db, p, Date.now()));
    const parts = Object.entries(got).map(([k, v]) => `${fmt(v)} ${k === 'gold' ? 'gold' : game.db.item(k).name}`);
    game.toast(parts.length ? `Collected ${parts.join(', ')}` : 'Nothing to collect yet', parts.length ? 'good' : 'info');
  } }, 'Collect all');

  function render() {
    const now = Date.now();
    const p = game.player;
    grid.replaceChildren(...[...game.db.buildings.values()].map((b) => {
      const lvl = buildingLevel(p, b.id);
      const out = pendingOutput(game.db, p, b.id, now);
      const up = canUpgrade(game.db, p, b.id);
      return h('button.plot', {
        class: [lvl ? 'built' : 'empty', out.full ? 'full' : ''].join(' '),
        style: { gridColumn: String(b.plot.x + 1), gridRow: String(b.plot.y + 1) },
        onclick: () => openBuilding(b),
      },
        out.amount > 0 ? h('span.ready', null, producedIcon(b, 14), fmt(out.amount)) : null,
        up.ok ? h('span.up-badge', { 'aria-label': 'Upgrade available' }, '▲') : null,
        buildingSprite(b, lvl, 72),
        h('span.plot-name', null, b.name),
        h('span.plot-level', null, lvl ? `Lv ${lvl}` : 'Empty plot'));
    }));
  }

  function openBuilding(b: BuildingDef) {
    const body = h('div.building-panel');
    const m = modal(body);
    const draw = () => {
      const p = game.player;
      const lvl = buildingLevel(p, b.id);
      const cur = levelDef(b, lvl);
      const check = canUpgrade(game.db, p, b.id);
      const next = check.next;
      const out = pendingOutput(game.db, p, b.id, Date.now());
      const effect = (l: typeof cur) => !l ? '' :
        l.rate ? `${fmt(l.rate)} ${b.produces === 'gold' ? 'gold' : game.db.item(b.produces!).name} per hour` :
        l.slots ? `${l.slots} expedition slot${l.slots > 1 ? 's' : ''}` :
        l.capHours ? `Producers store ${l.capHours} hours of output` :
        b.id === 'town_hall' ? `Other buildings up to level ${l.level}` :
        b.id === 'blacksmith' ? `Craft gear up to blacksmith level ${l.level}` : '';
      body.replaceChildren();
      append(body, [
        h('div.building-head', null, buildingSprite(b, lvl, 96),
          h('div', null, h('h2', null, b.name), h('p.small', null, lvl ? `Level ${lvl} of ${b.levels.length}` : 'Not built yet'), h('p', null, b.description))),
        cur ? h('p.effect', null, h('b', null, 'Now: '), effect(cur)) : null,
        b.kind === 'producer' && lvl ? h('div.collect-box', null,
          h('div.small', null, `Stored ${fmt(out.amount)} of ${fmt(out.cap)} (fills in ${capHours(game.db, p)} hours)`),
          h('button.btn.primary', { disabled: out.amount <= 0, onclick: () => { const n = game.update((pp) => collect(game.db, pp, b.id, Date.now())); if (n) game.toast(`Collected ${fmt(n)}`, 'good'); draw(); } }, h('span', null, 'Collect '), producedIcon(b), ` ${fmt(out.amount)}`)) : null,
        b.kind === 'expedition' && lvl ? h('button.btn', { onclick: () => { m.close(); navigate('expeditions'); } }, 'Open expeditions') : null,
        b.kind === 'crafting' && lvl ? h('button.btn', { onclick: () => { m.close(); navigate('forge'); } }, 'Open the forge') : null,
        next ? h('div.upgrade-box', null,
          h('h3', null, lvl ? `Upgrade to level ${next.level}` : 'Build'),
          h('p.small', null, effect(next)),
          b.id !== 'town_hall' && next.townHall > buildingLevel(p, 'town_hall') ? h('p.small.bad', null, `Needs Town Hall level ${next.townHall}`) : null,
          costRow(next.cost.gold, next.cost.items),
          h('button.btn.primary', { disabled: !check.ok, onclick: () => {
            const r = game.update((pp) => upgrade(game.db, pp, b.id, Date.now()));
            if (r.ok) { game.toast(lvl ? `${b.name} upgraded to level ${r.next.level}` : `${b.name} built`, 'good'); draw(); }
          } }, check.ok ? (lvl ? 'Upgrade' : 'Build') : REASON[check.reason])) : h('p.good', null, 'Fully upgraded'),
        h('button.btn.btn-ghost.close', { onclick: () => m.close() }, 'Close'),
      ]);
    };
    draw();
  }

  render();
  const off = game.events.on('change', render);
  const timer = window.setInterval(render, 5000);
  const el = h('main.screen.village-screen', null, backgroundEl('bg.village'), bar.el,
    h('div.content', null,
      h('div.village-tools', null, res.el, collectBtn),
      h('section.village-map', null, grid),
      h('p.small.center', null, 'Tap a building to collect, build or upgrade. Producers keep working while you are away.')));
  return { el, dispose: () => { bar.dispose(); res.dispose(); off(); clearInterval(timer); } };
};
