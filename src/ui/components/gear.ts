import { game } from '../../core/game';
import { assetIds } from '../../assets/registry';
import { spriteEl } from '../../assets/sprite';
import { STAT_KEYS, type EquipmentDef, type GearSlot } from '../../data/types';
import type { OwnedHero } from '../../systems/player';
import { availableGear, equip, unequip } from '../../systems/crafting';
import { modal } from './common';
import { h } from '../dom';

export const SLOT_LABEL: Record<GearSlot, string> = { weapon: 'Weapon', armor: 'Armour', accessory: 'Accessory' };
const SLOT_COLOR: Record<GearSlot, string> = { weapon: '#d9a066', armor: '#9fb0c0', accessory: '#58e0c8' };
const RARITY_COLOR = ['#9fb0c0', '#9fb0c0', '#5fae4a', '#3b8fd9', '#8a52c9', '#e8c24a'];

export function gearIcon(g: EquipmentDef, size = 32): HTMLElement {
  return spriteEl(assetIds.gear(g.id), { kind: 'icon', label: g.name[0], color: SLOT_COLOR[g.slot], shape: g.slot === 'accessory' ? 'gem' : 'square' }, { height: size, className: 'icon', alt: g.name });
}

export function statText(g: EquipmentDef): string {
  const label = { hp: 'HP', atk: 'ATK', def: 'DEF', rec: 'REC' } as const;
  return STAT_KEYS.filter((k) => g.stats[k]).map((k) => `+${g.stats[k]} ${label[k]}`).join(' · ');
}

export function rarityColor(r: number) { return RARITY_COLOR[r] ?? '#fff'; }

/** Three gear slots for a unit. Tapping a slot opens a picker of crafted, unequipped gear. */
export function gearSlots(hero: OwnedHero, onChange: () => void): HTMLElement {
  const slot = (s: GearSlot) => {
    const id = hero.gear?.[s];
    const g = id ? game.db.equipment.get(id) : undefined;
    return h('button.gear-slot', { class: g ? 'filled' : 'empty', onclick: () => pick(s) },
      g ? gearIcon(g, 36) : h('span.slot-empty', null, '+'),
      h('span.slot-label', null, SLOT_LABEL[s]),
      h('span.slot-item', null, g ? g.name : 'Empty'));
  };
  const pick = (s: GearSlot) => {
    const options = [...game.db.equipment.values()].filter((g) => g.slot === s && availableGear(game.player, g.id) > 0);
    const current = hero.gear?.[s];
    const m = modal(h('div.gear-picker', null,
      h('h2', null, `Equip ${SLOT_LABEL[s].toLowerCase()}`),
      options.length ? h('div.gear-list', null, ...options.map((g) => h('button.gear-row', { onclick: () => { game.update((p) => equip(game.db, p, hero, g.id)); m.close(); onChange(); } },
        gearIcon(g, 32), h('div', null, h('b', { style: { color: rarityColor(g.rarity) } }, g.name), h('p.small', null, statText(g))), h('span.small', null, `×${availableGear(game.player, g.id)}`))))
        : h('p.small', null, 'No spare gear for this slot. Craft some at the Blacksmith in your village.'),
      h('div.row.center', null,
        current ? h('button.btn', { onclick: () => { game.update(() => unequip(hero, s)); m.close(); onChange(); } }, 'Unequip') : null,
        h('button.btn.btn-ghost', { onclick: () => m.close() }, 'Close'))), { closeX: true });
  };
  return h('div.gear-slots', null, ...(['weapon', 'armor', 'accessory'] as const).map(slot));
}
