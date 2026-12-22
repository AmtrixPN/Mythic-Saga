import { backButton, compactButton } from '../components/kit';
import { game } from '../../core/game';
import { spriteEl } from '../../assets/sprite';
import { assetIds } from '../../assets/registry';
import { currentEnergy, nextEnergyIn } from '../../systems/energy';
import type { StageDef } from '../../data/types';
import { currencyIcon, energyChip, energyIcon, heroPortrait, itemIcon, itemStack, modal } from '../components/common';
import { BOOSTER_SLOTS, ITEM_CARRY_MAX, isStageUnlocked } from '../../systems/rewards';
import { AREAS_PER_CHAPTER } from '../../data/campaign';
import { areaUnlocked, chapterStages, currentStage, pendingScene, sceneBefore, unlockedScenes } from '../../systems/story';
import { mapBackdrop } from '../components/map';
import { ROMAN } from './world';
import { h } from '../dom';
import type { Screen } from '../router';

const REPEAT_KEY = 'mythic-saga.repeat';
const BOOSTER_KEY = 'mythic-saga.boosters';

/** Boosters equipped on the prep screen, used up by the next battle that starts. */
export function readBoosters(): string[] {
  try { const v = JSON.parse(sessionStorage.getItem(BOOSTER_KEY) ?? '[]'); return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []; } catch { return []; }
}
function writeBoosters(ids: string[]) { try { sessionStorage.setItem(BOOSTER_KEY, JSON.stringify(ids)); } catch { /* ignore */ } }
/** Auto-repeat choices: how many runs in a row. 0 = off, -1 = until out of energy. */
const REPEAT_OPTIONS: { runs: number; label: string }[] = [
  { runs: 0, label: 'Off' }, { runs: 3, label: '×3' }, { runs: 5, label: '×5' }, { runs: -1, label: '∞' },
];

const PAGE_KEY = 'mythic-saga.quest-page';

/** The area page last looked at; the story's current stage when there is none or the story moved on. */
function readPage(): [number, number] {
  const now = currentStage(game.db, game.player);
  try {
    const v = JSON.parse(sessionStorage.getItem(PAGE_KEY) ?? 'null') as { chapter: number; area: number; at: string } | null;
    if (v && v.at === now.id) return [v.chapter, v.area];
  } catch { /* ignore */ }
  return [now.chapter, now.area ?? 1];
}
function writePage(chapter: number, area: number) {
  try { sessionStorage.setItem(PAGE_KEY, JSON.stringify({ chapter, area, at: currentStage(game.db, game.player).id })); } catch { /* ignore */ }
}
/** A valid, unlocked page, or the current one. */
function pageFrom(chapter: number, area = 1) {
  const ok = game.db.chapters.has(chapter) && area >= 1 && area <= AREAS_PER_CHAPTER && areaUnlocked(game.db, game.player, chapter, area);
  const now = currentStage(game.db, game.player);
  return ok ? { chapter: game.db.chapter(chapter), area } : { chapter: game.db.chapter(now.chapter), area: now.area ?? 1 };
}

const isBoss = (s: StageDef) => s.waves.some((w) => w.enemies.some((e) => game.db.enemy(e.enemyId).boss));

/**
 * Quest map. A painted chapter map with one enemy camp per stage. Camps appear as the previous
 * one is cleared. Tapping a camp opens the mission prep sheet (team, auto-repeat, energy).
 * Art: the map is `chapter.map` (map.chapter.N), camps are icon.map.camp / camp_boss and the
 * name plates use ui.map.plate once delivered.
 */
export const campaignScreen: Screen = ({ navigate, params }) => {
  // A scene earned by the last clear plays before the map shows, then comes back here.
  const due = pendingScene(game.db, game.player);
  if (due) { queueMicrotask(() => navigate(`story/${due.id}/${encodeURIComponent(['campaign', ...params].join('/'))}`)); return { el: h('main.screen.map-screen') }; }

  // campaign, campaign/<stage> (opens its prep sheet) or campaign/ch/<chapter>/<area>.
  const wanted = params[0] ? game.db.stages.get(params[0]) : undefined;
  const reopen = wanted && isStageUnlocked(game.player, wanted) ? wanted : undefined;
  const page = params[0] === 'ch' ? pageFrom(Number(params[1]), Number(params[2])) : reopen ? pageFrom(reopen.chapter, reopen.area) : pageFrom(...readPage());
  const { chapter, area } = page;
  writePage(chapter.id, area);
  const inChapter = chapterStages(game.db, chapter.id, area);
  const cleared = new Set(game.player.progress.clearedStages);
  const visible = inChapter.filter((s) => isStageUnlocked(game.player, s));
  // The next camp still to unlock shows as a locked, fogged marker so the player sees where the trail leads.
  const nextLocked = inChapter.find((s) => !isStageUnlocked(game.player, s));
  const areaDef = chapter.areas?.[area - 1] ?? { name: chapter.region, text: '' };
  const energy = energyChip();

  // Dotted trail between the camps that are open, drawn in map percent space.
  const trail = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  trail.setAttribute('class', 'map-trail');
  trail.setAttribute('viewBox', '0 0 100 100');
  trail.setAttribute('preserveAspectRatio', 'none');
  if (visible.length > 1) {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    path.setAttribute('points', visible.map((s) => `${s.map.x},${s.map.y}`).join(' '));
    trail.append(path);
  }

  const camps = visible.map((s) => {
    const done = cleared.has(s.id);
    const boss = isBoss(s);
    return h('button.camp', {
      class: [done ? 'clear' : 'new', boss ? 'boss' : ''].join(' '),
      style: { left: `${s.map.x}%`, top: `${s.map.y}%` },
      onclick: () => openPrep(s),
      'aria-label': `${s.name}, energy cost ${s.energyCost}${done ? ', cleared' : ''}`,
    },
      h('span.camp-status', null, done ? 'Clear' : boss ? 'Boss' : 'New'),
      spriteEl(boss ? 'icon.map.camp_boss' : done ? 'icon.map.camp_cleared' : 'icon.map.camp', { kind: 'building', color: boss ? '#8a2a1a' : '#7a5a32', level: boss ? 5 : 2 }, { height: boss ? 88 : 68, className: 'camp-marker', alt: '' }),
      h('span.camp-plate', null,
        h('b.camp-name', null, boss ? s.name.split(',')[0] : s.name),
        h('span.camp-cost', null, energyIcon(16), String(s.energyCost))));
  });

  const el = h('main.screen.map-screen', null,
    mapBackdrop(chapter),
    h('header.map-top', null,
      backButton(() => navigate('menu')),
      h('div.map-links', null,
        h('button.btn.btn-small', { onclick: () => navigate(`world/${chapter.act ?? 1}`) }, 'World'),
        h('button.btn.btn-small', { onclick: () => openStoryLog() }, 'Story')),
      energy.el),
    h('section.map-field', null, trail, ...camps,
      nextLocked ? h('div.camp.locked', { style: { left: `${nextLocked.map.x}%`, top: `${nextLocked.map.y}%` }, 'aria-label': 'Locked camp' },
        spriteEl('icon.map.camp_locked', { kind: 'building', color: '#555', level: 1 }, { height: 60, className: 'camp-marker', alt: '' }),
        h('span.camp-plate', null, h('b.camp-name', null, 'Locked'), h('span.camp-cost', null, 'Clear the last camp'))) : null),
    h('footer.map-foot.with-areas', null,
      h('div.area-row', null,
        areaArrow(-1),
        h('div.area-title', null,
          h('span.map-region', null, areaDef.name),
          h('b.map-chapter', null, `Act ${ROMAN[chapter.act ?? 1]} · Chapter ${chapter.id} · ${chapter.name}`)),
        areaArrow(1)),
      h('div.area-dots', { role: 'tablist', 'aria-label': 'Areas' }, ...(chapter.areas ?? []).map((a, i) => {
        const open = areaUnlocked(game.db, game.player, chapter.id, i + 1);
        const done = chapterStages(game.db, chapter.id, i + 1).every((x) => cleared.has(x.id));
        return h('button.area-dot', {
          class: [i + 1 === area ? 'on' : '', done ? 'done' : '', open ? '' : 'locked'].join(' '), role: 'tab', 'aria-selected': String(i + 1 === area),
          'aria-label': open ? a.name : `Area ${i + 1}, locked`, onclick: () => goTo(chapter.id, i + 1),
        }, done ? '★' : String(i + 1));
      }))));

  function goTo(ch: number, ar: number) {
    if (areaUnlocked(game.db, game.player, ch, ar)) navigate(`campaign/ch/${ch}/${ar}`);
    else game.toast('Clear the boss camp here first');
  }

  /** Previous or next area, rolling over into the neighbouring chapter. */
  function areaArrow(dir: -1 | 1): HTMLElement {
    let ch = chapter.id, ar = area + dir;
    if (ar < 1) { ch--; ar = AREAS_PER_CHAPTER; } else if (ar > AREAS_PER_CHAPTER) { ch++; ar = 1; }
    const exists = game.db.chapters.has(ch);
    const open = exists && areaUnlocked(game.db, game.player, ch, ar);
    const b = compactButton('square', dir < 0 ? '‹' : '›', dir < 0 ? 'Previous area' : 'Next area', () => goTo(ch, ar));
    b.classList.add('area-arrow'); b.classList.toggle('off', !open); b.disabled = !exists;
    return b;
  }

  /** Every scene of this chapter the player has reached, to watch again. */
  function openStoryLog() {
    const list = unlockedScenes(game.db, game.player, chapter.id);
    const m = modal(h('div.story-log', null,
      h('h2', null, chapter.name),
      h('p.small', null, game.db.act(chapter.act ?? 1).summary),
      list.length ? h('div.story-list', null, ...list.map((s) => h('button.btn', { onclick: () => { m.close(); navigate(`story/${s.id}/${encodeURIComponent(`campaign/ch/${chapter.id}/${area}`)}`); } }, s.title)))
        : h('p.small', null, 'No scenes here yet. The story moves on as you clear camps.')), { closeX: true });
  }

  function openPrep(s: StageDef) {
    const done = cleared.has(s.id);
    const enemyIds = [...new Set(s.waves.flatMap((w) => w.enemies.map((e) => e.enemyId)))];
    let repeat = Number(sessionStorage.getItem(REPEAT_KEY) ?? 0) || 0;
    const team = game.teamHeroes();
    const startBtn = h('button.btn.primary.big.depart') as HTMLButtonElement;
    const energyNote = h('p.small.center.energy-note');
    const repeatRow = h('div.segmented', { role: 'radiogroup', 'aria-label': 'Auto-repeat' });
    const renderRepeat = () => repeatRow.replaceChildren(...REPEAT_OPTIONS.map((o) => h('button.seg', {
      class: o.runs === repeat ? 'on' : '', role: 'radio', 'aria-checked': String(o.runs === repeat),
      onclick: () => { repeat = o.runs; try { sessionStorage.setItem(REPEAT_KEY, String(repeat)); } catch { /* ignore */ } renderRepeat(); renderStart(); },
    }, o.label)));
    const renderStart = () => {
      const have = currentEnergy(game.player);
      const ok = have >= s.energyCost && team.length > 0;
      startBtn.disabled = !ok;
      startBtn.replaceChildren(repeat ? 'Auto-quest ' : 'Depart ', energyIcon(18), ` ${s.energyCost}`);
      const ms = nextEnergyIn(game.player);
      energyNote.textContent = team.length === 0 ? 'Add a unit to your team first.'
        : have < s.energyCost ? `Not enough energy. +1 in ${Math.ceil(ms / 60000)} min.`
        : repeat ? `Auto battle runs ${repeat > 0 ? `${repeat} times` : 'until your energy runs out'}. Stops on defeat.`
        : `You have ${have} energy.`;
    };
    startBtn.onclick = () => {
      m.close();
      const battle = repeat ? `battle/${s.id}/${repeat > 0 ? repeat : 'inf'}` : `battle/${s.id}`;
      const scene = sceneBefore(game.db, game.player, s.id);
      navigate(scene ? `story/${scene.id}/${encodeURIComponent(battle)}` : battle);
    };
    const boosterRow = h('div.booster-row');
    let chosen = readBoosters().filter((id) => (game.player.inventory[id] ?? 0) > 0);
    const renderBoosters = () => {
      const owned = [...game.db.items.values()].filter((it) => it.kind === 'booster' && (game.player.inventory[it.id] ?? 0) > 0);
      boosterRow.replaceChildren(...(owned.length ? [] : [h('p.small', null, 'None yet. Quests and expeditions sometimes bring them back.')]), ...owned.map((it) => {
        const have = game.player.inventory[it.id] ?? 0;
        const on = chosen.includes(it.id);
        return h('button.booster', {
          class: on ? 'on' : '', title: it.description, 'aria-pressed': String(on),
          onclick: () => {
            chosen = on ? chosen.filter((x) => x !== it.id) : [...chosen, it.id].slice(-BOOSTER_SLOTS);
            writeBoosters(chosen); renderBoosters();
          },
        }, itemIcon(it.id, 30), h('span.booster-name', null, it.name), h('b', null, `×${have}`));
      }));
    };
    renderBoosters();
    renderRepeat(); renderStart();

    const m = modal(h('div.prep', null,
      h('div.prep-head', null,
        h('span.prep-status', { class: done ? 'clear' : 'new' }, done ? 'Cleared' : isBoss(s) ? 'Boss camp' : 'New camp'),
        h('h2', null, s.name),
        h('p.small', null, s.description)),
      h('div.prep-block', null,
        h('div.row.spread', null, h('h3', null, 'Enemies'), h('span.small', null, `${s.waves.length} waves`)),
        h('div.prep-enemies', null, ...enemyIds.map((id) => spriteEl(assetIds.enemyIdle(id), { kind: 'enemy', enemyId: id }, { height: game.db.enemy(id).boss ? 64 : 48, alt: game.db.enemy(id).name })))),
      h('div.prep-block', null,
        h('h3', null, 'Rewards'),
        h('div.rewards', null,
          h('span.reward', null, currencyIcon('gold', 18), ` ${s.rewards.gold}`),
          h('span.reward', null, h('small', null, 'XP'), ` ${s.rewards.heroXp}`),
          ...s.rewards.drops.slice(0, 3).map((d) => itemStack(d)),
          !done ? h('span.reward.first', null, 'First clear ', currencyIcon('gems', 16), ` ${s.rewards.firstClear.gems}`) : null)),
      h('div.prep-block', null,
        h('div.row.spread', null, h('h3', null, 'Team'), h('button.btn.btn-small', { onclick: () => { m.close(); navigate(`team/prep/${s.id}`); } }, 'Change')),
        h('div.prep-team', null, ...Array.from({ length: 5 }, (_, i) => {
          const o = team[i];
          return o ? h('div.prep-unit', { class: i === 0 ? 'leader' : '' }, heroPortrait(o.heroId, o.tier, 56), h('span', null, `Lv ${o.level}`))
            : h('div.prep-unit.empty', null, '+');
        }))),
      h('div.prep-block', null,
        h('div.row.spread', null, h('h3', null, 'Boosters'), h('span.small', null, `Up to ${BOOSTER_SLOTS}, used up per run`)),
        boosterRow),
      h('div.prep-block', null,
        h('div.row.spread', null, h('h3', null, 'Battle items'), h('span.small', null, `You bring up to ${ITEM_CARRY_MAX} of each`)),
        h('div.prep-items', null, ...[...game.db.items.values()].filter((it) => it.kind === 'battle').map((it) =>
          h('div.prep-item', { title: it.description }, itemIcon(it.id, 30), h('b', null, `×${Math.min(ITEM_CARRY_MAX, game.player.inventory[it.id] ?? 0)}`))))),
      h('div.prep-block', null, h('h3', null, 'Auto-repeat'), repeatRow),
      h('div.prep-go', null, startBtn, energyNote)), { art: 'bg.prep', className: 'prep-backdrop', closeX: true });
  }

  // Returning from the team screen reopens the prep sheet for that stage.
  if (reopen) requestAnimationFrame(() => openPrep(reopen));

  return { el, dispose: energy.dispose };
};
