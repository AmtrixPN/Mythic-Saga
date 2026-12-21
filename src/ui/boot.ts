import { stageEl, toStage } from './stage';
import { game } from '../core/game';
import { assets } from '../assets/registry';
import { backgroundEl, spriteEl } from '../assets/sprite';
import { logoEl } from './screens/title';
import { h, sleep } from './dom';

/**
 * Presentation layer that every screen shares: the boot loading screen, the tap sparkle and the
 * UI skin. All three read art from the registry, so ChatGPT can replace the CSS placeholders by
 * delivering files (see docs/ASSET_REQUESTS.md, batch 3) without code changes.
 */

const TIPS = [
  'Units of the matching element bring back 50% more from expeditions.',
  'Producers in your village keep working while you are away.',
  'Evolve units to unlock companions, new skills and a new look.',
  'Each evolution tier adds 10% to what a unit gathers.',
  'Craft gear at the Blacksmith, then equip it from a unit\'s page.',
  'Upgrade the Town Hall to raise every other building\'s level cap.',
];

/** Preloads every delivered image, then fades the loading screen out. Never blocks for long. */
export async function showLoadingScreen(): Promise<void> {
  const fill = h('div.load-fill');
  const pct = h('span.load-pct', null, '0%');
  const el = h('div.loading-screen', { role: 'progressbar', 'aria-label': 'Loading' },
    backgroundEl('bg.loading'),
    h('div.load-center', null,
      logoEl(110),
      h('div.load-bar', null, fill, h('div.load-frame')),
      h('div.load-row', null, h('span.load-text', null, 'Gathering the legends…'), pct),
      h('p.load-tip', null, TIPS[Math.floor(Math.random() * TIPS.length)])),
    h('p.load-foot', null, 'Mythic Saga · prototype'));
  stageEl().append(el);

  const urls = [...new Set(assets.all().map((a) => assets.url(a.id)).filter((u): u is string => !!u))];
  let done = 0;
  const set = (v: number) => { fill.style.width = `${v}%`; pct.textContent = `${Math.round(v)}%`; };
  const load = (u: string) => new Promise<void>((resolve) => {
    const img = new Image();
    img.onload = img.onerror = () => { done++; set((done / Math.max(1, urls.length)) * 100); resolve(); };
    img.src = u;
  });
  const minimum = sleep(1400);
  // Wait for the bundled fonts too, so text never reflows after the loader fades.
  await Promise.race([Promise.all([...urls.map(load), document.fonts?.ready]), sleep(6000)]);
  // Animate to 100% so the bar never jumps when there is little to load.
  set(100);
  await minimum;
  el.classList.add('out');
  await sleep(450);
  el.remove();
}

/** A sparkle burst wherever the player taps. Uses the vfx.tap sprite sheet once it is delivered. */
export function initTapEffects() {
  const reduce = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  document.addEventListener('pointerdown', (e) => {
    if (reduce || !game.player.settings.effects) return;
    const at = toStage(e.clientX, e.clientY);
    const host = h('div.tap-fx', { style: { left: `${at.x}px`, top: `${at.y}px` } });
    if (assets.url('vfx.tap')) {
      host.append(spriteEl('vfx.tap', { kind: 'icon', label: '', color: '#f3d98a' }, { height: 64, className: 'tap-sheet' }));
    } else {
      host.append(h('span.tap-ring'));
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + Math.random() * 0.6;
        const d = 18 + Math.random() * 16;
        host.append(h('span.tap-spark', { class: i % 2 ? 'teal' : '', style: { '--dx': `${Math.cos(a) * d}px`, '--dy': `${Math.sin(a) * d}px` } as unknown as CSSStyleDeclaration }));
      }
    }
    stageEl().append(host);
    setTimeout(() => host.remove(), 650);
  }, { passive: true });
}

/**
 * UI skin slots. Each id is a 9-slice PNG in the registry. When delivered, its URL becomes a CSS
 * variable and the html element gets a class, which swaps the CSS-drawn frame for the art.
 */
export const SKIN_SLOTS = {
  'ui.skin.panel': 'panel',
  'ui.skin.button': 'button',
  'ui.skin.button_primary': 'button-primary',
  'ui.skin.nav_tile': 'nav-tile',
  'ui.skin.topbar': 'topbar',
  'ui.skin.unit_frame': 'unit-frame',
  'ui.skin.modal': 'modal',
  'ui.skin.loading_bar': 'loading-bar',
  'ui.map.plate': 'map-plate',
} as const;

export function applySkin() {
  const root = document.documentElement;
  for (const [id, name] of Object.entries(SKIN_SLOTS)) {
    const url = assets.url(id);
    if (!url) continue;
    const probe = new Image();
    probe.onload = () => { root.style.setProperty(`--skin-${name}`, `url("${url}")`); root.classList.add(`skin-${name}`); };
    probe.onerror = () => assets.markBroken(id);
    probe.src = url;
  }
}

/** Android back button and full screen when running as the installed app. */
export async function initNativeShell(navigateBack: () => void) {
  const cap = (globalThis as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
  if (!cap?.isNativePlatform?.()) return;
  try {
    const [{ App }, { StatusBar }] = await Promise.all([import('@capacitor/app'), import('@capacitor/status-bar')]);
    void StatusBar.hide().catch(() => {});
    void App.addListener('backButton', () => {
      const route = location.hash.replace(/^#\/?/, '').split('/')[0];
      if (document.querySelector('.modal-backdrop')) { document.querySelector<HTMLElement>('.modal-backdrop')!.click(); return; }
      if (!route || route === 'title' || route === 'menu') void App.minimizeApp();
      else navigateBack();
    });
  } catch (err) {
    console.warn('[native] shell setup failed', err);
  }
}
