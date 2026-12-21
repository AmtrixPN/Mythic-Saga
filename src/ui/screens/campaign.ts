import { game } from '../../core/game';
import { backgroundEl, spriteEl } from '../../assets/sprite';
import { assetIds } from '../../assets/registry';
import { isStageUnlocked } from '../../systems/rewards';
import { currencyIcon, heroTile, itemStack, topBar } from '../components/common';
import { h } from '../dom';
import type { Screen } from '../router';

export const campaignScreen: Screen = ({ navigate }) => {
  const bar = topBar('Campaign', () => navigate('menu'));
  const stages = [...game.db.stages.values()];
  const cleared = new Set(game.player.progress.clearedStages);

  const list = stages.map((s) => {
    const unlocked = isStageUnlocked(game.player, s);
    const enemyIds = [...new Set(s.waves.flatMap((w) => w.enemies.map((e) => e.enemyId)))];
    const boss = enemyIds.some((id) => game.db.enemy(id).boss);
    return h('section.stage.panel', { class: [unlocked ? '' : 'locked', cleared.has(s.id) ? 'cleared' : '', boss ? 'boss' : ''].join(' ') },
      h('div.stage-head', null,
        h('span.stage-num', null, `${s.chapter}-${s.order}`),
        h('div', null, h('h3', null, s.name, boss ? h('span.tag.boss', null, 'BOSS') : null, cleared.has(s.id) ? h('span.tag.clear', null, 'CLEARED') : null), h('p.small', null, s.description))),
      h('div.stage-enemies', null, ...enemyIds.map((id) => spriteEl(assetIds.enemyIdle(id), { kind: 'enemy', enemyId: id }, { height: game.db.enemy(id).boss ? 56 : 40, flip: false, alt: game.db.enemy(id).name }))),
      h('div.stage-foot', null,
        h('div.rewards', null,
          h('span.reward', null, currencyIcon('gold', 14), ` ${s.rewards.gold}`),
          h('span.reward', null, `XP ${s.rewards.heroXp}`),
          ...s.rewards.drops.slice(0, 3).map((d) => itemStack(d)),
          !cleared.has(s.id) ? h('span.reward.first', null, 'First clear: ', currencyIcon('gems', 14), ` ${s.rewards.firstClear.gems}`) : null),
        h('button.btn.primary', { disabled: !unlocked, onclick: () => navigate(`battle/${s.id}`) }, unlocked ? `${s.waves.length} waves · Fight` : 'Locked')));
  });

  const team = game.teamHeroes();
  const el = h('main.screen', null, backgroundEl('bg.battle.forest'), bar.el,
    h('div.content', null,
      h('section.panel.team-preview', null,
        h('div.row.spread', null, h('h3', null, 'Team'), h('button.btn.btn-small', { onclick: () => navigate('team/campaign') }, 'Edit')),
        h('div.team-row', null, ...team.map((o, i) => heroTile(o, { badge: i === 0 ? 'Leader' : undefined, onClick: () => navigate(`hero/${o.uid}`) })))),
      h('h2.section-title', null, 'Chapter 1: The Whispering Wilds'),
      h('p.small.center', null, 'Elements: Fire beats Earth, Earth beats Thunder, Thunder beats Water, Water beats Fire. Light and Dark beat each other.'),
      ...list));
  return { el, dispose: bar.dispose };
};
