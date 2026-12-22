import { game } from '../../core/game';
import { TEAM_SIZE } from '../../systems/player';
import { isRecruit } from '../../systems/recruits';
import { emptyPillar, menuScene, topBar, unitPillar } from '../components/common';
import { unitCell } from '../components/units';
import { h } from '../dom';
import type { Screen } from '../router';

export const teamScreen: Screen = ({ navigate, params }) => {
  const returnTo = params[0] === 'prep' && params[1] ? `campaign/${params[1]}` : params[0] ? 'campaign' : 'menu';
  const bar = topBar('Team', () => navigate(returnTo));
  const slots = h('div.home-team.team-edit');
  const roster = h('div.unit-grid');
  const leaderInfo = h('p.leader-info');

  function render() {
    const team = game.teamHeroes();
    slots.replaceChildren(...Array.from({ length: TEAM_SIZE }, (_, i) => {
      const o = team[i];
      if (!o) return emptyPillar();
      const name = game.db.hero(o.heroId).name;
      return unitPillar(o, { leader: i === 0, tag: i === 0 ? 'Leader' : undefined, label: i === 0 ? `${name}, leader` : `Make ${name} the leader`, onClick: () => makeLeader(o.uid) });
    }));
    const inTeam = new Set(game.player.team);
    roster.replaceChildren(...[...game.player.heroes].sort((a, b) => Number(isRecruit(a)) - Number(isRecruit(b)) || b.tier - a.tier || b.level - a.level).map((o) => unitCell(o, { tag: inTeam.has(o.uid) ? 'Team' : undefined, onClick: () => toggle(o.uid) })));
    const leader = team[0];
    const ls = leader && game.db.heroTier(leader.heroId, leader.tier).abilities.leader;
    leaderInfo.replaceChildren(...(ls ? [h('b', null, game.db.ability(ls).name), h('span', null, game.db.ability(ls).description)] : [h('span', null, leader && isRecruit(leader) ? 'Recruits have no leader skill. Put a hero first to use one.' : 'Your leader has no leader skill yet (unlocks at tier 3).')]));
  }

  function toggle(uid: string) {
    game.update((p) => {
      if (p.team.includes(uid)) {
        if (p.team.length === 1) { game.toast('Your team needs at least one unit', 'bad'); return; }
        p.team = p.team.filter((u) => u !== uid);
      } else if (p.team.length >= TEAM_SIZE) {
        game.toast(`A team holds ${TEAM_SIZE} units`, 'bad');
      } else p.team.push(uid);
    });
    render();
  }

  function makeLeader(uid: string) {
    game.update((p) => { p.team = [uid, ...p.team.filter((u) => u !== uid)]; });
    render();
  }

  render();
  const el = h('main.screen', null, menuScene('bg.units', 'bg.hub'), bar.el,
    h('div.content', null,
      slots, leaderInfo, h('p.small.center', null, 'Tap someone above to make them the leader.'),
      h('h2.section-title', null, 'Your units'), h('p.small.center', null, 'Tap a unit to add or remove it.'), roster,
      h('div.row.center', null, h('button.btn.primary', { onclick: () => navigate(returnTo) }, 'Done'))));
  return { el, dispose: bar.dispose };
};
