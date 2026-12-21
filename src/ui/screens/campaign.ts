import { game } from '../../core/game';
import { backgroundEl, spriteEl } from '../../assets/sprite';
import { assetIds } from '../../assets/registry';
import { isStageUnlocked } from '../../systems/rewards';
import { currentEnergy, nextEnergyIn } from '../../systems/energy';
import type { StageDef } from '../../data/types';
import { currencyIcon, energyChip, energyIcon, heroPortrait, itemStack, modal } from '../components/common';
import { h } from '../dom';
import type { Screen } from '../router';

const REPEAT_KEY = 'mythic-saga.repeat';
/** Auto-repeat choices: how many runs in a row. 0 = off, -1 = until out of energy. */
const REPEAT_OPTIONS: { runs: number; label: string }[] = [
  { runs: 0, label: 'Off' }, { runs: 3, label: '×3' }, { runs: 5, label: '×5' }, { runs: -1, label: '∞' },
];

const isBoss = (s: StageDef) => s.waves.some((w) => w.enemies.some((e) => game.db.enemy(e.enemyId).boss));

/**
 * Quest map. A painted chapter map with one enemy camp per stage. Camps appear as the previous
 * one is cleared. Tapping a camp opens the mission prep sheet (team, auto-repeat, energy).
 * Art: the map is `chapter.map` (map.chapter.N), camps are icon.map.camp / camp_boss and the
 * name plates use ui.map.plate once delivered.
 */
export const campaignScreen: Screen = ({ navigate, params }) => {
  const stages = [...game.db.stages.values()];
  const chapterId = stages[0]?.chapter ?? 1;
  const chapter = game.db.chapter(chapterId);
  const inChapter = stages.filter((s) => s.chapter === chapterId);
  const cleared = new Set(game.player.progress.clearedStages);
  const visible = inChapter.filter((s) => isStageUnlocked(game.player, s));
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
      h('span.camp-status', null, done ? 'CLEAR' : boss ? 'BOSS' : 'NEW'),
      spriteEl(boss ? 'icon.map.camp_boss' : 'icon.map.camp', { kind: 'building', color: boss ? '#8a2a1a' : '#7a5a32', level: boss ? 5 : 2 }, { height: boss ? 88 : 68, className: 'camp-marker', alt: '' }),
      h('span.camp-plate', null,
        h('b.camp-name', null, s.name),
        h('span.camp-cost', null, 'Energy ', energyIcon(14), ` ${s.energyCost}`)));
  });

  const el = h('main.screen.map-screen', null,
    backgroundEl(chapter.map),
    h('header.map-top', null,
      h('button.btn.map-back', { onclick: () => navigate('menu'), 'aria-label': 'Back' }, '‹ Back'),
      energy.el),
    h('section.map-field', null, trail, ...camps),
    h('footer.map-foot', null,
      h('span.map-region', null, chapter.region),
      h('b.map-chapter', null, `Chapter ${chapter.id} · ${chapter.name}`)));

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
    startBtn.onclick = () => { m.close(); navigate(repeat ? `battle/${s.id}/${repeat > 0 ? repeat : 'inf'}` : `battle/${s.id}`); };
    renderRepeat(); renderStart();

    const m = modal(h('div.prep', null,
      h('div.prep-head', null,
        h('span.prep-status', { class: done ? 'clear' : 'new' }, done ? 'CLEAR' : isBoss(s) ? 'BOSS' : 'NEW'),
        h('h2', null, s.name),
        h('p.small', null, s.description)),
      h('div.prep-block', null,
        h('h3', null, 'Enemies'),
        h('div.prep-enemies', null, ...enemyIds.map((id) => spriteEl(assetIds.enemyIdle(id), { kind: 'enemy', enemyId: id }, { height: game.db.enemy(id).boss ? 64 : 48, alt: game.db.enemy(id).name }))),
        h('span.small', null, `${s.waves.length} waves`)),
      h('div.prep-block', null,
        h('h3', null, 'Rewards'),
        h('div.rewards', null,
          h('span.reward', null, currencyIcon('gold', 18), ` ${s.rewards.gold}`),
          h('span.reward', null, `XP ${s.rewards.heroXp}`),
          ...s.rewards.drops.slice(0, 3).map((d) => itemStack(d)),
          !done ? h('span.reward.first', null, 'First clear ', currencyIcon('gems', 16), ` ${s.rewards.firstClear.gems}`) : null)),
      h('div.prep-block', null,
        h('div.row.spread', null, h('h3', null, 'Team'), h('button.btn.btn-small', { onclick: () => { m.close(); navigate(`team/prep/${s.id}`); } }, 'Change')),
        h('div.prep-team', null, ...Array.from({ length: 5 }, (_, i) => {
          const o = team[i];
          return o ? h('div.prep-unit', { class: i === 0 ? 'leader' : '' }, heroPortrait(o.heroId, o.tier, 56), h('span', null, `Lv ${o.level}`))
            : h('div.prep-unit.empty', null, '+');
        }))),
      h('div.prep-block', null, h('h3', null, 'Auto-repeat'), repeatRow),
      startBtn,
      energyNote,
      h('button.btn.btn-ghost.prep-close', { onclick: () => m.close() }, 'Close')));
  }

  // Returning from the team screen reopens the prep sheet for that stage.
  const reopen = params[0] ? game.db.stages.get(params[0]) : undefined;
  if (reopen && isStageUnlocked(game.player, reopen)) requestAnimationFrame(() => openPrep(reopen));

  return { el, dispose: energy.dispose };
};
