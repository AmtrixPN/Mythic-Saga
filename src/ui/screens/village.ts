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
  const dusk = !!assets.url('bg.village_dusk'); // until it is painted, the bright meadow under a dark teal shade
  const grid = h('div.village-grid');
  const collectBtn = h('button.btn.primary.big', { onclick: () => {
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
      return h('button.vplot', {
        class: [lvl ? 'built' : 'empty', out.full ? 'full' : '', b.id === 'town_hall' ? 'main' : ''].join(' '),
        // Three roomy columns on a phone: the data's outer plots sit left and right, the Town Hall in the middle.
        style: { gridColumn: String(b.plot.x < 2 ? 1 : b.plot.x > 2 ? 3 : 2), gridRow: String(b.plot.y + 1) },
        onclick: () => openBuilding(b),
      },
        out.amount > 0 ? h('span.vp-ready', null, producedIcon(b, 18), fmt(out.amount)) : null,
        buildingSprite(b, lvl, b.id === 'town_hall' ? 132 : 108),
        h('span.vp-plate', null, h('b', null, b.name),
          h('span', null, lvl ? `Level ${lvl}` : 'Empty plot', up.ok ? h('i', { 'aria-label': lvl ? 'Upgrade available' : 'Can be built' }, '▲') : null)));
    }));
  }

  function openBuilding(b: BuildingDef) {
    const body = h('div.building-panel');
    const m = modal(body, { closeX: true });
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
      ]);
    };
    draw();
  }

  render();
  const off = game.events.on('change', render);
  const timer = window.setInterval(render, 5000);
  const el = h('main.screen.village-screen', { class: dusk ? 'dusk' : '' }, backgroundEl(dusk ? 'bg.village_dusk' : 'bg.village'), bar.el, res.el, grid,
    h('footer.village-foot', null, h('p.small', null, 'Tap a building to collect, build or upgrade.'), collectBtn));
  return { el, dispose: () => { bar.dispose(); res.dispose(); off(); clearInterval(timer); } };
};
