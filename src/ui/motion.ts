/**
 * Motion helpers. Everything here is transform/opacity based and respects both the OS
 * `prefers-reduced-motion` setting and the player's `settings.effects` toggle (instant when off).
 */
import { game } from '../core/game';

/** True when animation should be skipped (reduced motion requested or effects disabled). */
export function motionOff(): boolean {
  try {
    if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
  } catch { /* ignore */ }
  return game?.player?.settings?.effects === false;
}

/** Cubic ease-out used for count-ups. Exported for tests. */
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

/** Value of a count-up at progress t (0..1), rounded to an integer. Pure; exported for tests. */
export function countValue(from: number, to: number, t: number): number {
  return Math.round(from + (to - from) * easeOutCubic(t));
}

const running = new WeakMap<HTMLElement, number>();

/**
 * Animate an element's text from `from` to `to` over `ms` (ease-out), formatted with
 * toLocaleString. Cancels any count-up already running on the element. Instant when motion is off.
 */
export function countUp(el: HTMLElement, from: number, to: number, ms = 700): void {
  const prev = running.get(el);
  if (prev !== undefined) cancelAnimationFrame(prev);
  const set = (n: number) => { el.textContent = n.toLocaleString(); };
  if (motionOff() || ms <= 0 || from === to) { set(to); return; }
  const start = performance.now();
  const tick = (now: number) => {
    const t = (now - start) / ms;
    if (t >= 1 || !el.isConnected) { set(to); running.delete(el); return; }
    set(countValue(from, to, t));
    running.set(el, requestAnimationFrame(tick));
  };
  set(from);
  running.set(el, requestAnimationFrame(tick));
}

/** Pop an element in: scale 0.6 to 1 with overshoot plus fade (CSS class `.pop-in`). */
export function popIn(el: HTMLElement): void {
  if (motionOff()) return;
  el.classList.remove('pop-in');
  void el.offsetWidth; // restart the animation
  el.classList.add('pop-in');
  el.addEventListener('animationend', () => el.classList.remove('pop-in'), { once: true });
}

/**
 * Reveal elements one after another (fade + rise, `.stagger-in`). They start hidden immediately so
 * there is no flash; each is shown `delayMs` after the previous. Instant when motion is off.
 */
export function staggerIn(elements: Iterable<HTMLElement>, delayMs = 70): void {
  const list = [...elements];
  if (motionOff()) return;
  list.forEach((el, i) => {
    el.style.setProperty('--stagger', `${i * delayMs}ms`);
    el.classList.add('stagger-in');
    el.addEventListener('animationend', () => { el.classList.remove('stagger-in'); el.style.removeProperty('--stagger'); }, { once: true });
  });
}

/**
 * Screen shake for big hits. `intensity` is the peak offset in px (try 4 to 10). Uses the
 * individual `translate` property so it never overwrites an element's own `transform`.
 */
export function shake(el: HTMLElement, intensity = 6, ms = 320): void {
  if (motionOff() || typeof el.animate !== 'function') return;
  const n = 8;
  const frames: Keyframe[] = [];
  for (let i = 0; i <= n; i++) {
    const decay = 1 - i / n;
    const sign = i % 2 ? -1 : 1;
    frames.push({ translate: i === n ? '0px 0px' : `${(sign * intensity * decay).toFixed(1)}px ${(-sign * intensity * 0.5 * decay).toFixed(1)}px` });
  }
  el.animate(frames, { duration: ms, easing: 'linear' });
}
