import { assets } from '../../assets/registry';
import { backgroundEl } from '../../assets/sprite';
import type { ChapterDef } from '../../data/types';
import { h } from '../dom';

/**
 * A chapter's painted map. Until ChatGPT delivers `map.chapter.N`, the painted chapter 1 map stands in,
 * recoloured with the chapter's own colour so each region still looks different.
 */
export function mapBackdrop(chapter: ChapterDef): HTMLElement {
  if (assets.url(chapter.map)) return backgroundEl(chapter.map);
  return h('div.map-tinted', { style: { '--tint': chapter.color } as unknown as CSSStyleDeclaration }, backgroundEl('map.chapter.1'), h('div.map-tint'));
}
