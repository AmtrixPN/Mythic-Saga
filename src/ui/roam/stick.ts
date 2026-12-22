import { h } from '../dom';
import { toStage } from '../stage';

/** Pure: how far and which way the stick is pushed (0 to 1), with a small dead zone in the middle. */
export function push(dx: number, dy: number, radius: number): { x: number; y: number } {
  const d = Math.hypot(dx, dy), dead = radius * 0.14;
  if (d < dead) return { x: 0, y: 0 };
  // Full speed well before the rim: small thumb moves should be enough.
  const f = Math.min(1, (d - dead) / (radius * 0.5)) / d;
  return { x: dx * f, y: dy * f };
}

/**
 * The joystick rests in the bottom middle. A thumb put down anywhere on the field becomes its new middle, so the
 * player never has to look for it. A short tap is not a push: it picks a target.
 */
export function joystick(field: HTMLElement, move: { x: number; y: number }, onTap: (x: number, y: number) => void) {
  const knob = h('div.roam-knob'), base = h('div.roam-stick', { 'aria-hidden': 'true' }, knob), R = 52;
  let id = -1, ox = 0, oy = 0, start = 0, far = false;
  const rest = () => { id = -1; move.x = move.y = 0; base.classList.remove('on'); base.style.transform = ''; knob.style.transform = ''; };
  const down = (e: PointerEvent) => {
    if (id >= 0) return;
    const p = toStage(e.clientX, e.clientY);
    id = e.pointerId; start = performance.now(); far = false;
    const home = { x: 210, y: field.offsetHeight - 92 };
    // Close to the resting stick: use its own middle, so pushing towards its rim works at once.
    const own = Math.hypot(p.x - home.x, p.y - home.y) < 66;
    ox = own ? home.x : p.x; oy = own ? home.y : p.y;
    if (own) base.classList.add('on');
    base.style.transform = own ? '' : `translate(${ox - home.x}px, ${oy - home.y}px)`;
    try { field.setPointerCapture(id); } catch { /* the pointer may already be gone */ }
    track(e);
  };
  const track = (e: PointerEvent) => {
    if (e.pointerId !== id) return;
    const p = toStage(e.clientX, e.clientY), dx = p.x - ox, dy = p.y - oy, d = Math.hypot(dx, dy);
    if (d > 9) { far = true; base.classList.add('on'); }
    const v = push(dx, dy, R);
    move.x = v.x; move.y = v.y;
    const s = d > R ? R / d : 1;
    knob.style.transform = `translate(${dx * s}px, ${dy * s}px)`;
  };
  const up = (e: PointerEvent) => {
    if (e.pointerId !== id) return;
    const tap = !far && performance.now() - start < 260, p = toStage(e.clientX, e.clientY);
    rest();
    if (tap && e.type === 'pointerup') onTap(p.x, p.y);
  };
  field.addEventListener('pointerdown', down);
  field.addEventListener('pointermove', track);
  field.addEventListener('pointerup', up);
  field.addEventListener('pointercancel', up);
  return { el: base, rest };
}
