import { assets } from '../../assets/registry';
import { backgroundEl } from '../../assets/sprite';
import { h } from '../dom';
import { ornateButton } from '../components/common';
import type { Screen } from '../router';

/** One slide of the first-launch story: painted HD art (bg.intro.N) plus a caption the game draws. */
export interface IntroSlide { asset: string; caption: string; /** Pan direction of the slow drift. */ drift: 'left' | 'right' | 'up' | 'down' }

export const INTRO_SLIDES: IntroSlide[] = [
  { asset: 'bg.intro.1', drift: 'up', caption: 'At the edge of the known world, a small frontier village lived in peace.' },
  { asset: 'bg.intro.2', drift: 'left', caption: 'Then the orc war bands poured over the hills, and the night burned.' },
  { asset: 'bg.intro.3', drift: 'down', caption: 'In the ruined chapel an ancient grimoire woke, and its sigil called heroes of every element.' },
  { asset: 'bg.intro.4', drift: 'right', caption: 'At dawn the orcs fled. Now the village needs a leader to raise it into a kingdom.' },
];

/** Milliseconds each slide holds before moving on by itself. */
export const INTRO_SLIDE_MS = 6000;

/** The intro plays only when every slide's art has been delivered; otherwise new players go straight to the starter choice. */
export function introAvailable(): boolean {
  return INTRO_SLIDES.every((s) => !!assets.url(s.asset));
}

/**
 * First-launch story: four HD slides that cross-fade with a slow drift (transform on a
 * composited layer, opacity for the fades; never a re-rasterised scale animation).
 * Tap moves to the next slide, Skip goes straight to the starter choice.
 */
export const introScreen: Screen = ({ navigate }) => {
  const done = () => navigate('starter');
  if (!introAvailable()) { queueMicrotask(done); return { el: h('main.screen') }; }

  let index = -1;
  let timer = 0;
  const layers = INTRO_SLIDES.map((s) => {
    const bg = backgroundEl(s.asset);
    bg.classList.add('intro-img', `drift-${s.drift}`);
    return h('div.intro-slide', { 'aria-hidden': 'true' }, bg);
  });
  const caption = h('p.intro-caption', { 'aria-live': 'polite' });
  const dots = h('div.intro-dots', null, ...INTRO_SLIDES.map(() => h('span')));
  const next = ornateButton('Next', (e) => { e.stopPropagation(); advance(); }, 'gold', 'intro-next');

  function show(i: number) {
    index = i;
    layers.forEach((l, j) => l.classList.toggle('on', j === i));
    [...dots.children].forEach((d, j) => d.classList.toggle('on', j === i));
    caption.classList.remove('in');
    caption.textContent = INTRO_SLIDES[i].caption;
    void caption.offsetWidth; // restart the caption's fade-in
    caption.classList.add('in');
    const last = i === INTRO_SLIDES.length - 1;
    const label = next.querySelector('.ob-label');
    if (label) label.textContent = last ? 'Begin' : 'Next';
    clearTimeout(timer);
    if (!last) timer = window.setTimeout(advance, INTRO_SLIDE_MS);
  }

  function advance() {
    if (index >= INTRO_SLIDES.length - 1) done();
    else show(index + 1);
  }

  const el = h('main.screen.intro-screen', {
    onclick: advance,
    onkeydown: (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') advance(); if (e.key === 'Escape') done(); },
  },
    h('div.intro-stage', null, ...layers),
    h('div.intro-shade'),
    h('button.btn.btn-small.btn-ghost.intro-skip', { onclick: (e: Event) => { e.stopPropagation(); clearTimeout(timer); done(); } }, 'Skip'),
    h('div.intro-bottom', null, caption, dots, next));

  queueMicrotask(() => show(0));
  return { el, dispose: () => clearTimeout(timer) };
};
