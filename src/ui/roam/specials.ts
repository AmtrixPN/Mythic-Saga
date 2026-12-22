import { ELEMENT_COLORS } from '../../assets/placeholder';
import { CHARGE_MAX, type Ally, type Roam } from '../../roam/sim';
import { faceCrop } from '../battle/burst';
import { h } from '../dom';

/** Where the five buttons sit around the joystick: the leader's big one first, in stage units from the bottom. */
const SPOTS = [{ x: 351, y: 84, d: 84 }, { x: 60, y: 84, d: 66 }, { x: 378, y: 176, d: 62 }, { x: 74, y: 172, d: 62 }, { x: 302, y: 176, d: 62 }];
const RING = 2 * Math.PI * 46;

/** One round button per unit: its face, the charge as a ring, its health underneath. */
export function specialButtons(sim: Roam, fire: (id: string) => void) {
  const views = sim.team.map((u, i) => {
    const s = SPOTS[i], svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.innerHTML = `<circle cx="50" cy="50" r="46" class="rs-back"/><circle cx="50" cy="50" r="46" class="rs-fill" stroke-dasharray="${RING}" stroke-dashoffset="${RING}" transform="rotate(-90 50 50)"/>`;
    const fill = svg.querySelector('.rs-fill') as SVGCircleElement, hp = h('i'), count = h('b.rs-down');
    const el = h('button.roam-special', {
      type: 'button', 'aria-label': `${u.name}: ${u.special.name}`,
      style: { left: `${s.x - s.d / 2}px`, bottom: `${s.y - s.d / 2}px`, width: `${s.d}px`, height: `${s.d}px`, '--el': ELEMENT_COLORS[u.element] } as unknown as CSSStyleDeclaration,
      // pointerdown, not click: a second thumb must work while the first one steers.
      onpointerdown: (e: Event) => { e.preventDefault(); e.stopPropagation(); fire(u.id); },
      onclick: (e: MouseEvent) => { if (e.detail === 0) fire(u.id); },
    }, h('span.rs-face', null, faceCrop(u.unit.defId, u.owned.tier, s.d - 12, s.d - 12, 0.4, 0.46)), svg, count, h('span.rs-hp', null, hp));
    return { u, el, fill, hp, count, last: '' };
  });
  /** Only touches the page when a value really changed. */
  function update() {
    for (const v of views) {
      const u: Ally = v.u, charge = Math.round((u.charge / CHARGE_MAX) * 25), hp = Math.round((u.hp / u.maxHp) * 40), wait = u.hp > 0 ? 0 : Math.max(1, Math.ceil(11 - u.downT));
      const key = `${charge}|${hp}|${wait}|${u === sim.leader}`;
      if (key === v.last) continue;
      v.last = key;
      v.fill.style.strokeDashoffset = String(RING * (1 - charge / 25));
      v.hp.style.transform = `scaleX(${hp / 40})`;
      v.count.textContent = wait ? String(wait) : '';
      v.el.classList.toggle('ready', charge >= 25 && !wait);
      v.el.classList.toggle('down', !!wait);
      v.el.classList.toggle('hurt', hp < 14);
      v.el.classList.toggle('lead', u === sim.leader);
    }
  }
  update();
  return { els: views.map((v) => v.el), update };
}
