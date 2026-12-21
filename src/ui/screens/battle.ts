import { game } from '../../core/game';
import { assets, assetIds, bestTierAsset } from '../../assets/registry';
import { backgroundEl, spriteEl } from '../../assets/sprite';
import { ELEMENT_COLORS } from '../../assets/placeholder';
import { Battle, GAUGE_MAX, type ActionKind, type BattleEvent, type Unit } from '../../combat/battle';
import { grantStageRewards, isStageUnlocked } from '../../systems/rewards';
import { currentEnergy, spendEnergy } from '../../systems/energy';
import { XP_PER_ENERGY, addSummonerXp } from '../../systems/account';
import { confirmDialog, currencyIcon, elementIcon, heroPortrait, itemStack, modal } from '../components/common';
import { fmt, h, sleep } from '../dom';
import type { Screen } from '../router';

interface UnitView { root: HTMLElement; hp: HTMLElement; fx: HTMLElement; unit: Unit }
interface CardView { root: HTMLElement; hp: HTMLElement; hpText?: HTMLElement; gauge: HTMLElement; skill: HTMLButtonElement; ult: HTMLButtonElement }

export const battleScreen: Screen = ({ navigate, params }) => {
  const stage = game.db.stages.get(params[0] ?? '');
  if (!stage || !isStageUnlocked(game.player, stage)) { navigate('campaign'); return { el: h('main.screen') }; }
  // Quests cost energy, paid when the battle starts.
  if (!game.update((p) => spendEnergy(p, stage.energyCost))) {
    game.toast(`Not enough energy (${stage.energyCost} needed)`, 'bad');
    navigate('campaign');
    return { el: h('main.screen') };
  }
  // Auto-repeat: battle/<id>/<runs left | inf>. Repeat runs always fight on auto.
  const runsLeft = params[1] === 'inf' ? Infinity : Number(params[1] ?? 0) || 0;
  const repeating = runsLeft > 0;
  const team = game.teamHeroes();
  const teamUids = team.map((t) => t.uid);
  const battle = new Battle(game.db, team, stage, game.rng);
  let disposed = false;
  let busy = false;
  let target: string | undefined;
  let auto = repeating || game.player.settings.autoBattle;
  const speed = () => game.player.settings.battleSpeed;
  const wait = (ms: number) => sleep(ms / speed());

  const views = new Map<string, UnitView>();
  const cards = new Map<string, CardView>();
  const heroSide = h('div.side.heroes');
  const enemySide = h('div.side.enemies');
  const callout = h('div.callout');
  const waveLabel = h('span.wave');
  const turnLabel = h('span.turn');
  const endBtn = h('button.btn.end-turn', { onclick: () => void endTurn() }, 'End turn') as HTMLButtonElement;
  const autoBtn = h('button.btn.btn-small', { onclick: toggleAuto, 'aria-pressed': String(auto) }, `Auto: ${auto ? 'on' : 'off'}`) as HTMLButtonElement;
  const speedBtn = h('button.btn.btn-small', { onclick: () => { game.update((p) => { p.settings.battleSpeed = p.settings.battleSpeed === 1 ? 2 : 1; }); speedBtn.textContent = `${speed()}x`; } }, `${speed()}x`) as HTMLButtonElement;
  const commandBar = h('div.command-bar');
  const targetName = h('span.target-name');
  const targetEl = h('span.target-el');
  const targetFill = h('div.fill');
  const targetBar = h('div.target-bar', null, targetEl, targetName, h('div.bar.hp.target-hp', null, targetFill));
  function refreshTargetBar() {
    const t = target ? views.get(target)?.unit : undefined;
    targetBar.hidden = !t;
    if (!t) return;
    targetEl.replaceChildren(elementIcon(t.element, 18));
    targetName.textContent = t.boss ? t.name : `${t.name} Lv${t.level}`;
    targetFill.style.width = `${(t.hp / Math.max(1, t.maxHp)) * 100}%`;
  }

  // ------------------------------------------------------------------ views
  function unitView(u: Unit): UnitView {
    const isHero = u.side === 'hero';
    // Sizes are in stage units (the stage is always 420 wide, see ui/stage.ts).
    const size = u.boss ? 150 : isHero ? 78 : 72;
    const sprite = isHero
      ? spriteEl(bestTierAsset(assetIds.heroIdle, u.defId, u.tier!), { kind: 'hero', heroId: u.defId, tier: u.tier! }, { height: size, className: 'unit-sprite' })
      : spriteEl(assetIds.enemyIdle(u.defId), { kind: 'enemy', enemyId: u.defId }, { height: size, className: 'unit-sprite' });
    const companions = isHero ? game.db.heroTier(u.defId, u.tier!).companions.map((c) =>
      spriteEl(assetIds.companion(u.defId, c), { kind: 'companion', heroId: u.defId, companionId: c }, { height: (c === 'bramblehorn' ? 72 : 52) * (size / 96), className: `companion c-${c}` })) : [];
    const hpFill = h('div.fill');
    const fx = h('div.fx');
    const root = h('div.unit', { class: `${u.side}${u.boss ? ' boss' : ''}`, dataset: { id: u.id }, style: { '--el': ELEMENT_COLORS[u.element] } as unknown as CSSStyleDeclaration },
      h('div.unit-body', null, ...companions, sprite),
      h('div.unit-hp', null, h('div.bar.hp', null, hpFill)),
      isHero ? null : h('div.unit-label', null, elementIcon(u.element, 12), h('span', null, `${u.name}${u.boss ? '' : ` Lv${u.level}`}`)),
      h('div.reticle'), fx);
    if (!isHero) root.addEventListener('click', () => { target = u.id; refreshTargets(); });
    const v = { root, hp: hpFill, fx, unit: u };
    setHp(v, u.hp, u.maxHp);
    return v;
  }

  /**
   * Unit command card: portrait, HP numbers, Saga Burst gauge. Tap to attack, swipe up (or tap Burst)
   * for the ultimate once the gauge is full, Skill button for the skill.
   */
  function cardView(u: Unit): CardView {
    const hp = h('div.fill');
    const hpText = h('span.hp-num');
    const gauge = h('div.fill');
    const skillAb = u.abilities.skill ? game.db.ability(u.abilities.skill) : null;
    const ultAb = u.abilities.ultimate ? game.db.ability(u.abilities.ultimate) : null;
    const skill = h('button.btn.btn-small.skill', { onclick: (e: Event) => { e.stopPropagation(); void heroAct(u.id, 'skill'); }, title: skillAb?.description ?? '' }, skillAb ? 'Skill' : '—') as HTMLButtonElement;
    const ult = h('button.btn.btn-small.ult', { onclick: (e: Event) => { e.stopPropagation(); void heroAct(u.id, 'ultimate'); }, title: ultAb?.description ?? '' }, 'Burst') as HTMLButtonElement;
    let startY = 0, swiped = false;
    const root = h('div.hero-card', { role: 'button', tabindex: 0, 'aria-label': `${u.name}: tap to attack, swipe up for Saga Burst`, style: { '--el': ELEMENT_COLORS[u.element] } as unknown as CSSStyleDeclaration,
      onpointerdown: (e: PointerEvent) => { startY = e.clientY; swiped = false; },
      onpointerup: (e: PointerEvent) => { if (startY - e.clientY > 40) { swiped = true; if (battle.canUse(u, 'ultimate')) void heroAct(u.id, 'ultimate'); else game.toast('Saga Burst gauge not full yet'); } },
      onclick: () => { if (!swiped) void heroAct(u.id, 'attack'); },
      onkeydown: (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') void heroAct(u.id, 'attack'); } },
      h('div.card-portrait', null, heroPortrait(u.defId, u.tier!, 60), h('span.card-el', null, elementIcon(u.element, 18))),
      h('div.card-main', null,
        h('div.card-name', null, u.name),
        h('div.hp-row', null, h('span.hp-tag', null, 'HP'), hpText),
        h('div.bar.hp', null, hp),
        h('div.gauge-row', null, h('span.gauge-tag', null, 'SAGA BURST'), h('div.bar.gauge', null, gauge))),
      h('div.card-actions', null, skill, ult));
    setHp({ hp, hpText }, u.hp, u.maxHp);
    gauge.style.width = `${(u.gauge / GAUGE_MAX) * 100}%`;
    return { root, hp, hpText, gauge, skill, ult };
  }

  function setHp(v: { hp: HTMLElement; hpText?: HTMLElement }, hp: number, max: number) {
    const pct = Math.max(0, Math.min(100, (hp / Math.max(1, max)) * 100));
    v.hp.style.width = `${pct}%`;
    // The bar's ::before is a damage trail that catches up after a short delay.
    v.hp.parentElement?.style.setProperty('--trail', `${pct}%`);
    if (v.hpText) v.hpText.textContent = `${fmt(Math.max(0, hp))} / ${fmt(max)}`;
    if (target && views.get(target)?.unit === (v as UnitView).unit) refreshTargetBar();
    v.hp.classList.toggle('mid', hp / max < 0.5 && hp / max >= 0.25);
    v.hp.classList.toggle('low', hp / max < 0.25);
  }

  function buildEnemies() {
    enemySide.replaceChildren();
    for (const [id, v] of views) if (v.unit.side === 'enemy') views.delete(id);
    for (const e of battle.enemies) { const v = unitView(e); views.set(e.id, v); enemySide.append(v.root); }
    if (!battle.aliveEnemies().some((e) => e.id === target)) target = battle.bestTarget(battle.heroes[0])?.id;
    refreshTargets();
  }

  function refreshTargets() {
    for (const v of views.values()) v.root.classList.toggle('targeted', v.unit.id === target && v.unit.side === 'enemy');
    refreshTargetBar();
  }

  function refreshCards() {
    for (const u of battle.heroes) {
      const c = cards.get(u.id)!;
      c.root.classList.toggle('acted', u.acted || u.hp <= 0);
      c.root.classList.toggle('ko', u.hp <= 0);
      c.skill.disabled = busy || !battle.canUse(u, 'skill');
      c.skill.textContent = u.abilities.skill ? (u.cooldown > 0 ? `Skill (${u.cooldown})` : 'Skill') : '—';
      c.ult.disabled = busy || !battle.canUse(u, 'ultimate');
      c.ult.classList.toggle('ready', battle.canUse(u, 'ultimate'));
      c.gauge.parentElement!.hidden = !u.abilities.ultimate;
    }
    endBtn.disabled = busy || battle.phase !== 'player';
    waveLabel.textContent = `Wave ${battle.wave + 1}/${battle.totalWaves}`;
    turnLabel.textContent = `Turn ${battle.turn}`;
  }

  // ------------------------------------------------------------------ playback
  function floatText(v: UnitView, text: string, cls: string) {
    const n = h('span.float', { class: cls }, text);
    n.style.left = `${35 + Math.random() * 30}%`;
    v.fx.append(n);
    setTimeout(() => n.remove(), 1100 / speed());
  }

  function playVfx(vfxId: string | undefined, v: UnitView, element: string) {
    const flash = h('div.hit-flash');
    flash.style.setProperty('--el', ELEMENT_COLORS[element as keyof typeof ELEMENT_COLORS] ?? '#fff');
    v.fx.append(flash);
    setTimeout(() => flash.remove(), 400);
    const id = vfxId && assets.url(vfxId) ? vfxId : assets.url(assetIds.hitVfx(element)) ? assetIds.hitVfx(element) : null;
    if (id) {
      const s = spriteEl(id, { kind: 'icon', label: '', color: '#fff' }, { height: 110, className: 'vfx' });
      v.fx.append(s);
      setTimeout(() => s.remove(), 900);
    }
  }

  async function play(events: BattleEvent[]) {
    for (const e of events) {
      if (disposed) return;
      switch (e.type) {
        case 'wave_start':
          if (e.wave > 1) { callout.textContent = `Wave ${e.wave}/${e.totalWaves}`; callout.className = 'callout show'; await wait(700); callout.className = 'callout'; }
          buildEnemies();
          if (battle.enemies.some((x) => x.boss)) { callout.textContent = 'BOSS'; callout.className = 'callout show boss'; await wait(900); callout.className = 'callout'; }
          break;
        case 'turn_start':
          break;
        case 'action': {
          const v = views.get(e.actor);
          if (!v) break;
          v.root.classList.add('acting');
          if (e.kind === 'skill' || e.kind === 'ultimate' || (e.kind === 'enemy' && v.unit.boss)) {
            callout.textContent = e.name;
            callout.className = `callout show ${e.kind}`;
            if (e.kind === 'ultimate') document.querySelector('.battlefield')?.classList.add('ult-flash');
            await wait(e.kind === 'ultimate' ? 800 : 500);
            callout.className = 'callout';
            document.querySelector('.battlefield')?.classList.remove('ult-flash');
          } else await wait(180);
          for (const t of e.targets) { const tv = views.get(t); if (tv && tv.unit.side !== v.unit.side) playVfx(e.vfx, tv, v.unit.element); }
          setTimeout(() => v.root.classList.remove('acting'), 350 / speed());
          break;
        }
        case 'hit': {
          const v = views.get(e.target);
          if (!v) break;
          setHp(v, e.hp, v.unit.maxHp);
          const card = cards.get(e.target);
          if (card) setHp(card, e.hp, v.unit.maxHp);
          floatText(v, `${fmt(e.damage)}${e.crit ? '!' : ''}`, `dmg ${e.matchup} ${e.crit ? 'crit' : ''}`);
          v.root.classList.remove('hurt'); void v.root.offsetWidth; v.root.classList.add('hurt');
          await wait(70);
          break;
        }
        case 'heal': {
          const v = views.get(e.target);
          if (!v) break;
          setHp(v, e.hp, v.unit.maxHp);
          const card = cards.get(e.target);
          if (card) setHp(card, e.hp, v.unit.maxHp);
          floatText(v, `+${fmt(e.amount)}`, 'heal');
          await wait(60);
          break;
        }
        case 'buff': {
          const v = views.get(e.target);
          if (v) floatText(v, `${e.stat.toUpperCase()} ${e.amount > 0 ? '▲' : '▼'}`, e.amount > 0 ? 'buff' : 'debuff');
          break;
        }
        case 'gauge': {
          const c = cards.get(e.target);
          if (c) { c.gauge.style.width = `${(e.gauge / GAUGE_MAX) * 100}%`; c.gauge.classList.toggle('full', e.gauge >= GAUGE_MAX); }
          break;
        }
        case 'ko': {
          const v = views.get(e.target);
          v?.root.classList.add('ko');
          await wait(250);
          break;
        }
        case 'victory':
          await wait(500);
          showVictory();
          return;
        case 'defeat':
          await wait(500);
          showDefeat();
          return;
      }
    }
  }

  // ------------------------------------------------------------------ flow
  async function run(events: BattleEvent[]) {
    busy = true;
    refreshCards();
    await play(events);
    busy = false;
    if (disposed) return;
    refreshCards();
    if (battle.phase === 'player' && !battle.aliveHeroes().some((u) => !u.acted)) await endTurn();
    else if (auto && battle.phase === 'player') await autoStep();
  }

  async function heroAct(id: string, kind: ActionKind) {
    if (busy || battle.phase !== 'player') return;
    const u = battle.heroes.find((x) => x.id === id)!;
    if (!battle.canUse(u, kind)) return;
    if (!battle.aliveEnemies().some((e) => e.id === target)) target = battle.bestTarget(u)?.id;
    await run(battle.act(id, kind, target));
  }

  async function endTurn() {
    if (busy || battle.phase !== 'player') return;
    await run(battle.endTurn());
  }

  async function autoStep() {
    const next = battle.aliveHeroes().find((u) => !u.acted);
    if (!next) return endTurn();
    const action = battle.autoAction(next);
    if (!action) return endTurn();
    await wait(150);
    if (!auto || disposed) return;
    await run(battle.act(next.id, action.kind, action.targetId));
  }

  function toggleAuto() {
    auto = !auto;
    game.update((p) => { p.settings.autoBattle = auto; });
    autoBtn.textContent = `Auto: ${auto ? 'on' : 'off'}`;
    autoBtn.setAttribute('aria-pressed', String(auto));
    if (auto && !busy && battle.phase === 'player') void autoStep();
  }

  function showVictory() {
    const rewards = game.update((p) => grantStageRewards(game.db, p, stage!, teamUids, game.rng));
    const summonerXp = stage!.energyCost * XP_PER_ENERGY;
    const summonerUp = game.update((p) => addSummonerXp(p, summonerXp));
    if (summonerUp) game.toast(`Summoner level ${game.player.progress.summonerLevel}! Energy refilled`, 'good');
    const more = runsLeft - 1;
    const canRepeat = repeating && more > 0 && currentEnergy(game.player) >= stage!.energyCost;
    const repeatNote = h('p.repeat-note');
    let timer = 0;
    if (repeating) {
      if (canRepeat) {
        let n = 3;
        const tick = () => {
          if (disposed) { clearInterval(timer); return; }
          repeatNote.textContent = `Next run in ${n}… ${more === Infinity ? '' : `(${more} left)`}`;
          if (n-- <= 0) { clearInterval(timer); m.close(); navigate(`battle/${stage!.id}/${more === Infinity ? 'inf' : more}`); }
        };
        timer = window.setInterval(tick, 1000);
        tick();
      } else {
        repeatNote.textContent = more > 0 ? 'Auto-repeat stopped: out of energy.' : 'Auto-repeat finished.';
      }
    }
    const stopBtn = canRepeat ? h('button.btn.danger', { onclick: () => { clearInterval(timer); repeatNote.textContent = 'Auto-repeat stopped.'; stopBtn!.remove(); } }, 'Stop repeat') : null;
    const lvl = rewards.levelUps.filter((l) => l.levelsGained > 0);
    const next = [...game.db.stages.values()].find((s) => s.requires === stage!.id);
    const m = modal(h('div.result.victory', null,
      h('h2', null, 'Victory!'),
      rewards.firstClear ? h('p.good', null, 'First clear bonus!') : null,
      h('div.row.center', null,
        h('span.reward', null, currencyIcon('gold', 18), ` +${fmt(rewards.gold)}`),
        rewards.gems ? h('span.reward', null, currencyIcon('gems', 18), ` +${rewards.gems}`) : null,
        h('span.reward', null, `+${rewards.heroXp} XP each`),
        h('span.reward', null, `+${summonerXp} Summoner XP`)),
      h('div.row.center', null, ...rewards.items.map((i) => itemStack(i))),
      lvl.length ? h('p.small', null, lvl.map((l) => { const o = game.hero(l.uid)!; return `${game.db.hero(o.heroId).name} reached Lv ${o.level}`; }).join(' · ')) : null,
      repeatNote,
      h('div.row.center', null,
        stopBtn,
        h('button.btn', { onclick: () => { clearInterval(timer); m.close(); navigate(`battle/${stage!.id}`); } }, 'Fight again'),
        next ? h('button.btn', { onclick: () => { clearInterval(timer); m.close(); navigate(`campaign/${next.id}`); } }, 'Next stage') : null,
        h('button.btn.primary', { onclick: () => { clearInterval(timer); m.close(); navigate('campaign'); } }, 'Continue'))), { dismissable: false });
  }

  function showDefeat() {
    const weak = battle.enemies.map((e) => e.element);
    const m = modal(h('div.result.defeat', null,
      h('h2', null, 'Defeat'),
      h('p', null, 'Your team has fallen. Level up with tomes, evolve heroes, or bring heroes with an elemental advantage.'),
      h('p.small', null, `Enemies here: ${[...new Set(weak)].join(', ')}.`),
      h('div.row.center', null,
        h('button.btn', { onclick: () => { m.close(); navigate(`team/prep/${stage!.id}`); } }, 'Edit team'),
        h('button.btn', { onclick: () => { m.close(); navigate(`battle/${stage!.id}`); } }, 'Retry'),
        h('button.btn.primary', { onclick: () => { m.close(); navigate('campaign'); } }, 'Leave'))), { dismissable: false });
  }

  // ------------------------------------------------------------------ mount
  for (const u of battle.heroes) {
    const v = unitView(u);
    views.set(u.id, v);
    heroSide.append(v.root);
    const c = cardView(u);
    cards.set(u.id, c);
    commandBar.append(c.root);
  }

  const el = h('main.screen.battle-screen', null,
    h('header.battle-hud', null,
      h('button.btn.btn-small', { onclick: () => confirmDialog('Retreat? You will lose this battle\'s progress.', 'Retreat', () => navigate('campaign')) }, 'Retreat'),
      h('div.hud-mid', null, h('b', null, stage.name), waveLabel, turnLabel, repeating ? h('span.repeat-tag', null, runsLeft === Infinity ? 'Auto-repeat ∞' : `Auto-repeat · ${runsLeft} left`) : null),
      h('div.hud-right', null, speedBtn, autoBtn)),
    h('div.battlefield', null, backgroundEl(stage.background), heroSide, enemySide, callout),
    targetBar,
    commandBar,
    h('div.battle-foot', null, h('p.small', null, 'Tap a unit to attack · swipe up for Saga Burst · tap an enemy to target')));
  // End turn sits in the card grid's free cell, so the cards keep their full size.
  commandBar.append(h('div.end-cell', null, endBtn));

  const opening = battle.start();
  requestAnimationFrame(() => void run(opening));
  return { el, dispose: () => { disposed = true; } };
};
