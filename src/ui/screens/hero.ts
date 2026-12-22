import { game } from '../../core/game';
import { assetIds, assets, bestTierAsset } from '../../assets/registry';
import { spriteEl } from '../../assets/sprite';
import { ELEMENT_COLORS } from '../../assets/placeholder';
import { ELEMENT_LABEL, STAT_KEYS, type HeroTierDef } from '../../data/types';
import { TEAM_SIZE, type OwnedHero } from '../../systems/player';
import { canEvolve, evolve, heroStats, useTomes, xpToNext } from '../../systems/progression';
import { infuseRoom, infuseSoul, ownedSouls, soulXpFor } from '../../systems/soulstones';
import { STAT_LABEL, elementScene, heroBustEl, heroSplashEl, itemIcon, itemStack, modal, soulIcon, statBar, statIcon, tierStars, topBar } from '../components/common';
import { backButton, diamondButton, namePlate, tabRow, valueCell } from '../components/kit';
import { fmt, h, sleep } from '../dom';
import type { Screen } from '../router';
import { gearSlots } from '../components/gear';
import { stageEl } from '../stage';
import { gearBonus } from '../../systems/crafting';

function splash(heroId: string, tier: number, height: number, exact = false) {
  return heroSplashEl(heroId, tier, height, exact);
}

export function abilityList(tier: HeroTierDef, heroId: string) {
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
        h('div.companion-row', null, assets.url(assetIds.companion(heroId, cid)) ? spriteEl(assetIds.companion(heroId, cid), { kind: 'companion', heroId, companionId: cid }, { height: 48 }) : null,
          h('div', null, h('b', null, c.name), h('p', null, `${c.description} Adds ${c.bonusHits} hits to skills and ultimates.`))));
    }));
}

type UnitTab = 'stats' | 'skills' | 'gear';

/**
 * Unit detail: splash art over a painted element scene, the name plate, then a framed sheet with
 * Stats, Skills and Gear tabs. The page itself never scrolls; long tabs scroll inside the frame.
 */
export const heroScreen: Screen = ({ navigate, params, has }) => {
  const o = game.hero(params[0]);
  if (!o) { navigate('heroes'); return { el: h('main.screen') }; }
  const def = game.db.hero(o.heroId);
  const maxTier = def.tiers.length;
  let tab: UnitTab = 'stats';
  const art = h('div.unit-art');
  const sheet = h('section.unit-sheet.panel', { role: 'tabpanel' });

  function stats(): HTMLElement[] {
    const t = game.db.heroTier(o!.heroId, o!.tier);
    const s = heroStats(game.db, o!, game.player.progress.smithing?.level ?? 1);
    const atMax = o!.level >= t.maxLevel;
    const need = xpToNext(o!.level, o!.tier);
    const enhanced = Object.values(o!.infused ?? {}).reduce((a, v) => a + (v ?? 0), 0);
    const inTeam = game.player.team.includes(o!.uid);
    const ready = canEvolve(game.db, game.player, o!).ok;
    return [
      h('div.us-head', null,
        h('div.us-thumb', null, heroBustEl(o!.heroId, o!.tier)),
        h('div.us-level', null, tierStars(o!.tier, maxTier),
          h('div.us-lv', null, h('b', null, `Level ${o!.level}`), h('span', null, atMax ? 'Max level' : `${fmt(o!.xp)} / ${fmt(need)} XP`)),
          statBar(atMax ? 1 : o!.xp, atMax ? 1 : need, 'xp'))),
      h('div.us-grid', null,
        valueCell('Element', ELEMENT_LABEL[def.element]), valueCell('Type', def.heroClass),
        valueCell('Enhanced', enhanced ? `+${fmt(enhanced)}` : 'Not yet'), valueCell('Evolution', o!.tier >= maxTier ? 'Final' : `${o!.tier} of ${maxTier}`),
        ...STAT_KEYS.map((k) => valueCell(STAT_LABEL[k], fmt(s[k]), statIcon(k, 20), 'num'))),
      h('div.us-actions', null,
        h('button.btn', { class: atMax ? '' : 'primary', onclick: () => openLevelUp(o!, render, has('feed') ? () => navigate(`feed/${o!.uid}`) : undefined) }, 'Level up'),
        h('button.btn', { class: ready ? 'primary' : '', onclick: () => navigate(`evolve/${o!.uid}`) }, 'Evolve'),
        h('button.btn', { onclick: () => {
          if (!inTeam && game.player.team.length < TEAM_SIZE) game.update((p) => { p.team.push(o!.uid); });
          navigate('team');
        } }, inTeam || game.player.team.length >= TEAM_SIZE ? 'Edit team' : 'Add to team')),
    ];
  }

  function gear(): HTMLElement[] {
    const b = gearBonus(game.db, o!, game.player.progress.smithing?.level ?? 1);
    const total = STAT_KEYS.filter((k) => b[k]).map((k) => `+${fmt(b[k])} ${STAT_LABEL[k]}`).join(', ');
    return [gearSlots(o!, render), h('p.small', null, total ? `Gear bonus: ${total}` : 'Tap a slot to equip gear from the Forge.')];
  }

  function render() {
    const t = game.db.heroTier(o!.heroId, o!.tier);
    const H = stageEl().clientHeight || 760;
    art.replaceChildren(splash(o!.heroId, o!.tier, Math.round(Math.min(600, H - 350))));
    sheet.className = `unit-sheet panel tab-${tab}`;
    sheet.replaceChildren(...(tab === 'stats' ? stats() : tab === 'gear' ? gear()
      : [h('p.us-tier', null, t.name), abilityList(t, o!.heroId), h('p.us-lore', null, def.lore)]));
    sheet.scrollTop = 0;
  }
  render();

  const el = h('main.screen.unit-screen', { class: assets.url(bestTierAsset(assetIds.heroSplash, def.id, o.tier)) ? '' : 'no-art', style: { '--el': ELEMENT_COLORS[def.element] } as unknown as CSSStyleDeclaration },
    elementScene(def.element), art,
    h('button.unit-restore', { onclick: () => el.classList.remove('art-only'), 'aria-label': 'Show details' }),
    backButton(() => navigate('heroes')),
    diamondButton('⌕', 'View art', () => el.classList.add('art-only'), 'View art'),
    h('div.unit-bottom', null,
      namePlate(def.name, def.element),
      h('p.unit-epithet', null, def.epithet),
      tabRow<UnitTab>([['stats', 'Stats'], ['skills', 'Skills'], ['gear', 'Gear']], tab, (k) => { tab = k; render(); }),
      sheet));
  return { el };
};

/** Level up dialog: tomes and soul stones, plus feeding other units when that screen exists. */
export function openLevelUp(o: OwnedHero, onChange: () => void, feed?: () => void) {
  const body = h('div.levelup');
  const m = modal(body, { className: 'levelup-modal', closeX: true });
  const render = () => {
    const max = game.db.heroTier(o.heroId, o.tier).maxLevel;
    const atMax = o.level >= max;
    const need = xpToNext(o.level, o.tier);
    const tomes = (['tome_minor', 'tome_greater', 'tome_grand', 'tome_mythic'] as const).map((id) => {
      const have = game.player.inventory[id] ?? 0;
      return h('button.soul-row', { disabled: have === 0 || atMax, onclick: () => { game.update((p) => useTomes(game.db, p, o, id, 1)); refresh(); } },
        itemIcon(id, 28), h('span', null, h('div.sr-name', null, game.db.item(id).name), h('div.sr-sub', null, `+${fmt(game.db.item(id).xp ?? 0)} XP`)), h('b.sr-qty', null, `×${have}`));
    });
    body.replaceChildren(...[
      h('h2', null, `${game.db.hero(o.heroId).name}, level ${o.level}`),
      statBar(atMax ? 1 : o.xp, atMax ? 1 : need, 'xp'),
      h('p.small', { class: atMax ? 'good' : '' }, atMax ? (o.tier < game.db.hero(o.heroId).tiers.length ? 'Max level reached. Evolve to go further.' : 'Max level at the final evolution.') : `${fmt(o.xp)} / ${fmt(need)} XP, max level ${max}`),
      h('h3', null, 'Tomes'), h('div.soul-list', null, ...tomes),
      ...soulSection(o, refresh),
      feed ? h('div.us-actions', null, h('button.btn.primary', { onclick: () => { m.close(); feed(); } }, 'Feed units')) : null,
    ].filter((n): n is HTMLElement => !!n));
  };
  const refresh = () => { render(); onChange(); };
  render();
}

/** Soul infusion: feed dropped soul stones to the unit. Its own element gives double XP. */
function soulSection(o: OwnedHero, render: () => void): (HTMLElement | null)[] {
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
  return [
    h('h3', null, 'Soul stones'),
    h('p.small', null, `${ELEMENT_LABEL[def.element]} stones give ${def.name} double XP. Radiant stones also add a stat for good, up to a limit that grows with each evolution.`),
    infused.length ? h('p.small.good', null, `Infused bonus: ${infused.map(([k, v]) => `+${v} ${k.toUpperCase()}`).join(', ')}`) : null,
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
    matching.length && !atMax ? h('div.soul-actions', null, h('button.btn.primary', { onclick: () => { for (const m of matching) infuse(m.itemId, m.qty); } }, `Infuse all ${ELEMENT_LABEL[def.element]} stones`)) : null];
}

/** Evolution screen: the tier path, a preview of any tier, requirements and the evolve sequence. */
export const evolveScreen: Screen = ({ navigate, params }) => {
  const o = game.hero(params[0]);
  const bar = topBar('Evolution', () => navigate(o ? `hero/${o.uid}` : 'heroes'));
  if (!o) { navigate('heroes'); return { el: h('main.screen'), dispose: bar.dispose }; }
  const def = game.db.hero(o.heroId);
  let preview = Math.min(def.tiers.length, o.tier + 1);
  const body = h('div.content');

  function render() {
    const track = h('div.tier-track', { style: { gridTemplateColumns: `repeat(${def.tiers.length}, minmax(0, 1fr))` } }, ...def.tiers.map((t) => h('button.tier-node', {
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
        previewArt(),
        h('div', null,
          h('h3', null, pt.name), tierStars(preview, def.tiers.length),
          h('p.small', null, `${preview > o!.tier ? 'Not yet unlocked' : preview === o!.tier ? 'Current form' : 'Past form'}. Max level ${pt.maxLevel}, with ${fmt(pt.maxStats.hp)} HP and ${fmt(pt.maxStats.atk)} ATK.`),
          abilityList(pt, o!.heroId))),
      req);
  }

  /** The previewed form. Until its own art is painted, the closest finished form stands in as a shadow. */
  function previewArt(): HTMLElement {
    const ready = !!assets.url(assetIds.heroSplash(o!.heroId, preview)) || !assets.url(bestTierAsset(assetIds.heroSplash, o!.heroId, preview));
    return h('div.splash-wrap', { class: ready ? '' : 'to-come' }, splash(o!.heroId, preview, 260, ready), ready ? null : h('span.small', null, 'Art still to come'));
  }

  async function doEvolve() {
    const fromTier = o!.tier;
    const result = game.update((p) => evolve(game.db, p, o!));
    if (!result.ok) { game.toast('Cannot evolve yet', 'bad'); return; }
    const stage = h('div.evo-stage');
    const m = modal(h('div.evo-sequence', null, stage), { dismissable: false });
    stage.append(splash(o!.heroId, fromTier, 300));
    await sleep(700);
    stage.classList.add('flash');
    await sleep(900);
    stage.replaceChildren(splash(o!.heroId, o!.tier, 300));
    stage.classList.remove('flash');
    stage.classList.add('reveal');
    const t = game.db.heroTier(o!.heroId, o!.tier);
    stage.after(h('div.evo-text', null, h('h2', null, 'Evolution!'), h('p', null, `${def.name} became ${t.name}`), tierStars(o!.tier, def.tiers.length),
      t.companions.length ? h('p.good', null, `Companion${t.companions.length > 1 ? 's' : ''}: ${t.companions.map((c) => def.companions.find((x) => x.id === c)!.name).join(' and ')}`) : null,
      h('button.btn.primary', { onclick: () => { m.close(); preview = Math.min(def.tiers.length, o!.tier + 1); render(); } }, 'Continue')));
  }

  render();
  const el = h('main.screen.evolve-screen', null, elementScene(def.element), bar.el, body);
  return { el, dispose: bar.dispose };
};
