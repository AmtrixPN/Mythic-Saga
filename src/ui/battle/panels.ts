import { assets, assetIds } from '../../assets/registry';
import { spriteEl } from '../../assets/sprite';
import { ELEMENT_COLORS } from '../../assets/placeholder';
import { GAUGE_MAX, type Unit } from '../../combat/battle';
import { elementIcon } from '../components/common';
import { fmt, h } from '../dom';
import { faceCrop } from './burst';

/**
 * Health panels under the battlefield: the team in teal on the left, enemies in crimson, mirrored, on the
 * right. Bars move with transforms only, so a hit never triggers layout.
 */
export interface PanelView {
  root: HTMLElement;
  setHp(hp: number): void;
  setGauge(gauge: number): void;
  /** Buff and debuff arrows from the unit's live state. */
  refreshStatus(): void;
  /** The whole panel lights up with the move's name. */
  flash(name: string, kind: 'skill' | 'burst' | 'foe', ms: number): void;
}

export interface TeamPanel extends PanelView { skill: HTMLButtonElement; ult: HTMLButtonElement }

export interface TeamPanelActions {
  attack(): void;
  skill(): void;
  burst(): void;
  /** Swiped up while the gauge is not full. */
  notReady(): void;
  skillInfo: string;
  burstInfo: string;
}

const shortName = (u: Unit) => u.name.split(',')[0];

function bar(cls: string) {
  const fill = h('i.bt-fill'), trail = h('i.bt-trail');
  const el = h('div.bt-bar', { class: cls }, trail, fill);
  const set = (share: number) => {
    const k = Math.max(0, Math.min(1, share));
    fill.style.transform = trail.style.transform = `scaleX(${k})`;
    el.classList.toggle('mid', k < 0.5 && k >= 0.25);
    el.classList.toggle('low', k < 0.25);
    el.classList.toggle('full', k >= 1);
  };
  return { el, set };
}

function shared(u: Unit, root: HTMLElement, face: () => HTMLElement, status: HTMLElement) {
  let timer = 0;
  const overlay = h('div.bt-flash', { 'aria-hidden': 'true' }, h('b'));
  let faceReady = false;
  root.append(overlay);
  return {
    refreshStatus() {
      const text = u.hp > 0 ? u.buffs.map((b) => `${b.stat.toUpperCase()}${b.amount > 0 ? '▲' : '▼'}`) : [];
      if (status.dataset.now === text.join()) return;
      status.dataset.now = text.join();
      status.replaceChildren(...text.map((s) => h('span', { class: s.endsWith('▲') ? 'up' : 'down' }, s)));
    },
    flash(name: string, kind: 'skill' | 'burst' | 'foe', ms: number) {
      if (!faceReady) { overlay.append(face()); faceReady = true; }
      overlay.firstElementChild!.textContent = name;
      window.clearTimeout(timer);
      overlay.className = 'bt-flash';
      void overlay.offsetWidth;
      overlay.style.setProperty('--flash-ms', `${ms}ms`);
      overlay.classList.add('on', kind);
      timer = window.setTimeout(() => { overlay.className = 'bt-flash'; }, ms);
    },
  };
}

export function teamPanel(u: Unit, stamp: HTMLElement, act: TeamPanelActions): TeamPanel {
  const hp = bar('hp'), gauge = bar('burst');
  const hpText = h('span.bt-num');
  const status = h('span.bt-status');
  const face = () => faceCrop(u.defId, u.tier ?? 1, 74, 84, 0.3, 0.45);
  const button = (cls: string, label: string, title: string, go: () => void) =>
    h('button.bt-act', { class: cls, type: 'button', title, onclick: (e: Event) => { e.stopPropagation(); go(); } }, label);
  const skill = button('skill', 'Skill', act.skillInfo, act.skill);
  const ult = button('ult', 'Burst', act.burstInfo, act.burst);
  let startY = 0, swiped = false;
  const root = h('div.bt-panel.team', {
    role: 'button', tabindex: 0, 'aria-label': `${u.name}: tap to attack, swipe up for Saga Burst`, style: { '--el': ELEMENT_COLORS[u.element] } as unknown as CSSStyleDeclaration,
    onpointerdown: (e: PointerEvent) => { startY = e.clientY; swiped = false; },
    onpointerup: (e: PointerEvent) => { if (startY - e.clientY > 40) { swiped = true; if (ult.disabled) act.notReady(); else act.burst(); } },
    onclick: () => { if (!swiped) act.attack(); },
    onkeydown: (e: KeyboardEvent) => { if (e.target === root && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); act.attack(); } },
  },
    face(),
    h('div.bt-info', null,
      h('div.bt-name', null, elementIcon(u.element, 16), h('span', null, u.name)),
      hp.el, h('div.bt-row', null, hpText, status), gauge.el),
    h('div.bt-acts', null, skill, ult),
    stamp);
  // Low-star recruits have no burst yet: the skill button takes the whole side.
  if (!u.abilities.ultimate) { gauge.el.style.visibility = 'hidden'; ult.hidden = true; skill.style.gridRow = 'span 2'; }
  const view: TeamPanel = {
    root, skill, ult, ...shared(u, root, face, status),
    setHp(v) { hp.set(v / Math.max(1, u.maxHp)); hpText.textContent = `${fmt(Math.max(0, v))}/${fmt(u.maxHp)}`; },
    setGauge(v) { gauge.set(v / GAUGE_MAX); },
  };
  view.setHp(u.hp); view.setGauge(u.gauge);
  return view;
}

/** Enemy close-up: painted portrait when delivered, otherwise the still battle sprite. */
function enemyFace(u: Unit): HTMLElement {
  const portrait = `enemy.${u.defId}.portrait`;
  const el = assets.url(portrait)
    ? spriteEl(portrait, { kind: 'enemy', enemyId: u.defId }, { height: 84 })
    : spriteEl(assetIds.enemyIdle(u.defId), { kind: 'enemy', enemyId: u.defId }, { height: 78 });
  el.style.animation = 'none';
  return h('div.bt-face', null, el);
}

export function enemyPanel(u: Unit, onTarget: () => void): PanelView {
  const hp = bar('hp');
  const pct = h('span.bt-num');
  const status = h('span.bt-status');
  const root = h('button.bt-panel.enemy', { type: 'button', class: u.boss ? 'boss' : '', onclick: onTarget, 'aria-label': `Target ${u.name}`, style: { '--el': ELEMENT_COLORS[u.element] } as unknown as CSSStyleDeclaration },
    h('div.bt-info', null,
      h('div.bt-name', null, h('span', null, shortName(u)), elementIcon(u.element, 16)),
      hp.el,
      h('div.bt-row', null, status, h('span.bt-level', null, u.boss ? 'BOSS' : `Lv ${u.level}`), pct)),
    enemyFace(u));
  const view: PanelView = {
    root, ...shared(u, root, () => enemyFace(u), status),
    setHp(v) { const k = Math.max(0, v) / Math.max(1, u.maxHp); hp.set(k); pct.textContent = `${k > 0 ? Math.max(1, Math.round(k * 100)) : 0}%`; },
    setGauge() { /* enemies have no gauge */ },
  };
  view.setHp(u.hp);
  return view;
}
