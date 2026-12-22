import { game } from '../../core/game';
import { assetIds } from '../../assets/registry';
import { backgroundEl, spriteEl } from '../../assets/sprite';
import { ELEMENT_COLORS } from '../../assets/placeholder';
import { ELEMENT_LABEL, STAT_KEYS, type HeroTierDef } from '../../data/types';
import type { OwnedHero } from '../../systems/player';
import { canEvolve, evolve, heroStats, maxTier, useTomes, xpToNext } from '../../systems/progression';
import { infuseRoom, infuseSoul, ownedSouls, soulXpFor } from '../../systems/soulstones';
import { elementIcon, heroBustEl, heroSplashEl, itemIcon, itemStack, modal, soulIcon, statBar, tierStars, topBar } from '../components/common';
import { fmt, h, sleep } from '../dom';
import type { Screen } from '../router';
import { gearSlots } from '../components/gear';

const STAT_LABEL = { hp: 'HP', atk: 'ATK', def: 'DEF', rec: 'REC' } as const;

function splash(heroId: string, tier: number, height: number, exact = false) {
  return heroSplashEl(heroId, tier, height, exact);
}

function abilityList(tier: HeroTierDef, heroId: string) {
  const rows: [string, string | null][] = [
    ['Attack', tier.abilities.attack], ['Skill', tier.abilities.skill], ['Ultimate', tier.abilities.ultimate], ['Leader', tier.abilities.leader],
    ...tier.abilities.passives.map((p) => ['Passive', p] as [string, string]),
  ];
  const def = game.db.hero(heroId);
  return h('div.abilities', null,
    ...rows.filter(([, id]) => id).map(([label, id]) => {
      const a = game.db.ability(id!);
      return h('div.ability', null, h('span.kind', { class: label.toLowerCase() }, label), h('div', null, h('b', null, a.name), a.cooldown ? h('span.cd', null, ` · ${a.cooldown} turn cooldown`) : null, h('p', null, a.description)));
    }),
    ...tier.companions.map((cid) => {
      const c = def.companions.find((x) => x.id === cid)!;
      return h('div.ability', null, h('span.kind.companion', null, 'Companion'),
        h('div.companion-row', null, spriteEl(assetIds.companion(heroId, cid), { kind: 'companion', heroId, companionId: cid }, { height: 48 }),
          h('div', null, h('b', null, c.name), h('p', null, `${c.description} Adds ${c.bonusHits} hits to skills and ultimates.`))));
    }));
}

function header(o: OwnedHero) {
  const def = game.db.hero(o.heroId);
  const t = game.db.heroTier(o.heroId, o.tier);
  return h('section.hero-header.panel', { style: { '--el': ELEMENT_COLORS[def.element] } as unknown as CSSStyleDeclaration },
    h('div.splash-wrap', null, splash(o.heroId, o.tier, 300)),
    h('div.hero-info', null,
      h('div.name-row', null, elementIcon(def.element, 22), h('h2', null, def.name)),
      h('p.epithet', null, def.epithet),
      h('p.tier-name', null, `Tier ${o.tier}: ${t.name}`),
      tierStars(o.tier, def.tiers.length),
      h('p.class', null, `${ELEMENT_LABEL[def.element]} · ${def.heroClass}`),
    ));
}

export const heroScreen: Screen = ({ navigate, params }) => {
  const o = game.hero(params[0]);
  const bar = topBar('Unit', () => navigate('heroes'));
  if (!o) { navigate('heroes'); return { el: h('main.screen'), dispose: bar.dispose }; }
  const def = game.db.hero(o.heroId);
  const body = h('div.content');

  function render() {
    const t = game.db.heroTier(o!.heroId, o!.tier);
    const stats = heroStats(game.db, o!, game.player.progress.smithing?.level ?? 1);
    const atMax = o!.level >= t.maxLevel;
    const need = xpToNext(o!.level, o!.tier);
    const tomes = (['tome_minor', 'tome_greater', 'tome_grand', 'tome_mythic'] as const).map((id) => {
      const have = game.player.inventory[id] ?? 0;
      return h('button.btn.tome', { disabled: have === 0 || atMax, onclick: () => { game.update((p) => useTomes(game.db, p, o!, id, 1)); render(); } },
        itemIcon(id, 24), h('span', null, `${game.db.item(id).name} (${have})`));
    });
    body.replaceChildren(
      header(o!),
      h('section.panel', null,
        h('h3', null, `Level ${o!.level} / ${t.maxLevel}`),
        atMax ? h('p.small.good', null, o!.tier < maxTier(game.db, o!.heroId) ? 'Max level reached. Ready to evolve!' : 'Max level at the final tier.') : h('div', null, statBar(o!.xp, need, 'xp'), h('p.small', null, `${fmt(o!.xp)} / ${fmt(need)} XP`)),
        h('div.stats', null, ...STAT_KEYS.map((k) => h('div.stat', null, h('span', null, STAT_LABEL[k]), h('b', null, fmt(stats[k]))))),
        h('div.row', null, ...tomes),
        h('div.row', null,
          h('button.btn.primary', { onclick: () => navigate(`evolve/${o!.uid}`) }, o!.tier < maxTier(game.db, o!.heroId) ? 'Evolution' : 'Evolution path'),
          h('button.btn', { disabled: atMax, onclick: () => navigate(`feed/${o!.uid}`) }, 'Feed units'),
          h('button.btn', { onclick: () => { game.update((p) => { if (!p.team.includes(o!.uid) && p.team.length < 5) p.team.push(o!.uid); }); navigate('team'); } }, 'Team'))),
      soulPanel(o!, render),
      h('section.panel', null, h('h3', null, 'Equipment'), gearSlots(o!, render)),
      h('section.panel', null, h('h3', null, 'Abilities'), abilityList(t, o!.heroId)),
      h('section.panel', null, h('h3', null, 'Lore'), h('p', null, def.lore)),
    );
  }
  render();
  const el = h('main.screen', null, backgroundEl('bg.hub'), bar.el, body);
  return { el, dispose: bar.dispose };
};

/** Soul infusion: feed dropped soul stones to the unit. Its own element gives double XP. */
function soulPanel(o: OwnedHero, render: () => void): HTMLElement {
  const def = game.db.hero(o.heroId);
  const souls = ownedSouls(game.db, game.player);
  const atMax = o.level >= game.db.heroTier(o.heroId, o.tier).maxLevel;
  const infuse = (id: string, n: number) => {
    const r = game.update((p) => infuseSoul(game.db, p, p.heroes.find((x) => x.uid === o.uid)!, id, n));
    if (r.used) {
      const traits = Object.entries(r.traits).map(([k, v]) => `+${v} ${k.toUpperCase()}`).join(', ');
      game.toast(`Infused ${r.used}: ${r.xp ? `+${fmt(r.xp)} XP` : ''}${r.levelsGained ? `, +${r.levelsGained} Lv` : ''}${traits ? ` ${traits}` : ''}`);
    }
    render();
  };
  const matching = souls.filter((x) => game.db.item(x.itemId).soul!.element === def.element && !game.db.item(x.itemId).soul!.trait);
  const infused = Object.entries(o.infused ?? {}).filter(([, v]) => v);
  return h('section.panel.soul-panel', null,
    h('h3', null, 'Soul infusion'),
    h('p.small', null, `Feed soul stones to ${def.name}. ${ELEMENT_LABEL[def.element]} stones give double XP. Radiant stones also add a stat for good, up to a limit that grows with each evolution.`),
    infused.length ? h('p.small.good', null, `Infused bonus: ${infused.map(([k, v]) => `+${v} ${k.toUpperCase()}`).join(' · ')}`) : null,
    souls.length ? h('div.soul-list', null, ...souls.map(({ itemId, qty }) => {
      const it = game.db.item(itemId);
      const sx = it.soul!;
      const match = sx.element === def.element;
      const gain = atMax ? 0 : soulXpFor(game.db, o, itemId);
      const room = sx.trait ? infuseRoom(game.db, o, sx.trait) : 0;
      const sub = [gain ? `+${fmt(gain)} XP${match ? ' ×2' : ''}` : 'Max level', sx.trait ? (room ? `+${Math.min(room, sx.traitAmount)} ${sx.trait.toUpperCase()}` : `${sx.trait.toUpperCase()} bonus full`) : ''].filter(Boolean).join(' · ');
      return h('button.soul-row', { class: match ? 'match' : '', disabled: atMax && !room, onclick: () => infuse(itemId, 1), title: it.description },
        soulIcon(itemId, 30),
        h('span', null, h('div.sr-name', null, it.name), h('div.sr-sub', null, sub)),
        h('b.sr-qty', null, `×${qty}`));
    })) : h('p.small', null, 'No soul stones yet. Monsters drop them when you clear quests.'),
    matching.length && !atMax ? h('div.soul-actions', null, h('button.btn.primary', { onclick: () => { for (const m of matching) infuse(m.itemId, m.qty); } }, `Infuse all ${ELEMENT_LABEL[def.element]} stones`)) : null);
}

/** Evolution screen: the 8-tier path, a preview of any tier, requirements and the evolve sequence. */
export const evolveScreen: Screen = ({ navigate, params }) => {
  const o = game.hero(params[0]);
  const bar = topBar('Evolution', () => navigate(o ? `hero/${o.uid}` : 'heroes'));
  if (!o) { navigate('heroes'); return { el: h('main.screen'), dispose: bar.dispose }; }
  const def = game.db.hero(o.heroId);
  let preview = Math.min(maxTier(game.db, o!.heroId), o.tier + 1);
  const body = h('div.content');

  function render() {
    const track = h('div.tier-track', null, ...def.tiers.map((t) => h('button.tier-node', {
      class: [t.tier <= o!.tier ? 'unlocked' : 'locked', t.tier === o!.tier ? 'current' : '', t.tier === preview ? 'previewing' : ''].join(' '),
      onclick: () => { preview = t.tier; render(); }, 'aria-label': `Preview tier ${t.tier}`,
    }, h('div.node-bust', null, heroBustEl(o!.heroId, t.tier)), h('span.node-stars', null, `${t.tier}★`))));

    const pt = game.db.heroTier(o!.heroId, preview);
    const cur = game.db.heroTier(o!.heroId, o!.tier);
    const check = canEvolve(game.db, game.player, o!);
    const cost = cur.evolution;
    const req = cost ? h('section.panel.evo-req', null,
      h('h3', null, `Evolve to tier ${o!.tier + 1}: ${game.db.heroTier(o!.heroId, o!.tier + 1).name}`),
      h('ul.req-list', null,
        h('li', { class: o!.level >= cur.maxLevel ? 'ok' : 'missing' }, `Reach level ${cur.maxLevel} (now ${o!.level})`),
        h('li', { class: game.player.currencies.gold >= cost.gold ? 'ok' : 'missing' }, `${fmt(cost.gold)} gold (have ${fmt(game.player.currencies.gold)})`),
        cost.orbs ? h('li', { class: game.player.currencies.orbs >= cost.orbs ? 'ok' : 'missing' }, `${fmt(cost.orbs)} soul orbs (have ${fmt(game.player.currencies.orbs)})`) : null),
      h('div.row', null, ...cost.materials.map((m) => itemStack(m, game.player.inventory[m.itemId] ?? 0))),
      h('button.btn.primary.big', { disabled: !check.ok, onclick: doEvolve }, check.ok ? 'Evolve!' : 'Requirements not met'),
      check.ok ? null : h('p.small', null, cost.orbs ? 'Earn soul orbs from quests, or by disenchanting units you do not need.' : 'Earn materials and gold in the Campaign. Duplicate summons also give sigils and crystals.'),
    ) : h('section.panel', null, h('h3', null, 'Final form reached'), h('p', null, `${def.name} has reached the final tier.`));

    body.replaceChildren(
      h('section.panel', null, h('h3', null, `${def.name}'s evolution path`), track),
      h('section.panel.evo-preview', null,
        h('div.splash-wrap', null, splash(o!.heroId, preview, 260, true)),
        h('div', null,
          h('h3', null, `Tier ${preview}: ${pt.name}`), tierStars(preview, def.tiers.length),
          h('p.small', null, preview > o!.tier ? 'Not yet unlocked' : preview === o!.tier ? 'Current form' : 'Past form'),
          h('p.small', null, `Max level ${pt.maxLevel} · HP ${fmt(pt.maxStats.hp)} · ATK ${fmt(pt.maxStats.atk)} at max`),
          abilityList(pt, o!.heroId))),
      req);
  }

  async function doEvolve() {
    const fromTier = o!.tier;
    const result = game.update((p) => evolve(game.db, p, o!));
    if (!result.ok) { game.toast('Cannot evolve yet', 'bad'); return; }
    const stage = h('div.evo-stage');
    const m = modal(h('div.evo-sequence', null, stage), { dismissable: false });
    stage.append(splash(o!.heroId, fromTier, 300, true));
    await sleep(700);
    stage.classList.add('flash');
    await sleep(900);
    stage.replaceChildren(splash(o!.heroId, o!.tier, 300, true));
    stage.classList.remove('flash');
    stage.classList.add('reveal');
    const t = game.db.heroTier(o!.heroId, o!.tier);
    stage.after(h('div.evo-text', null, h('h2', null, 'Evolution!'), h('p', null, `${def.name} became ${t.name}`), tierStars(o!.tier, def.tiers.length),
      t.companions.length ? h('p.good', null, `Companion${t.companions.length > 1 ? 's' : ''}: ${t.companions.map((c) => def.companions.find((x) => x.id === c)!.name).join(' and ')}`) : null,
      h('button.btn.primary', { onclick: () => { m.close(); preview = Math.min(maxTier(game.db, o!.heroId), o!.tier + 1); render(); } }, 'Continue')));
  }

  render();
  const el = h('main.screen', null, backgroundEl('bg.summon_altar'), bar.el, body);
  return { el, dispose: bar.dispose };
};
