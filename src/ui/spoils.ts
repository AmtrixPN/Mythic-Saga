import { game } from '../core/game';
import type { StageDef } from '../data/types';
import { XP_PER_ENERGY, addSummonerXp } from '../systems/account';
import { currentEnergy } from '../systems/energy';
import { grantStageRewards } from '../systems/rewards';
import { currencyIcon, itemStack, modal } from './components/common';
import { unitCell } from './components/units';
import { fmt, h } from './dom';
import { countUp, staggerIn } from './motion';

export interface SpoilsOptions {
  stage: StageDef;
  teamUids: string[];
  boost: { gold?: number; xp?: number };
  /** Auto-repeat runs left, this one included (Infinity for endless, 0 when not repeating). */
  runsLeft: number;
  navigate: (path: string) => void;
  isDisposed: () => boolean;
}

/** Spoils of war: banks a won quest's rewards and lists all of them, with any enemy that joined. */
export function openSpoils({ stage, teamUids, boost, runsLeft, navigate, isDisposed }: SpoilsOptions) {
  const summonerXp = stage.energyCost * XP_PER_ENERGY;
  const { rewards, summonerUp } = game.update((p) => ({
    rewards: grantStageRewards(game.db, p, stage, teamUids, game.rng, { gold: boost.gold, xp: boost.xp }),
    summonerUp: addSummonerXp(p, summonerXp),
  }));
  if (summonerUp) game.toast(`Summoner level ${game.player.progress.summonerLevel}! Energy refilled`, 'good');

  const more = runsLeft - 1;
  const canRepeat = runsLeft > 0 && more > 0 && currentEnergy(game.player) >= stage.energyCost;
  const repeatNote = h('p.repeat-note');
  let timer = 0;
  const leave = (path: string) => { clearInterval(timer); m.close(); navigate(path); };
  const stopBtn = canRepeat ? h('button.btn.danger', { onclick: () => { clearInterval(timer); repeatNote.textContent = 'Auto-repeat stopped.'; stopBtn!.remove(); } }, 'Stop repeat') : null;

  const counts: [HTMLElement, number][] = [];
  const row = (icon: HTMLElement | null, label: string, value: number) => {
    const num = h('b', null, '0');
    counts.push([num, value]);
    return h('div.spoil-row', null, h('span.spoil-icon', null, icon), h('span', null, label), num);
  };
  const lvl = rewards.levelUps.filter((l) => l.levelsGained > 0);
  const next = [...game.db.stages.values()].find((s) => s.requires === stage.id);

  const m = modal(h('div.result.victory.spoils', null,
    h('h2', null, 'Spoils of war'),
    h('p.spoils-stage', null, rewards.firstClear ? `${stage.name}: first clear!` : `${stage.name} cleared`),
    h('div.spoil-list', null,
      row(null, 'XP for each unit', rewards.heroXp),
      row(null, 'Summoner XP', summonerXp),
      row(currencyIcon('gold', 20), 'Gold', rewards.gold),
      row(currencyIcon('orbs', 20), 'Soul orbs', rewards.orbs),
      rewards.gems ? row(currencyIcon('gems', 20), 'Gems', rewards.gems) : null),
    rewards.recruits.length ? h('section.spoil-joined', null,
      h('h3', null, 'Joined your side'),
      ...rewards.recruits.map((r) => {
        const def = game.db.hero(r.heroId);
        return h('div.joined-row', null,
          unitCell({ heroId: r.heroId, tier: r.tier, level: 1 }),
          h('div', null,
            h('b.joined-name', null, def.name), r.isNew ? h('span.new-tag', null, 'NEW') : null,
            h('p.small', null, r.orbsInstead ? `Storage is full, so it became ${fmt(r.orbsInstead)} soul orbs.` : 'Use it in your team, disenchant it, or feed it to another unit.')));
      })) : null,
    rewards.items.length ? h('section', null, h('h3', null, 'Items found'), h('div.row.center', null, ...rewards.items.map((i) => itemStack(i)))) : null,
    lvl.length ? h('p.small.good', null, lvl.map((l) => { const o = game.hero(l.uid)!; return `${game.db.hero(o.heroId).name} reached Lv ${o.level}`; }).join(' · ')) : null,
    repeatNote,
    h('div.spoil-actions', null,
      stopBtn,
      h('button.btn', { onclick: () => leave(`battle/${stage.id}`) }, 'Fight again'),
      next ? h('button.btn', { onclick: () => leave(`campaign/${next.id}`) }, 'Next stage') : null,
      h('button.btn.primary', { onclick: () => leave('campaign') }, 'Continue'))), { dismissable: false });

  if (canRepeat) {
    let n = 3;
    const tick = () => {
      if (isDisposed()) { clearInterval(timer); return; }
      repeatNote.textContent = `Next run in ${n}… ${more === Infinity ? '' : `(${more} left)`}`;
      if (n-- <= 0) leave(`battle/${stage.id}/${more === Infinity ? 'inf' : more}`);
    };
    timer = window.setInterval(tick, 1000);
    tick();
  } else if (runsLeft > 0) {
    repeatNote.textContent = more > 0 ? 'Auto-repeat stopped: out of energy.' : 'Auto-repeat finished.';
  }
  for (const [el, value] of counts) countUp(el, 0, value, 800);
  staggerIn([...document.querySelectorAll<HTMLElement>('.spoils .spoil-row, .spoils .joined-row, .spoils .item-stack')], 80);
}
