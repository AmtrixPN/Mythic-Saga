import { stageEl, toStage } from './stage';
import { game } from '../core/game';
import { assetIds, assets } from '../assets/registry';
import { content } from '../data/content';
import { ELEMENT_COLORS } from '../assets/placeholder';
import { compactButton, namePlate } from './components/kit';
import { spriteEl } from '../assets/sprite';
import { logoEl } from './screens/title';
import { h, sleep } from './dom';

/**
 * Presentation layer that every screen shares: the boot loading screen, the tap sparkle and
 * the fonts. All of them read art from the registry.
 */

export const TIPS = [
  'Matching an enemy\'s weak element deals 50% more damage. Fire beats Earth, Earth beats Thunder, Thunder beats Water, Water beats Fire. Light and Dark beat each other.',
  'Each unit can be revived once per mission. Carry Phoenix Feathers for the hard camps.',
  'Battle items never use up a unit\'s turn. Heal first, then attack.',
  'Equip up to two boosters before you depart: more gold, more XP, or stronger attacks.',
  'Energy refills over time and fully when your summoner levels up.',
  'Clearing a camp opens the next one on the map. Boss camps guard each region.',
  'Turn on auto-repeat in mission prep to farm a camp while you relax.',
  'Fill the Saga gauge to unleash a unit\'s Burst. Saga Embers fill it instantly.',
  'Producers in your village keep working while you are away.',
  'Upgrade the Town Hall to raise every other building\'s level cap.',
  'Units of the matching element bring back 50% more from expeditions.',
  'Evolve units to unlock companions, new skills and a new look.',
  'Craft gear at the Blacksmith, then equip it from a unit\'s page.',
  'Your leader\'s skill helps the whole team. Pick the crown wisely.',
];

/** A random unit whose HD splash has been delivered, for the loading card. */
function loadingHero() {
  const ready = [...content.heroes.values()].filter((hd) => assets.url(assetIds.heroSplash(hd.id, 1)));
  return ready.length ? ready[Math.floor(Math.random() * ready.length)] : undefined;
}

/**
 * Boot loading screen: a full-bleed HD splash card on the unit's element colour 
 * a name plate, a tips panel the player can page through and a thin progress bar. Preloads every delivered image, then fades out.
 */
export async function showLoadingScreen(): Promise<void> {
  const fill = h('div.fill');
  const pct = h('span.load-pct', null, '0.00%');
  const hero = loadingHero();
  const color = hero ? ELEMENT_COLORS[hero.element] : '#58e0c8';
  let tipAt = Math.floor(Math.random() * TIPS.length);
  const tipText = h('p.load-tip', null, TIPS[tipAt]);
  const showTip = (d: number) => {
    tipAt = (tipAt + d + TIPS.length) % TIPS.length;
    tipText.classList.remove('swap'); void tipText.offsetWidth; tipText.classList.add('swap');
    tipText.textContent = TIPS[tipAt];
  };
  const tipBtn = (d: -1 | 1) => compactButton('square', d < 0 ? '‹' : '›', d < 0 ? 'Previous tip' : 'Next tip', () => showTip(d));
  const el = h('div.loading-screen.ld', { role: 'progressbar', 'aria-label': 'Loading', style: { '--el': color } as unknown as CSSStyleDeclaration },
    hero ? h('div.ld-art', null, spriteEl(assetIds.heroSplash(hero.id, 1), { kind: 'splash', heroId: hero.id, tier: 1 }, { height: 560, className: 'splash', alt: hero.name })) : null,
    h('div.ld-logo', null, logoEl(84)),
    h('div.ld-foot', null,
      hero ? namePlate(hero.name, hero.element) : null,
      h('div.panel.ld-tips', null, tipBtn(-1), tipText, tipBtn(1)),
      h('div.bar.xp.ld-bar', null, fill),
      h('div.ld-row', null, h('span', null, 'Loading'), pct)));
  stageEl().append(el);
  const cycle = setInterval(() => showTip(1), 4200);

  // Preload only what the first screens need (UI kit, icons, title and menu art). Splash tiers, maps, intro
  // slides and backgrounds load when their screen opens: preloading all ~70 MB made phones (and the web copy
  // inside the Claude app) stutter while dozens of 1080x1920 images decoded at once.
  const FIRST = new Set(['bg.title_hd', assets.url('bg.menu_hall') ? 'bg.menu_hall' : 'bg.expedition_hall', 'ui.logo', 'ui.sigil']);
  const urls = [...new Set(assets.all()
    .filter((a) => FIRST.has(a.id) || a.id.startsWith('ui.kit.') || a.id.startsWith('ui.modepill.') || a.category === 'icon')
    .map((a) => assets.url(a.id)).filter((u): u is string => !!u))];
  let done = 0;
  let shown = 0;
  const set = (v: number) => { shown = Math.max(shown, v); fill.style.width = `${shown}%`; pct.textContent = `${shown.toFixed(2)}%`; };
  const load = (u: string) => new Promise<void>((resolve) => {
    const img = new Image();
    img.onload = img.onerror = () => { done++; set((done / Math.max(1, urls.length)) * 96); resolve(); };
    img.src = u;
  });
  const minimum = sleep(1800);
  // Wait for the bundled fonts too, so text never reflows after the loader fades.
  await Promise.race([Promise.all([...urls.map(load), document.fonts?.ready]), sleep(6000)]);
  // Count up to 100% so the bar never jumps when there is little to load.
  const from = shown;
  for (let i = 1; i <= 12; i++) { set(from + ((100 - from) * i) / 12); await sleep(28); }
  await minimum;
  clearInterval(cycle);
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
 * Custom display font (ChatGPT's Mythic Saga Display, registry id font.display). Loaded through the
 * registry like any art; until it arrives (or if it fails) the --font-display stack falls back to Cinzel.
 */
export function loadDisplayFont() {
  if (typeof FontFace === 'undefined') return;
  // font.royal: titles, short labels, names (docs/ROYAL_UI_TYPOGRAPHY.md). font.display: its fallback.
  // font.numbers (Batch 8): currencies, stats, HP, timers.
  // Cormorant's digits are old-style (a 1 reads as an I), so its range leaves 0-9 out and the numbers font
  // draws them. It is also small on its em, so sizeAdjust brings it level with the other faces.
  const royal = { weight: '100 900', sizeAdjust: '118%', unicodeRange: 'U+20-2F, U+3A-24F, U+2010-205E, U+20A0-20BF, U+2212' };
  for (const [id, family, cls, extra] of [['font.royal', 'Cormorant Garamond', 'font-royal', royal], ['font.display', 'Mythic Saga Display', 'font-mythic', {}], ['font.numbers', 'Mythic Saga Numbers', 'font-numbers', {}]] as const) {
    const url = assets.url(id);
    if (!url) continue;
    new FontFace(family, `url("${url}") format("woff")`, { display: 'swap', ...extra } as FontFaceDescriptors).load()
      .then((f) => { document.fonts.add(f); document.documentElement.classList.add(cls); })
      .catch(() => assets.markBroken(id));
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
