import { game } from '../../core/game';
import { assets, assetIds, bestTierAsset } from '../../assets/registry';
import { spriteEl } from '../../assets/sprite';
import { ELEMENT_COLORS } from '../../assets/placeholder';
import { Battle, type ActionKind, type BattleEvent, type Unit } from '../../combat/battle';
import { grantStageRewards, isStageUnlocked } from '../../systems/rewards';
import { currentEnergy, spendEnergy } from '../../systems/energy';
import { XP_PER_ENERGY, addSummonerXp } from '../../systems/account';
import { confirmDialog, currencyIcon, itemIcon, itemStack, modal, sigilEl } from '../components/common';
import { ITEM_CARRY_MAX } from '../../systems/rewards';
import { UnitAnimator, dashOffset, preloadArt } from '../unit-anim';
import { battleMotion, koLook } from '../../systems/animation';
import { formation, type Spot } from '../../systems/formation';
import { Narrator } from '../../systems/narration';
import { Backdrop } from '../battle/backdrop';
import { buildCutIn, pixelAttack, playCutIn, releaseSplashes } from '../battle/burst';
import { enemyPanel, teamPanel, type PanelView, type TeamPanel } from '../battle/panels';
import { countUp, motionOff, shake, staggerIn } from '../motion';
import { stageEl } from '../stage';
import { soulConfig } from '../../data/content';
import type { ItemDef } from '../../data/types';
import { readBoosters } from './campaign';
import { fmt, h, sleep } from '../dom';
import type { Screen } from '../router';

/** Whether an action's own events, up to the next action or turn, include a hit. */
function dealsDamage(events: BattleEvent[], action: BattleEvent): boolean {
  const next = events.slice(events.indexOf(action) + 1).find((x) => x.type === 'hit' || x.type === 'action' || x.type === 'turn_start');
  return next?.type === 'hit';
}

interface UnitView { root: HTMLElement; fx: HTMLElement; body: HTMLElement; unit: Unit; anim: UnitAnimator; panel: PanelView; /** Numbers shown so far, to spread them out. */ floats: number }

/** Screen shares, in stage units: the text bar, then the panels, then the battlefield gets the rest. */
const TEXT_H = 58;
const PANELS_SHARE = 0.45;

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
  // Boosters chosen on the prep screen are used up as the run starts.
  const boosters = readBoosters().filter((id) => (game.player.inventory[id] ?? 0) > 0 && game.db.items.get(id)?.booster);
  const boost: Partial<Record<'gold' | 'xp' | 'atk' | 'def', number>> = {};
  if (boosters.length) game.update((p) => { for (const id of boosters) { p.inventory[id]--; const b = game.db.item(id).booster!; boost[b.stat] = (boost[b.stat] ?? 0) + b.amount; } });
  const battle = new Battle(game.db, team, stage, game.rng, { atk: boost.atk, def: boost.def, smithLevel: game.player.progress.smithing?.level ?? 1 });
  // Battle items carried into this mission: up to ITEM_CARRY_MAX of each, taken from the bag as they are used.
  const battleItems = [...game.db.items.values()].filter((it) => it.kind === 'battle');
  const carry = new Map(battleItems.map((it) => [it.id, Math.min(ITEM_CARRY_MAX, game.player.inventory[it.id] ?? 0)]));
  let pendingItem: ItemDef | null = null;
  let disposed = false;
  let busy = true; // until the opening has played
  let target: string | undefined;
  let auto = repeating || game.player.settings.autoBattle;
  const speed = () => game.player.settings.battleSpeed;
  const wait = (ms: number) => sleep(ms / speed());

  const views = new Map<string, UnitView>();
  const cards = new Map<string, TeamPanel>();
  const stageH = stageEl().offsetHeight || 760;
  const lowerH = Math.round(stageH * PANELS_SHARE);
  const fieldH = stageH - TEXT_H - lowerH;
  const backdrop = new Backdrop(stage.background, fieldH + lowerH * 0.62, fieldH / (fieldH + lowerH * 0.62) - 0.06);

  const units = h('div.bt-units');
  const field = h('div.battlefield', { style: { height: `${fieldH}px`, '--burst-drop': `${lowerH / 2}px` } as unknown as CSSStyleDeclaration }, units);
  const enemyList = h('div.bt-list.enemies');
  const teamList = h('div.bt-list.team');
  const waveLabel = h('span.bt-wave');
  const turnNum = h('b');
  const endBtn = h('button.btn.primary.end-turn', { onclick: () => void endTurn() }, 'End turn') as HTMLButtonElement;
  const autoBtn = h('button.btn.btn-small', { onclick: toggleAuto, 'aria-pressed': String(auto) }, `Auto: ${auto ? 'on' : 'off'}`) as HTMLButtonElement;
  const speedBtn = h('button.btn.btn-small', { 'aria-label': 'Battle speed', onclick: () => { game.update((p) => { p.settings.battleSpeed = p.settings.battleSpeed === 1 ? 2 : 1; }); speedBtn.textContent = `${speed()}x`; } }, `${speed()}x`) as HTMLButtonElement;
  const itemBar = h('div.item-bar');
  const overlay = h('div.battle-overlay');

  // The text bar: the move on the first line, its growing result on the second.
  const logMain = h('b'), logDetail = h('span');
  const logBar = h('div.bt-text', { style: { height: `${TEXT_H}px` }, 'aria-live': 'polite' }, logMain, logDetail);
  const log = (main: string, detail = '') => {
    if (logMain.textContent !== main) logMain.textContent = main;
    if (logDetail.textContent !== detail) logDetail.textContent = detail;
  };
  const narrator = new Narrator((id) => battle.unit(id) ?? views.get(id)?.unit);

  // ------------------------------------------------------------------ views
  function unitView(u: Unit, spot: Spot, panel: PanelView): UnitView {
    const isHero = u.side === 'hero';
    // Taller phones have a taller field, so units grow with it.
    const size = Math.round(spot.size * Math.min(1.16, Math.max(0.9, fieldH / 360)));
    const idleId = isHero ? bestTierAsset(assetIds.heroIdle, u.defId, u.tier!) : assetIds.enemyIdle(u.defId);
    const sprite = isHero
      ? spriteEl(idleId, { kind: 'hero', heroId: u.defId, tier: u.tier! }, { height: size, className: 'unit-sprite' })
      : spriteEl(idleId, { kind: 'enemy', enemyId: u.defId }, { height: size, className: 'unit-sprite' });
    const companions = isHero ? game.db.heroTier(u.defId, u.tier!).companions.map((c) =>
      spriteEl(assetIds.companion(u.defId, c), { kind: 'companion', heroId: u.defId, companionId: c }, { height: (c === 'bramblehorn' ? 72 : 52) * (size / 96), className: `companion c-${c}` })) : [];
    const fx = h('div.fx');
    const anim = new UnitAnimator(sprite, idleId, isHero ? 'hero' : u.boss ? 'boss' : 'enemy', size, speed);
    anim.preload();
    // Start each idle at a different point, so the party doesn't bob in step.
    if (anim.has('idle')) sprite.style.animationDelay = `${-Math.random() * 1.5}s`;
    const body = h('div.unit-body', null, ...companions, sprite);
    const root = h('div.unit', {
      class: `${u.side}${u.boss ? ' boss' : ''}`, dataset: { id: u.id },
      style: { left: `${spot.x}%`, top: `${spot.y}%`, zIndex: String(Math.round(spot.y)), '--el': ELEMENT_COLORS[u.element] } as unknown as CSSStyleDeclaration,
    }, h('div.unit-shadow'), h('div.reticle'), body, fx);
    if (!isHero) root.addEventListener('click', () => pickTarget(u.id));
    return { root, fx, body, unit: u, anim, panel, floats: 0 };
  }

  function pickTarget(id: string) {
    if (!battle.aliveEnemies().some((e) => e.id === id)) return;
    target = id;
    refreshTargets();
  }

  function buildEnemies() {
    for (const [id, v] of views) if (v.unit.side === 'enemy') { v.root.remove(); views.delete(id); }
    const spots = formation('enemy', battle.enemies.map((e) => e.boss));
    enemyList.replaceChildren();
    battle.enemies.forEach((e, i) => {
      const panel = enemyPanel(e, () => pickTarget(e.id));
      const v = unitView(e, spots[i], panel);
      v.root.classList.add('entering');
      views.set(e.id, v);
      units.append(v.root);
      enemyList.append(panel.root);
    });
    if (!battle.aliveEnemies().some((e) => e.id === target)) target = battle.bestTarget(battle.heroes[0])?.id;
    refreshTargets();
  }

  function refreshTargets() {
    for (const v of views.values()) {
      const on = v.unit.id === target && v.unit.side === 'enemy';
      v.root.classList.toggle('targeted', on);
      v.panel.root.classList.toggle('targeted', on);
    }
  }

  function refreshCards() {
    for (const u of battle.heroes) {
      const c = cards.get(u.id)!;
      const burstReady = battle.canUse(u, 'ultimate');
      // The engine is already ahead while events play back, so falls and arrows wait for their own moment.
      if (!busy) { c.root.classList.toggle('acted', u.acted && u.hp > 0); c.root.classList.toggle('ko', u.hp <= 0); }
      c.root.classList.toggle('ready', burstReady);
      c.root.classList.toggle('item-target', !!pendingItem && battle.canUseItem(pendingItem, u.id));
      c.skill.disabled = busy || !battle.canUse(u, 'skill');
      c.skill.textContent = u.abilities.skill ? (u.cooldown > 0 ? `Skill ${u.cooldown}` : 'Skill') : '—';
      c.ult.disabled = busy || !burstReady;
    }
    if (!busy) {
      for (const v of views.values()) v.panel.refreshStatus();
      showWave(battle.wave + 1);
      turnNum.textContent = String(battle.turn);
    }
    endBtn.disabled = busy || battle.phase !== 'player';
    renderItems();
  }

  function showWave(n: number) { waveLabel.textContent = `Wave ${n}/${battle.totalWaves}`; }

  // ------------------------------------------------------------------ playback
  function floatText(v: UnitView, text: string, cls: string) {
    const n = h('span.float', { class: cls }, text);
    // Fan multi-hits out so the numbers stay readable.
    const k = v.floats++;
    n.style.left = `${[30, 62, 12, 48, 78][k % 5]}%`;
    n.style.top = `${[8, 24, 34, -6, 14][k % 5]}%`;
    v.fx.append(n);
    setTimeout(() => n.remove(), 1000 / speed());
  }

  function playVfx(vfxId: string | undefined, v: UnitView, element: string) {
    const flash = h('div.hit-flash');
    flash.style.setProperty('--el', ELEMENT_COLORS[element as keyof typeof ELEMENT_COLORS] ?? '#fff');
    v.fx.append(flash);
    setTimeout(() => flash.remove(), 400);
    const own = [vfxId, assetIds.slashVfx(element), assetIds.hitVfx(element)].find((id): id is string => !!id && !!assets.url(id));
    if (own) spawnVfx(own, v.fx, v.unit.boss ? 170 : 110, v.unit.side === 'hero' ? 'vfx mirrored' : 'vfx');
  }

  /** Play a one-shot effect strip at the battle speed and remove it when it ends. */
  function spawnVfx(id: string, host: HTMLElement, height: number, className: string) {
    const a = assets.get(id)?.animation;
    if (!a || !assets.url(id)) return;
    const s = spriteEl(id, { kind: 'icon', label: '', color: '#fff' }, { height, className });
    const ms = (a.frames / a.fps) * 1000 / speed();
    s.style.animationDuration = `${ms}ms`;
    host.append(s);
    setTimeout(() => s.remove(), ms);
  }

  /** Heal, revive, buff and debuff effects stand on the unit's feet (debuff falls from the head). One of each at a time. */
  function statusVfx(kind: 'heal' | 'revive' | 'buff' | 'debuff', v: UnitView) {
    if (!game.player.settings.effects || v.body.querySelector(`.vfx-${kind}`)) return;
    const height = { heal: 104, revive: 156, buff: 78, debuff: 78 }[kind];
    spawnVfx(`vfx.${kind}`, v.body, v.unit.boss ? height * 1.5 : height, `vfx vfx-status vfx-${kind}`);
  }

  /** The move's name on a small plate over the unit on the field. */
  function moveTag(v: UnitView, name: string) {
    const tag = h('span.move-tag', null, name);
    v.root.append(tag);
    setTimeout(() => tag.remove(), 1100 / speed());
  }

  async function banner(text: string, cls = '', ms = 800) {
    const el = h('div.bt-banner', { class: cls }, h('b', null, text));
    overlay.append(el);
    await wait(ms);
    el.classList.add('out');
    setTimeout(() => el.remove(), 220);
  }

  // ---- unit motion
  /** Acting units finish their swing and walk home in the background; the next action waits for this. */
  let settling: Promise<unknown> = Promise.resolve();

  async function moveBody(v: UnitView, to: { x: number; y: number } | null) {
    const { dash } = battleMotion;
    const ms = (to ? dash.toTargetMs : dash.returnMs) / speed();
    v.body.style.transition = `transform ${ms}ms ${to ? dash.easingOut : dash.easingBack}`;
    v.body.style.transform = to ? `translate(${to.x}px, ${to.y}px)` : '';
    await sleep(ms);
    if (!to) { v.root.classList.remove('dashing'); v.body.style.transition = ''; }
  }

  /**
   * Run up, swing, and resolve at the contact frame. Units without action strips still leap to their
   * target and back, so both sides visibly fight across the field.
   */
  async function swing(v: UnitView, kind: ActionKind | 'enemy', targets: UnitView[]): Promise<void> {
    const state = kind === 'ultimate' ? 'burst' : kind === 'skill' ? 'skill' : 'attack';
    const clip = v.anim.clip(state);
    // Plain attacks are the most common action, so they play brisker than skills.
    const rate = kind === 'attack' ? 1.35 : 1;
    const foes = targets.filter((t) => t.unit.side !== v.unit.side);
    const { hitStopMs } = battleMotion;
    const to = foes.length && (!clip || v.anim.has('move')) ? dashOffset(v.body, foes[Math.floor((foes.length - 1) / 2)].body) : null;
    if (to) {
      const run = v.anim.play('move', { rate, hold: true });
      if (v.anim.has('move')) await sleep(v.anim.timing('move', rate).totalMs / 3); // crouch first, then leap
      v.root.classList.add('dashing');
      await Promise.all([run, moveBody(v, to)]);
    } else if (!clip) {
      v.root.classList.add('casting');
      await wait(260);
    }
    let done: Promise<unknown> = wait(130);
    if (clip) {
      const { hitMs } = v.anim.timing(clip, rate);
      done = v.anim.play(clip, { rate, hold: true });
      await sleep(hitMs);
      done = Promise.all([done, v.anim.hitStop(hitStopMs[state])]);
    }
    settling = done.then(async () => {
      v.anim.idle();
      v.root.classList.remove('casting');
      if (to) await moveBody(v, null);
    });
  }

  // ---- Saga Burst: the cut-in, then the whole screen becomes the battlefield
  const burstBg = h('div.bt-burst-bg');
  const burstCanvas = h('canvas.bt-burst-fx', { 'aria-hidden': 'true' });
  const cutIns = new Map<string, HTMLElement>();
  let burstRunning: Promise<unknown> | null = null;

  async function openBurst(v: UnitView, name: string) {
    let panel = cutIns.get(v.unit.id);
    if (!panel) { panel = buildCutIn(v.unit); cutIns.set(v.unit.id, panel); }
    const url = assets.url(assetIds.cutIn(v.unit.element));
    burstBg.style.backgroundImage = url ? `url(${url})` : '';
    burstBg.style.setProperty('--el', ELEMENT_COLORS[v.unit.element]);
    burstRunning = Promise.resolve();
    // The switch happens under the cut-in's white flash, so nothing big has to animate its size.
    await playCutIn(overlay, panel, name, () => { v.root.classList.add('star'); el.classList.add('bursting'); });
  }

  async function closeBurst() {
    if (!burstRunning) return;
    await burstRunning;
    burstRunning = null;
    await settling;
    el.classList.remove('bursting');
    for (const v of views.values()) v.root.classList.remove('star');
  }

  async function play(events: BattleEvent[]) {
    for (const e of events) {
      if (disposed) return;
      if (e.type === 'action' || e.type === 'wave_start' || e.type === 'turn_start' || e.type === 'victory' || e.type === 'defeat') await closeBurst();
      const line = narrator.tell(e);
      if (line && e.type !== 'wave_start') log(line.main, line.detail);
      switch (e.type) {
        case 'wave_start':
          if (e.wave > 1) {
            await settling;
            await Promise.all([banner(`Wave ${e.wave}/${e.totalWaves}`), backdrop.advance(speed())]);
          }
          if (disposed) return;
          showWave(e.wave);
          buildEnemies();
          if (line) log(line.main, line.detail);
          if (e.enemies.some((x) => x.boss)) await banner('BOSS', 'boss', 950);
          else await wait(350);
          break;
        case 'turn_start':
          el.classList.toggle('enemy-turn', e.side === 'enemy');
          break;
        case 'action': {
          const v = views.get(e.actor);
          if (!v) break;
          await settling;
          const isBurst = e.kind === 'ultimate' && v.unit.side === 'hero';
          const named = e.kind === 'skill' || e.kind === 'ultimate' || (e.kind === 'enemy' && e.abilityId !== v.unit.abilities.attack);
          if (named) v.panel.flash(e.name, v.unit.side === 'enemy' ? 'foe' : isBurst ? 'burst' : 'skill', (isBurst ? 900 : 1150) / speed());
          v.panel.root.classList.add('acting');
          setTimeout(() => v.panel.root.classList.remove('acting'), 700 / speed());
          const full = isBurst && !motionOff();
          if (full) { await wait(260); await openBurst(v, e.name); }
          else if (named) { moveTag(v, e.name); await wait(280); }
          if (disposed) return;
          const targets = e.targets.map((t) => views.get(t)).filter((t): t is UnitView => !!t);
          await swing(v, e.kind, targets);
          if (full) {
            burstRunning = pixelAttack(burstCanvas, v.unit.element, speed());
            shake(field, 7, 420);
            await wait(430); // damage lands while the attack fills the screen
          }
          for (const tv of targets) if (tv.unit.side !== v.unit.side) playVfx(e.vfx, tv, v.unit.element);
          // Moves that only heal or buff get a beat of their own, so the next action doesn't talk over them.
          if (named && !full && !dealsDamage(events, e)) await wait(450);
          break;
        }
        case 'hit': {
          const v = views.get(e.target);
          if (!v) break;
          v.panel.setHp(e.hp);
          floatText(v, `${fmt(e.damage)}${e.crit ? '!' : ''}`, `dmg ${e.matchup} ${e.crit ? 'crit' : ''}`);
          v.root.classList.remove('hurt'); v.panel.root.classList.remove('hit');
          void v.root.offsetWidth;
          v.root.classList.add('hurt'); v.panel.root.classList.add('hit');
          if (!v.root.classList.contains('ko')) void v.anim.play('hurt');
          if (e.crit || e.damage >= v.unit.maxHp * 0.3) shake(units, e.crit ? 7 : 5, 260);
          await wait(e.crit ? 110 : 70);
          break;
        }
        case 'heal': {
          const v = views.get(e.target);
          if (!v) break;
          v.panel.setHp(e.hp);
          if (e.amount > 0) floatText(v, `+${fmt(e.amount)}`, 'heal');
          statusVfx('heal', v);
          await wait(60);
          break;
        }
        case 'buff': {
          const v = views.get(e.target);
          if (v) {
            floatText(v, `${e.stat.toUpperCase()} ${e.amount > 0 ? '▲' : '▼'}`, e.amount > 0 ? 'buff' : 'debuff');
            statusVfx(e.amount > 0 ? 'buff' : 'debuff', v);
          }
          break;
        }
        case 'gauge':
          views.get(e.target)?.panel.setGauge(e.gauge);
          break;
        case 'revive': {
          const v = views.get(e.target);
          if (!v) break;
          v.root.classList.remove('ko', 'ko-strip', 'ko-done');
          v.panel.setHp(e.hp);
          floatText(v, 'REVIVED', 'heal');
          statusVfx('revive', v);
          if (v.anim.has('revive')) await v.anim.play('revive'); else await wait(assets.url('vfx.revive') ? 700 : 300);
          break;
        }
        case 'ko': {
          const v = views.get(e.target);
          if (!v) break;
          v.root.classList.add('ko');
          v.panel.root.classList.add('ko');
          // With a KO strip the unit falls and stays down, faded, instead of vanishing.
          if (v.unit.side === 'hero' && v.anim.has('ko')) {
            v.root.classList.add('ko-strip');
            void v.anim.play('ko', { hold: true }).then(() => v.root.classList.toggle('ko-done', v.root.classList.contains('ko')));
          }
          // A defeated monster drops a glint of soul in its element colour (the real drop is rolled on victory).
          if (v.unit.side === 'enemy' && game.player.settings.effects) {
            const gem = h('span.soul-drop', { style: { '--soul': soulConfig.elements[v.unit.element].color } as unknown as CSSStyleDeclaration });
            v.root.append(gem);
            setTimeout(() => gem.remove(), 1400);
          }
          await wait(250);
          break;
        }
        case 'victory':
          await settling;
          for (const u of battle.aliveHeroes()) void views.get(u.id)?.anim.victory();
          await wait(battle.aliveHeroes().some((u) => views.get(u.id)?.anim.has('victory')) ? 1300 : 700);
          if (disposed) return;
          showVictory();
          return;
        case 'defeat':
          await wait(700);
          if (disposed) return;
          showDefeat();
          return;
      }
    }
    await closeBurst();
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
    const rewards = game.update((p) => grantStageRewards(game.db, p, stage!, teamUids, game.rng, { gold: boost.gold, xp: boost.xp }));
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
    const goldNum = h('span.num', null, '0');
    const m = modal(h('div.result.victory', null,
      h('h2', null, 'Victory!'),
      rewards.firstClear ? h('p.good', null, 'First clear bonus!') : null,
      h('div.row.center', null,
        h('span.reward', null, currencyIcon('gold', 18), ' +', goldNum),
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
    countUp(goldNum, 0, rewards.gold, 800);
    staggerIn([...document.querySelectorAll<HTMLElement>('.result.victory .reward, .result.victory .item-stack')], 80);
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

  // ------------------------------------------------------------------ items
  function renderItems() {
    itemBar.replaceChildren(...battleItems.map((it) => {
      const n = carry.get(it.id) ?? 0;
      return h('button.item-slot', {
        class: [pendingItem?.id === it.id ? 'on' : '', n ? '' : 'empty'].join(' '),
        disabled: !n || busy || battle.phase !== 'player',
        title: it.description, 'aria-label': `${it.name}, ${n} left`,
        onclick: () => selectItem(it),
      }, itemIcon(it.id, 34), h('b.item-count', null, `×${n}`), h('span.item-name', null, it.name.split(' ').pop()!));
    }));
  }

  function selectItem(it: ItemDef) {
    if (pendingItem?.id === it.id) { pendingItem = null; log('Item cancelled'); refreshCards(); return; }
    if (it.battle!.target === 'all') { void applyItem(it); return; }
    const any = battle.heroes.some((u) => battle.canUseItem(it, u.id));
    if (!any) { log(it.battle!.effect === 'revive' ? 'Nobody to revive (each unit can be revived once per mission)' : `No one needs ${it.name} right now`); return; }
    pendingItem = it;
    log(it.battle!.effect === 'revive' ? `Tap a fallen unit to use ${it.name}` : `Tap a unit to use ${it.name}`);
    refreshCards();
  }

  async function applyItem(it: ItemDef, targetId?: string) {
    if (busy) return;
    if (!battle.canUseItem(it, targetId)) {
      log(it.battle!.effect === 'revive' && targetId && battle.revived.has(targetId) ? 'That unit was already revived this mission' : `${it.name} can't be used on that unit`);
      return;
    }
    pendingItem = null;
    const events = battle.useItem(it, targetId);
    carry.set(it.id, (carry.get(it.id) ?? 1) - 1);
    game.update((p) => { p.inventory[it.id] = Math.max(0, (p.inventory[it.id] ?? 1) - 1); });
    busy = true; refreshCards();
    await play(events);
    busy = false; refreshCards();
  }

  // ------------------------------------------------------------------ presentation
  function downStamp(): HTMLElement {
    const id = 'ui.battle.down_stamp';
    return assets.url(id)
      ? h('span.ko-stamp.art', { 'aria-hidden': 'true' }, spriteEl(id, { kind: 'icon', label: 'DOWN', color: '#ff5a4a' }, { height: 58 }))
      : h('span.ko-stamp', { 'aria-hidden': 'true' }, 'DOWN');
  }

  async function battleStart() {
    const id = 'ui.battle.start_banner';
    const banner = assets.url(id)
      ? h('div.battle-start.art', null, spriteEl(id, { kind: 'icon', label: 'BATTLE START', color: '#f3d98a' }, { height: 154, alt: 'Battle start' }))
      : h('div.battle-start', null, sigilEl('battle-start-sigil'), h('b', null, 'BATTLE START'));
    overlay.append(banner);
    log('I sense the presence of enemies…');
    await wait(1100);
    banner.classList.add('out');
    await wait(250);
    banner.remove();
  }

  // ------------------------------------------------------------------ mount
  const teamSpots = formation('hero', battle.heroes.map(() => false));
  battle.heroes.forEach((u, i) => {
    const info = (id: string | null) => (id ? game.db.ability(id).description : '');
    const panel = teamPanel(u, downStamp(), {
      attack: () => { if (pendingItem) void applyItem(pendingItem, u.id); else void heroAct(u.id, 'attack'); },
      skill: () => void heroAct(u.id, 'skill'),
      burst: () => void heroAct(u.id, 'ultimate'),
      notReady: () => game.toast('Saga Burst gauge not full yet'),
      skillInfo: info(u.abilities.skill), burstInfo: info(u.abilities.ultimate),
    });
    const v = unitView(u, teamSpots[i], panel);
    views.set(u.id, v);
    cards.set(u.id, panel);
    units.append(v.root);
    teamList.append(panel.root);
  });

  const groundSigil = () => {
    const url = assets.url('ui.battle.sigil_field');
    return url ? h('div.bt-sigil-art', { style: { backgroundImage: `url(${url})` } }) : sigilEl('bt-sigil');
  };
  const chapter = game.db.chapters.get(stage.chapter);
  const el: HTMLElement = h('main.screen.battle-screen', null,
    h('div.bt-ground', { 'aria-hidden': 'true' }, groundSigil(), h('div.bt-vs', null, h('b', null, 'VS'))),
    backdrop.el,
    h('div.bt-lower', { style: { height: `${lowerH}px`, bottom: `${TEXT_H}px` } },
      teamList,
      h('div.bt-right', null, enemyList, h('div.bt-command', null, itemBar, endBtn))),
    burstBg, field, burstCanvas,
    h('header.bt-hud', null,
      h('button.btn.btn-small.danger', { onclick: () => confirmDialog('Retreat? You will lose this battle\'s progress.', 'Retreat', () => navigate('campaign')) }, 'Retreat'),
      h('div.bt-title', null,
        h('small', null, chapter?.name ?? ''),
        h('b', null, stage.name),
        repeating ? h('span.repeat-tag', null, runsLeft === Infinity ? 'Auto-repeat ∞' : `Auto-repeat · ${runsLeft} left`) : null),
      h('div.bt-toggles', null, speedBtn, autoBtn),
      h('div.bt-turn', null, h('div', null, turnNum, h('small', null, 'Turn'))),
      waveLabel),
    logBar,
    overlay);

  // Painted panel frames sit over the drawn ones once they are delivered.
  for (const side of ['team', 'enemy']) {
    const url = assets.url(`ui.battle.panel_${side}`);
    if (url) { el.classList.add(`art-${side}`); el.style.setProperty(`--panel-${side}`, `url(${url})`); }
  }

  // Fetch this battle's effects now, so nothing blinks in on first use.
  const foes = stage.waves.flatMap((w) => w.enemies.map((x) => game.db.enemy(x.enemyId)));
  preloadArt([
    ...['heal', 'revive', 'buff', 'debuff'].map((k) => `vfx.${k}`),
    ...[...new Set([...battle.heroes, ...foes].map((u) => u.element))].map(assetIds.slashVfx),
    ...(motionOff() ? [] : [...new Set(battle.heroes.filter((u) => u.abilities.ultimate).map((u) => u.element))].map(assetIds.cutIn)),
  ]);
  if (!motionOff()) for (const u of battle.heroes) if (u.abilities.ultimate) cutIns.set(u.id, buildCutIn(u));
  document.documentElement.style.setProperty('--ko-opacity', String(koLook.opacity));
  if (boosters.length) game.toast(`Boosters active: ${boosters.map((id) => game.db.item(id).name).join(', ')}`, 'good');
  refreshCards();
  showWave(1);
  turnNum.textContent = '1';
  requestAnimationFrame(() => {
    if (disposed) return;
    backdrop.open();
    void battleStart().then(() => (disposed ? undefined : run(battle.start())))
      .then(() => { if (!disposed && battle.turn === 1 && !auto && battle.phase === 'player') log('Your turn!', 'Tap a unit to attack, swipe up for its Saga Burst'); });
  });
  return { el, dispose: () => { disposed = true; backdrop.dispose(); releaseSplashes(); } };
};
