import { game } from '../../core/game';
import { TEAM_SIZE } from '../../systems/player';
import { backgroundEl } from '../../assets/sprite';
import { heroTile, topBar } from '../components/common';
import { h } from '../dom';
import type { Screen } from '../router';

export const teamScreen: Screen = ({ navigate, params }) => {
  const returnTo = params[0] === 'prep' && params[1] ? `campaign/${params[1]}` : params[0] ? 'campaign' : 'menu';
  const bar = topBar('Team', () => navigate(returnTo));
  const slots = h('div.team-slots');
  const roster = h('div.hero-grid');
  const leaderInfo = h('p.leader-info');

  function render() {
    const team = game.teamHeroes();
    slots.replaceChildren(...Array.from({ length: TEAM_SIZE }, (_, i) => {
      const o = team[i];
      if (!o) return h('div.team-slot.empty', null, i === 0 ? 'Leader' : `Slot ${i + 1}`);
      return h('div.team-slot', null, heroTile(o, { badge: i === 0 ? 'Leader' : undefined, onClick: () => toggle(o.uid) }),
        i > 0 ? h('button.btn.btn-small', { onclick: () => makeLeader(o.uid) }, 'Make leader') : null);
    }));
    const inTeam = new Set(game.player.team);
    roster.replaceChildren(...game.player.heroes.map((o) => heroTile(o, { selected: inTeam.has(o.uid), onClick: () => toggle(o.uid) })));
    const leader = team[0];
    const ls = leader && game.db.heroTier(leader.heroId, leader.tier).abilities.leader;
    leaderInfo.replaceChildren(ls ? `Leader skill: ${game.db.ability(ls).name}. ${game.db.ability(ls).description}` : 'Your leader has no leader skill yet (unlocks at tier 3).');
  }

  function toggle(uid: string) {
    game.update((p) => {
      if (p.team.includes(uid)) {
        if (p.team.length === 1) { game.toast('Your team needs at least one hero', 'bad'); return; }
        p.team = p.team.filter((u) => u !== uid);
      } else if (p.team.length >= TEAM_SIZE) {
        game.toast(`A team holds ${TEAM_SIZE} heroes`, 'bad');
      } else p.team.push(uid);
    });
    render();
  }

  function makeLeader(uid: string) {
    game.update((p) => { p.team = [uid, ...p.team.filter((u) => u !== uid)]; });
    render();
  }

  render();
  const el = h('main.screen', null, backgroundEl('bg.hub'), bar.el,
    h('div.content', null,
      h('h2.section-title', null, 'Your team'), slots, leaderInfo,
      h('h2.section-title', null, 'Tap a hero to add or remove'), roster,
      h('div.row.center', null, h('button.btn.primary', { onclick: () => navigate(returnTo) }, 'Done'))));
  return { el, dispose: bar.dispose };
};
