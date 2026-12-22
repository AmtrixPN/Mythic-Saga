import type { Element } from '../../data/types';
import { elementIcon } from './common';
import { h } from '../dom';

/**
 * Builders for the teal and gold kit (styles/kit.css). Plain buttons need no builder:
 *   button.btn            teal centre, gold border (the normal button)
 *   button.btn.primary    brighter teal: the one main action on a screen
 *   button.btn.danger     crimson centre: retreat, erase, disenchant
 *   button.btn.btn-ghost  dark centre: close, cancel
 *   button.btn.btn-small  shorter
 * Panels: section.panel. Values: valueCell(). Painted art replaces the drawn frames by id (ui.kit.*).
 */

/** The single biggest button on a screen, with an optional second line (a cost, a count). */
export function ctaButton(label: string, sub: (Node | string)[], onclick: () => void, disabled = false): HTMLButtonElement {
  return h('button.kit-cta', { type: 'button', onclick, disabled }, h('span.cta-label', null, label), sub.length ? h('span.cta-sub', null, ...sub) : null);
}

/** Diamond button for corner actions (view art, details). `caption` sits under the glyph. */
export function diamondButton(glyph: string, label: string, onclick: () => void, caption = ''): HTMLButtonElement {
  return h('button.kit-diamond', { type: 'button', onclick, 'aria-label': label }, h('span.kd-glyph', { 'aria-hidden': 'true' }, glyph), caption ? h('span.kd-caption', null, caption) : null);
}

/** Compact control: `square` for dialog close, `round` for settings. 40 px to look at, 44 px or more to touch. */
export function compactButton(shape: 'square' | 'round', glyph: string, label: string, onclick: () => void): HTMLButtonElement {
  return h('button.kit-compact', { type: 'button', class: shape, onclick, 'aria-label': label }, h('span', { 'aria-hidden': 'true' }, glyph));
}

/** The pointed Back bar in the top left corner of every screen. */
export function backButton(onclick: () => void): HTMLButtonElement {
  return h('button.kit-back.back', { type: 'button', onclick, 'aria-label': 'Back' }, h('span', { 'aria-hidden': 'true' }, '‹ Back'));
}

/** Name plate with the element in its socket. */
export function namePlate(name: string, element: Element): HTMLElement {
  return h('div.kit-plate', null, h('span.kp-el', null, elementIcon(element, 26)), h('h2', null, name));
}

/** Title strip that grows from the left edge of the screen. */
export function stripTitle(text: string): HTMLElement {
  return h('h2.kit-strip', null, text);
}

/** Label and value in a sunken field. `icon` is optional. */
export function valueCell(label: string, value: Node | string | number, icon?: HTMLElement, className = ''): HTMLElement {
  return h('div.kit-cell', { class: className }, icon ?? null, h('span.kc-label', null, label), h('b.kc-value', null, value));
}

/** A tab row. `pick` runs with the new key; the caller renders the panel body. */
export function tabRow<K extends string>(tabs: [K, string][], active: K, pick: (key: K) => void): HTMLElement {
  const buttons = tabs.map(([key, label]) => h('button.kit-tab', {
    type: 'button', role: 'tab', 'aria-selected': String(key === active),
    onclick: () => { buttons.forEach((b, i) => b.setAttribute('aria-selected', String(tabs[i][0] === key))); pick(key); },
  }, label));
  return h('div.kit-tabs', { role: 'tablist' }, ...buttons);
}
