import { game } from '../../core/game';
import { assets } from '../../assets/registry';
import type { ItemStack } from '../../data/types';
import { allCamps, wilds } from '../../roam/area';
import { bank, grantCampSpoils, payFor } from '../../roam/rewards';
import { Roam, type RoamEvent } from '../../roam/sim';
import { buildWorld } from '../../roam/world';
import type { RecruitDrop } from '../../systems/recruits';
import { currentStage } from '../../systems/story';
import { buildCutIn, playCutIn, releaseSplashes } from '../battle/burst';
import { compactButton } from '../components/kit';
import { currencyIcon, itemIcon, itemStack, modal, sigilEl } from '../components/common';
import { unitCell } from '../components/units';
import { fmt, h } from '../dom';
import { motionOff } from '../motion';
import { releaseRoamArt } from '../roam/art';
import { miniMap } from '../roam/minimap';
import { specialButtons } from '../roam/specials';
import { joystick } from '../roam/stick';
import { RoamView } from '../roam/view';
import type { Screen } from '../router';
import { STAGE_W, stageEl } from '../stage';

const CUT_IN_MS = 820;
/** Remembered while the game is open, so going back in keeps your choice. */
const prefs = { auto: false, specials: false };

/** The open-world forest: steer the leader, clear the camps, beat the boss. The rules live in src/roam. */
export const roamScreen: Screen = ({ navigate }) => {
  const team = game.teamHeroes();
  if (!team.length) { navigate('starter'); return { el: h('main.screen') }; }
  const area = wilds, camps = allCamps(area), bossAt = camps.length - 1;
  const sim = new Roam(game.db, area, buildWorld(area), structuredClone(team), game.rng, payFor(area, currentStage(game.db, game.player)), game.player.progress.smithing.level);
  const uids = team.map((u) => u.uid);
  const view = new RoamView(sim, motionOff());
  const map = miniMap(sim);
  let disposed = false, paused = true, cutting = false, raf = 0;
  /** Everything found on this run, for the summary at the end. */
  const total = { gold: 0, xp: 0, orbs: 0, gems: 0, items: new Map<string, number>(), recruits: [] as RecruitDrop[] };
  const addItems = (list: ItemStack[]) => { for (const i of list) total.items.set(i.itemId, (total.items.get(i.itemId) ?? 0) + i.qty); };

  // ------------------------------------------------------------------ saving
  /** Gold in hand but not yet saved, for the counter. */
  let found = 0, shown = -1;
  function save() {
    const loot = sim.takeLoot();
    found = 0;
    if (!loot.gold && !loot.xp && !Object.keys(loot.items).length) return;
    total.gold += loot.gold; total.xp += loot.xp;
    addItems(Object.entries(loot.items).map(([itemId, qty]) => ({ itemId, qty })));
    game.update((p) => bank(game.db, p, loot, uids));
  }

  // ------------------------------------------------------------------ screen parts
  const field = h('div.roam-field', null, view.canvas);
  const stick = joystick(field, sim.input.move, (x, y) => {
    const at = view.toWorld(x, y);
    // Tapping an enemy makes the whole team go for it. A thumb covers a lot, so near is good enough.
    let best = 70;
    let picked: typeof sim.focus = null;
    for (const f of sim.foes) { const d = Math.hypot(f.x - at.x, f.y - 34 - at.y) - (f.boss ? 40 : 0); if (d < best) { best = d; picked = f; } }
    sim.focus = picked;
  });
  const specials = specialButtons(sim, (id) => { if (!paused && !cutting) sim.special(id); });
  const toggle = (label: string, on: boolean, set: (v: boolean) => void) => {
    const state = h('b'), b = h('button.roam-toggle', { type: 'button', onclick: () => { on = !on; show(); set(on); } }, h('span', null, label), state);
    const show = () => { b.setAttribute('aria-pressed', String(on)); state.textContent = on ? 'On' : 'Off'; };
    show();
    return b;
  };
  sim.input.auto = prefs.auto; sim.input.autoSpecials = prefs.specials;
  const autoBtn = toggle('Auto play', prefs.auto, (v) => { sim.input.auto = prefs.auto = v; });
  const specialBtn = toggle('Auto specials', prefs.specials, (v) => { sim.input.autoSpecials = prefs.specials = v; });
  const campCount = h('b'), goldCount = h('b', null, '0');
  const mapBtn = h('button.roam-map', { type: 'button', 'aria-label': 'Map', onclick: () => mapBtn.classList.toggle('big') }, map.canvas);
  const bossFill = h('i'), bossBar = h('div.roam-boss', { hidden: true }, h('b', null, ''), h('span', null, bossFill));
  const feed = h('div.roam-feed', { 'aria-live': 'polite' });
  const banner = h('div.roam-banner', { 'aria-live': 'polite' });
  const overlay = h('div.roam-overlay');
  const loadFill = h('i'), loading = h('div.roam-loading', null, sigilEl('roam-load-sigil'), h('h2', null, area.name), h('span.roam-load-bar', null, loadFill), h('p', null, 'Drag anywhere to walk. Your team attacks by itself.'), h('p', null, 'Collect the teal sparks to charge your specials.'));
  const el = h('main.screen.roam-screen', null, field, stick.el, ...specials.els,
    h('header.roam-top', null,
      compactButton('square', '‹', 'Leave the forest', askLeave),
      h('div.roam-goal', null, h('span', null, 'Camps ', campCount), h('span', null, currencyIcon('gold', 18), goldCount))),
    h('div.roam-toggles', null, autoBtn, specialBtn), mapBtn, bossBar, feed, banner, overlay, loading);
  // Painted joystick parts replace the drawn ones only once they have really loaded.
  for (const [id, part] of [['roam.ui.stick', stick.el], ['roam.ui.knob', stick.el.firstElementChild as HTMLElement]] as const) {
    const url = assets.url(id), img = new Image();
    if (!url) continue;
    img.onload = () => { part.classList.add('art'); part.style.backgroundImage = `url(${url})`; };
    img.onerror = () => assets.markBroken(id);
    img.src = url;
  }

  let bannerTimer = 0;
  function say(title: string, text = '') {
    banner.replaceChildren(h('b', null, title), text ? h('span', null, text) : '');
    banner.classList.remove('show'); void banner.offsetWidth; banner.classList.add('show');
    clearTimeout(bannerTimer);
    bannerTimer = window.setTimeout(() => banner.classList.remove('show'), 2600);
  }
  function tell(icon: HTMLElement | null, text: string) {
    const row = h('div.roam-line', null, icon, h('span', null, text));
    feed.append(row);
    while (feed.children.length > 4) feed.firstElementChild!.remove();
    setTimeout(() => row.classList.add('out'), 2300); setTimeout(() => row.remove(), 2700);
  }
  const showCamps = () => { campCount.textContent = `${sim.cleared.slice(0, bossAt).filter(Boolean).length}/${bossAt}`; };
  showCamps();

  // ------------------------------------------------------------------ what happens in the world
  const cutIns = new Map<string, HTMLElement>();
  async function showSpecial(id: string, name: string) {
    const u = sim.team.find((x) => x.id === id)!;
    // The big face stops the world, so it is kept for specials the player pressed.
    if (sim.input.autoSpecials) { view.shout(id, name); return; }
    if (motionOff()) { say(name, u.name); return; }
    cutting = true;
    const panel = cutIns.get(id) ?? buildCutIn(u.unit);
    cutIns.set(id, panel);
    await playCutIn(overlay, panel, name, () => { cutting = false; }, CUT_IN_MS);
    cutting = false;
  }

  function campDone(i: number) {
    save();
    const got = game.update((p) => grantCampSpoils(game.db, p, area, i, game.rng));
    total.gold += got.gold; total.orbs += got.orbs; total.gems += got.gems; total.recruits.push(...got.recruits); addItems(got.items);
    goldCount.textContent = fmt(total.gold);
    showCamps();
    const joined = got.recruits.map((r) => game.db.hero(r.heroId).name);
    if (i === bossAt) { bossBar.hidden = true; setTimeout(() => { if (!disposed) finish(); }, 2400); say('Victory!', `${sim.area.name} is safe`); return; }
    say(`${camps[i].name} cleared`, joined.length ? `${joined.join(', ')} joined you!` : '');
    tell(currencyIcon('gold', 20), `+${fmt(got.gold)} gold`);
    tell(currencyIcon('orbs', 20), `+${fmt(got.orbs)} soul orbs`);
    for (const it of got.items.slice(0, 2)) tell(itemIcon(it.itemId, 20), `${game.db.item(it.itemId).name} ×${it.qty}`);
  }

  function handle(events: RoamEvent[]) {
    for (const e of events) {
      view.event(e);
      switch (e.type) {
        case 'special': void showSpecial(e.id, e.name); break;
        case 'wake': if (e.camp === bossAt) { const b = sim.bossFoe!; bossBar.hidden = false; bossBar.firstElementChild!.textContent = b.name; say(b.name, 'Watch for the red circles'); } else say(camps[e.camp].name); break;
        case 'camp': campDone(e.camp); break;
        case 'gate': setTimeout(() => { if (!disposed) say('The gate is open', 'The chieftain waits in the north'); }, 2700); break;
        case 'helpers': say('Reinforcements!'); break;
        case 'chest': say(e.secret ? 'Hidden treasure!' : 'Treasure!'); setTimeout(() => { if (!disposed) save(); }, 2500); break;
        case 'pickup': if (e.kind === 'item') tell(itemIcon(e.itemId!, 20), `${game.db.item(e.itemId!).name} ×${e.value}`); else if (e.kind === 'gold') found += e.value; break;
        case 'level': tell(null, `${sim.team.find((u) => u.id === e.id)!.name} reached Lv ${e.level}`); break;
        case 'defeat': defeat(); break;
      }
    }
  }
  function defeat() {
    save(); paused = true; stick.rest(); bossBar.hidden = true;
    const m = modal(h('div.result.defeat', null, h('h2', null, 'Driven back'),
      h('p', null, 'Your team has fallen. You keep everything you found and start again from the last camp you cleared.'),
      h('p.small', null, 'Walk out of red circles, and save a special for the big fights.'),
      h('div.row.center', null,
        h('button.btn', { onclick: () => { m.close(); navigate('menu'); } }, 'Leave'),
        h('button.btn.primary', { onclick: () => { m.close(); sim.regroup(); view.snap(); paused = false; } }, 'Try again'))), { dismissable: false });
  }

  function askLeave() {
    if (paused && !loading.isConnected) return;
    if (loading.isConnected || sim.won) { navigate('menu'); return; }
    paused = true; stick.rest();
    const m = modal(h('div.result', null, h('h2', null, 'Leave the forest?'), h('p', null, 'You keep everything you found. The camps will be back next time.'),
      h('div.row.center', null, h('button.btn', { onclick: () => m.close() }, 'Stay'), h('button.btn.danger', { onclick: () => { left = true; m.close(); navigate('menu'); } }, 'Leave'))), { onClose: () => { if (!left) paused = false; } });
  }
  let left = false;

  function finish() {
    save(); paused = true; stick.rest();
    const row = (icon: HTMLElement | null, label: string, value: number) => h('div.spoil-row', null, h('span.spoil-icon', null, icon), h('span', null, label), h('b', null, fmt(value)));
    const hidden = sim.chests.filter((c) => c.secret && !c.open).length;
    const m = modal(h('div.result.victory.spoils', null,
      h('h2', null, 'Forest cleared'),
      h('div.spoil-list', null, row(null, 'XP for each unit', total.xp), row(currencyIcon('gold', 20), 'Gold', total.gold), row(currencyIcon('orbs', 20), 'Soul orbs', total.orbs), total.gems ? row(currencyIcon('gems', 20), 'Gems', total.gems) : null),
      total.recruits.length ? h('section.spoil-joined', null, h('h3', null, 'Joined your side'), h('div.row.center', null, ...total.recruits.map((r) => unitCell({ heroId: r.heroId, tier: r.tier, level: 1 })))) : null,
      total.items.size ? h('section', null, h('h3', null, 'Items found'), h('div.row.center', null, ...[...total.items].map(([itemId, qty]) => itemStack({ itemId, qty })))) : null,
      hidden ? h('p.small', null, `${hidden} hidden ${hidden === 1 ? 'chest is' : 'chests are'} still out there.`) : null,
      h('div.spoil-actions', null,
        h('button.btn', { onclick: () => { m.close(); paused = false; } }, 'Explore on'),
        h('button.btn.primary', { onclick: () => { m.close(); navigate('menu'); } }, 'Done'))), { dismissable: false });
  }

  // ------------------------------------------------------------------ running
  let last = 0, mapT = 0, saveT = 0;
  function tick(now: number) {
    if (disposed) return;
    raf = requestAnimationFrame(tick);
    const ms = now - last;
    last = now;
    if (paused || document.hidden) return;
    view.pace(ms);
    const dt = Math.min(0.06, ms / 1000);
    if (!cutting) {
      // Long frames are split, so nobody steps through a tree when the phone is busy.
      const n = dt > 1 / 45 ? Math.ceil(dt * 45) : 1;
      for (let i = 0; i < n; i++) sim.step(dt / n);
      handle(sim.drain());
    }
    view.frame(cutting ? 0 : dt);
    specials.update();
    if ((mapT += dt) > 0.12) {
      mapT = 0; map.draw();
      const gold = total.gold + found;
      if (gold !== shown) { shown = gold; goldCount.textContent = fmt(gold); }
      const b = sim.bossFoe;
      if (b) { if (!b.awake) bossBar.hidden = true; bossFill.style.transform = `scaleX(${Math.max(0, b.hp / b.maxHp)})`; }
    }
    if ((saveT += dt) > 12) { saveT = 0; save(); }
  }
  const fit = () => view.resize(STAGE_W, stageEl().offsetHeight);
  const hide = () => { if (document.hidden) { save(); stick.rest(); } };
  // Keyboard, for playing on a computer.
  const keys = new Set<string>();
  const WASD: Record<string, [number, number]> = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
  const key = (e: KeyboardEvent) => {
    const on = e.type === 'keydown';
    if (on && !e.repeat && /^Digit[1-5]$/.test(e.code) && !paused && !cutting) { const u = sim.team[Number(e.code[5]) - 1]; if (u) sim.special(u.id); }
    if (!(e.code in WASD)) return;
    if (on) keys.add(e.code); else keys.delete(e.code);
    const v = [...keys].reduce((s, k) => [s[0] + WASD[k][0], s[1] + WASD[k][1]], [0, 0]), d = Math.hypot(v[0], v[1]) || 1;
    sim.input.move.x = v[0] / d; sim.input.move.y = v[1] / d;
  };
  window.addEventListener('resize', fit);
  window.addEventListener('keydown', key);
  window.addEventListener('keyup', key);
  document.addEventListener('visibilitychange', hide);

  void view.load((s) => { loadFill.style.transform = `scaleX(${s})`; }, () => disposed).then(() => {
    if (disposed) return;
    fit(); view.snap(); map.draw(); view.frame(0);
    if (!motionOff()) for (const u of sim.team) cutIns.set(u.id, buildCutIn(u.unit));
    loading.classList.add('out');
    setTimeout(() => loading.remove(), 400);
    say(area.name, `Clear ${bossAt} camps to open the gate`);
    paused = false;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  });

  return {
    el, dispose: () => {
      save();
      disposed = true;
      cancelAnimationFrame(raf); clearTimeout(bannerTimer);
      window.removeEventListener('resize', fit); window.removeEventListener('keydown', key); window.removeEventListener('keyup', key);
      document.removeEventListener('visibilitychange', hide);
      view.dispose(); releaseRoamArt(); releaseSplashes();
    },
  };
};
