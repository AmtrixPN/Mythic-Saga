import { assets } from '../assets/registry';

/**
 * Teal and gold UI kit. Every piece is a CSS variable (`--kit-<name>`) that holds an image:
 * a vector drawn here until ChatGPT delivers `ui.kit.<name>`, then the painted file. The vector and
 * the painted file share canvas size and 9-slice insets, so nothing else changes when art lands.
 * Classes that use them are in styles/kit.css; DOM builders are in components/kit.ts.
 */
const GOLD = '<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".3" stop-color="#e3b850"/><stop offset=".62" stop-color="#a87626"/><stop offset="1" stop-color="#e9c468"/></linearGradient>';
type Fill = [top: string, mid: string, low: string];
const TEAL: Fill = ['#1b8f88', '#0d6266', '#0a464f'];
const BRIGHT: Fill = ['#3fd6bf', '#14988f', '#0b6a6c'];
const CRIMSON: Fill = ['#c4473f', '#8b2029', '#58121c'];
const SLATE: Fill = ['#5a6a70', '#3b484e', '#2a3439'];
const DEEP: Fill = ['#123c46', '#0b2a34', '#071d26'];

const fill = ([a, b, c]: Fill) => `<linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
const svg = (w: number, h: number, defs: string, body: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${defs}</defs>${body}</svg>`)}")`;

/** A rectangle with cut corners, inset by `i`. */
function cut(w: number, h: number, i: number, c: number): string {
  const r = w - i, b = h - i;
  return `M${i + c} ${i}H${r - c}L${r} ${i + c}V${b - c}L${r - c} ${b}H${i + c}L${i} ${b - c}V${i + c}Z`;
}
const gem = (x: number, y: number, r: number) =>
  `<path d="M${x} ${y - r}L${x + r} ${y}L${x} ${y + r}L${x - r} ${y}Z" fill="#0a3b40" stroke="url(#g)" stroke-width="${r * 0.32}"/><path d="M${x} ${y - r * 0.55}L${x + r * 0.55} ${y}L${x} ${y + r * 0.55}L${x - r * 0.55} ${y}Z" fill="#58e0c8"/><path d="M${x} ${y - r * 0.55}L${x + r * 0.55} ${y}H${x - r * 0.55}Z" fill="#d6fff6"/>`;

function button(f: Fill, dim = false): string {
  const w = 480, h = 128;
  const facets = dim ? '' : '<path d="M40 16H190L120 112H40Z" fill="#fff" opacity=".10"/><path d="M250 16H330L270 112H200Z" fill="#fff" opacity=".07"/><path d="M400 16H452V112H350Z" fill="#000" opacity=".12"/>';
  return svg(w, h, GOLD + fill(f),
    `<path d="${cut(w, h, 2, 24)}" fill="#1c1204"/><path d="${cut(w, h, 5, 22)}" fill="url(#g)"${dim ? ' opacity=".45"' : ''}/><path d="${cut(w, h, 13, 19)}" fill="#062026"/><path d="${cut(w, h, 17, 17)}" fill="url(#f)"/>${facets}`
    + `<path d="${cut(w, h, 19, 16)}" fill="none" stroke="#dffff5" stroke-opacity="${dim ? '.12' : '.4'}" stroke-width="3"/>`);
}
function panel(f: Fill): string {
  const s = 288, corner = (t: string) => `<g transform="${t}"><path d="M8 62V30L30 8H62L52 18H36L18 36V52Z" fill="url(#g)"/><path d="M26 50V40L40 26H50" fill="none" stroke="url(#g)" stroke-width="3"/></g>`;
  return svg(s, s, GOLD + fill(f),
    `<path d="${cut(s, s, 4, 26)}" fill="#1c1204"/><path d="${cut(s, s, 7, 25)}" fill="url(#g)"/><path d="${cut(s, s, 14, 22)}" fill="#041318"/><path d="${cut(s, s, 18, 21)}" fill="url(#f)"/><path d="${cut(s, s, 20, 20)}" fill="none" stroke="#58e0c8" stroke-opacity=".35" stroke-width="2"/>`
    + ['', `translate(${s} 0) scale(-1 1)`, `translate(0 ${s}) scale(1 -1)`, `translate(${s} ${s}) scale(-1 -1)`].map(corner).join(''));
}
function tab(f: Fill, on: boolean): string {
  const d = (i: number, c: number) => `M${i} 96V${i + c}L${i + c} ${i}H${360 - i - c}L${360 - i} ${i + c}V96Z`;
  return svg(360, 96, GOLD + fill(f), `<path d="${d(2, 24)}" fill="#1c1204"/><path d="${d(5, 22)}" fill="url(#g)"${on ? '' : ' opacity=".55"'}/><path d="${d(13, 19)}" fill="url(#f)"/><path d="${d(16, 18)}" fill="none" stroke="#dffff5" stroke-opacity="${on ? '.5' : '.12'}" stroke-width="3"/>`);
}
function diamond(f: Fill): string {
  const d = (i: number) => `M96 ${i}L${192 - i} 96L96 ${192 - i}L${i} 96Z`;
  return svg(192, 192, GOLD + fill(f), `<path d="${d(3)}" fill="#1c1204"/><path d="${d(8)}" fill="url(#g)"/><path d="${d(23)}" fill="#062026"/><path d="${d(30)}" fill="url(#f)"/><path d="M96 34L158 96H34Z" fill="#fff" opacity=".10"/><path d="${d(35)}" fill="none" stroke="#dffff5" stroke-opacity=".4" stroke-width="3"/>`);
}
/** The one big call to action: a long gem-tipped hexagon with a rule across it. */
function cta(f: Fill): string {
  const d = (i: number, p: number) => `M${p + i * 0.6} ${i}H${900 - p - i * 0.6}L${900 - i * 1.5 - 26} 144L${900 - p - i * 0.6} ${288 - i}H${p + i * 0.6}L${26 + i * 1.5} 144Z`;
  const wing = (t: string) => `<g transform="${t}"><path d="M96 22C70 48 60 82 64 108C48 116 30 128 14 144C30 160 48 172 64 180C60 206 70 240 96 266L84 200L52 144L84 88Z" fill="url(#g)" stroke="#1c1204" stroke-width="4"/>${gem(40, 144, 24)}</g>`;
  return svg(900, 288, GOLD + fill(f),
    `<path d="${d(6, 90)}" fill="#1c1204"/><path d="${d(12, 90)}" fill="url(#g)"/><path d="${d(28, 90)}" fill="#062026"/><path d="${d(35, 90)}" fill="url(#f)"/>`
    + `<path d="M130 38H380L250 250H130L80 144Z" fill="#fff" opacity=".12"/><path d="M470 38H610L480 250H340Z" fill="#fff" opacity=".08"/><path d="M720 38H770L826 144L770 250H600Z" fill="#000" opacity=".10"/><path d="${d(41, 90)}" fill="none" stroke="#dffff5" stroke-opacity=".5" stroke-width="4"/>`
    + wing('') + wing('translate(900 0) scale(-1 1)'));
}
/** Screen title: hangs from the top edge of the screen. */
function title(f: Fill): string {
  const d = (i: number) => `M${20 + i} 0C${44 + i} 40 ${56 + i} 66 ${64 + i} 92L${108 + i * 0.5} ${146 - i}H${492 - i * 0.5}L${536 - i} 92C${544 - i} 66 ${556 - i} 40 ${580 - i} 0Z`;
  return svg(600, 176, GOLD + fill(f), `<path d="${d(0)}" fill="url(#g)"/><path d="${d(9)}" fill="#041318"/><path d="${d(14)}" fill="url(#f)"/><path d="M196 136H404" stroke="url(#g)" stroke-width="3"/>${gem(300, 148, 24)}`);
}
/** Unit name plate: a round socket for the element on the left, a pointed end on the right. */
function plate(f: Fill): string {
  const d = (i: number) => `M${60 + i} ${14 + i}H${640 - i * 0.6}L${694 - i * 1.4} 66L${640 - i * 0.6} ${118 - i}H${60 + i}Z`;
  return svg(720, 132, GOLD + fill(f), `<path d="${d(0)}" fill="url(#g)"/><path d="${d(8)}" fill="#041318"/><path d="${d(12)}" fill="url(#f)"/><path d="M140 28H620" stroke="#fff" stroke-opacity=".18" stroke-width="3"/>${gem(694, 66, 20)}<circle cx="66" cy="66" r="62" fill="#1c1204"/><circle cx="66" cy="66" r="59" fill="url(#g)"/><circle cx="66" cy="66" r="48" fill="#041318"/>`);
}
/** Section strip that grows from the left edge of the screen (list titles, "Victory", and so on). */
function strip(f: Fill): string {
  const d = (i: number) => `M0 ${8 + i}H${470 - i * 0.6}L${520 - i * 1.3} 60L${470 - i * 0.6} ${112 - i}H0Z`;
  return svg(560, 120, GOLD + fill(f), `<path d="${d(0)}" fill="url(#g)"/><path d="${d(8)}" fill="#041318"/><path d="${d(12)}" fill="url(#f)"/>${gem(526, 60, 26)}`);
}

/** Compact controls: pointed Back bar, cut-corner square, circle. */
function compact(w: number, h: number, shape: (i: number) => string): string {
  return svg(w, h, GOLD + fill(TEAL), `<path d="${shape(2)}" fill="#1c1204"/><path d="${shape(4)}" fill="url(#g)"/><path d="${shape(12)}" fill="url(#f)"/>`);
}
const compactBack = compact(240, 96, (i) => `M${i} 48L${32 + i / 2} ${i}H${224 - i / 2}L${240 - i} ${16 + i / 2}V${80 - i / 2}L${224 - i / 2} ${96 - i}H${32 + i / 2}Z`);
const compactRound = compact(144, 144, (i) => `M${i} 72A${72 - i} ${72 - i} 0 1 1 ${144 - i} 72A${72 - i} ${72 - i} 0 1 1 ${i} 72Z`);

/** Home screen frames (navy and gold, ChatGPT's Home design). `on` is the lit tab of the bottom bar. */
const NAVY: Fill = ['#18255c', '#0c143a', '#070b22'];
const LIT: Fill = ['#58b8ff', '#1f5fd8', '#0c2a86'];
function homeTile(): string {
  const w = 384, h = 232;
  return svg(w, h, GOLD + fill(NAVY),
    `<path d="${cut(w, h, 3, 50)}" fill="#05071a"/><path d="${cut(w, h, 7, 49)}" fill="url(#g)"/><path d="${cut(w, h, 17, 45)}" fill="#05071a"/><path d="${cut(w, h, 21, 44)}" fill="url(#f)"/><path d="${cut(w, h, 27, 41)}" fill="none" stroke="#6f9cff" stroke-opacity=".45" stroke-width="3"/>`
    + `<path d="M172 226L192 212L212 226L192 231Z" fill="url(#g)"/>`);
}
function homeDock(on: boolean): string {
  const w = 192, h = 204;
  return svg(w, h, GOLD + fill(on ? LIT : NAVY),
    `<path d="${cut(w, h, 3, 30)}" fill="#05071a"/><path d="${cut(w, h, 7, 28)}" fill="${on ? '#bfe6ff' : 'url(#g)'}"/><path d="${cut(w, h, on ? 15 : 13, 26)}" fill="#05071a"/><path d="${cut(w, h, 17, 25)}" fill="url(#f)"/><path d="${cut(w, h, 23, 22)}" fill="none" stroke="#9fc4ff" stroke-opacity="${on ? '.8' : '.3'}" stroke-width="3"/>`);
}

export const KIT: Record<string, string> = {
  button: button(TEAL), button_primary: button(BRIGHT), button_danger: button(CRIMSON), button_quiet: button(DEEP), button_disabled: button(SLATE, true),
  panel: panel(DEEP), tab: tab(DEEP, false), tab_on: tab(BRIGHT, true), diamond: diamond(TEAL), cta: cta(BRIGHT), cta_disabled: cta(SLATE), title: title(TEAL), plate: plate(DEEP), strip: strip(DEEP),
  compact_back: compactBack, compact_square: compact(144, 144, (i) => cut(144, 144, i, 18)), compact_round: compactRound,
  home_tile: homeTile(), home_dock: homeDock(false), home_dock_on: homeDock(true),
};

export function applyKit() {
  const root = document.documentElement;
  for (const [name, image] of Object.entries(KIT)) {
    const id = `ui.kit.${name}`;
    root.style.setProperty(`--kit-${name.replace(/_/g, '-')}`, image);
    const url = assets.url(id);
    if (!url) continue;
    const probe = new Image();
    probe.onload = () => root.style.setProperty(`--kit-${name.replace(/_/g, '-')}`, `url("${url}")`);
    probe.onerror = () => assets.markBroken(id);
    probe.src = url;
  }
}
