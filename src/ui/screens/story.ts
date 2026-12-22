import { game } from '../../core/game';
import { assetIds, assets } from '../../assets/registry';
import { spriteEl } from '../../assets/sprite';
import { ELEMENT_COLORS } from '../../assets/placeholder';
import { markSeen } from '../../systems/story';
import { heroBustEl, sigilEl } from '../components/common';
import { mapBackdrop } from '../components/map';
import { h } from '../dom';
import type { Screen } from '../router';

/** People in the story who are not units or enemies. */
const CAST: Record<string, { name: string; color: string }> = {
  maelis: { name: 'Elder Maelis', color: '#c98a5a' },
  amtrix: { name: 'Amtrix', color: '#58e0c8' },
};

/**
 * Story scene: story/<scene>/<where to go next>. Speaker art above a text box; tap to go on, Skip to leave.
 * Units use their HD splash bust. Enemies use `story.<id>` (HD bust) once delivered, and their battle
 * sprite until then.
 */
export const storyScreen: Screen = ({ navigate, params }) => {
  const scene = game.db.scenes.get(params[0] ?? '');
  const next = params[1] || 'campaign';
  if (!scene) { queueMicrotask(() => navigate(next)); return { el: h('main.screen') }; }
  const stage = game.db.stage(scene.stage);
  const chapter = game.db.chapter(stage.chapter);

  let index = -1;
  let left = false;
  const art = h('div.story-art', { 'aria-hidden': 'true' });
  const who = h('b.story-who');
  const text = h('p.story-text');
  const count = h('span.story-count');
  const box = h('div.story-box', { 'aria-live': 'polite' }, who, text, h('div.story-foot', null, count, h('span.story-next', null, 'Tap to continue ›')));

  function done() {
    if (left) return;
    left = true;
    game.update((p) => markSeen(p, scene!.id));
    navigate(next);
  }

  function speakerArt(id: string): HTMLElement | null {
    if (id === 'narrator') return null;
    if (game.db.heroes.has(id)) return heroBustEl(id, game.player.heroes.find((x) => x.heroId === id)?.tier ?? 1, true);
    if (id === 'amtrix') return heroBustEl(id, 1, true);
    if (assets.url(`story.${id}`)) return spriteEl(`story.${id}`, { kind: 'icon', label: '', color: '#fff' }, { height: 420, className: 'story-bust' });
    if (game.db.enemies.has(id)) return spriteEl(assetIds.enemyIdle(id), { kind: 'enemy', enemyId: id }, { height: game.db.enemy(id).boss ? 260 : 170, className: 'story-sprite' });
    return h('div.story-medal', { style: { '--el': CAST[id]?.color ?? '#c9a54a' } as unknown as CSSStyleDeclaration }, (CAST[id]?.name ?? id).replace('Elder ', '')[0]);
  }

  function advance() {
    if (index >= scene!.lines.length - 1) { done(); return; }
    const line = scene!.lines[++index];
    const enemy = game.db.enemies.get(line.who), hero = game.db.heroes.get(line.who);
    const color = hero ? ELEMENT_COLORS[hero.element] : enemy ? ELEMENT_COLORS[enemy.element] : CAST[line.who]?.color ?? '#f3d98a';
    if (index === 0 || scene!.lines[index - 1].who !== line.who) {
      const a = speakerArt(line.who);
      art.replaceChildren(...(a ? [a] : []));
      art.className = `story-art ${hero || line.who === 'amtrix' ? 'bust-art' : ''}`;
    }
    box.style.setProperty('--el', color);
    box.classList.toggle('narrator', line.who === 'narrator');
    who.textContent = line.who === 'narrator' ? '' : hero?.name ?? enemy?.name.split(',')[0] ?? CAST[line.who]?.name ?? line.who;
    text.textContent = line.text.replaceAll('{name}', game.player.profile.name);
    count.textContent = `${index + 1} / ${scene!.lines.length}`;
    text.classList.remove('in'); void text.offsetWidth; text.classList.add('in');
  }

  const el = h('main.screen.story-screen', { tabindex: 0, onclick: advance, onkeydown: (e: KeyboardEvent) => { if (e.key === 'Escape') done(); else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); advance(); } } },
    mapBackdrop(chapter), h('div.story-shade'), sigilEl('story-sigil'),
    h('header.story-top', null,
      h('div', null, h('span.small', null, `Chapter ${chapter.id} · ${chapter.name}`), h('h2', null, scene.title)),
      h('button.btn.btn-small', { onclick: (e: Event) => { e.stopPropagation(); done(); } }, 'Skip')),
    art, box);
  advance();
  return { el };
};
