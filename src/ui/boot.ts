import { stageEl, toStage } from './stage';
import { game } from '../core/game';
import { assetIds, assets } from '../assets/registry';
import { content } from '../data/content';
import { ELEMENT_COLORS } from '../assets/placeholder';
import { sigilEl } from './components/common';
import { spriteEl } from '../assets/sprite';
import { applyKit } from './kit-art';
import { logoEl } from './screens/title';
import { h, sleep } from './dom';

/**
 * Presentation layer that every screen shares: the boot loading screen, the tap sparkle and the
 * UI skin. All three read art from the registry, so ChatGPT can replace the CSS placeholders by
 * delivering files (see docs/ASSET_REQUESTS.md, batch 3) without code changes.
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
 * Boot loading screen: a full-bleed HD splash card on the unit's element colour with a faded sigil,
 * a slanted name banner with stars, a framed progress bar with a two-decimal percentage, and a tips
 * panel the player can page through. Preloads every delivered image, then fades out.
 */
export async function showLoadingScreen(): Promise<void> {
  const fill = h('div.load-fill');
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
  const stars = hero ? Math.min(8, Math.max(3, hero.tiers.length)) : 0;
  // ChatGPT's loading card pieces (P5): name banner, star and tip panel. CSS falls back to drawn frames without them.
  const starArt = assets.url('ui.loading.star');
  const bannerArt = assets.url('ui.loading.name_banner');
  const tipArt = assets.url('ui.loading.tip_panel');
  const artVars: Record<string, string> = {};
  if (starArt) artVars['--l-star'] = `url("${starArt}")`;
  if (bannerArt) artVars['--l-banner'] = `url("${bannerArt}")`;
  if (tipArt) artVars['--l-tips'] = `url("${tipArt}")`;
  const el = h('div.loading-screen.v2', { role: 'progressbar', 'aria-label': 'Loading', class: [bannerArt ? 'art-banner' : '', tipArt ? 'art-tips' : ''].join(' '), style: { '--el': color, ...artVars } as unknown as CSSStyleDeclaration },
    h('div.load-backdrop'),
    sigilEl('load-sigil'),
    hero ? h('div.load-art', null, spriteEl(assetIds.heroSplash(hero.id, 1), { kind: 'splash', heroId: hero.id, tier: 1 }, { height: 560, className: 'splash', alt: hero.name })) : null,
    h('div.load-logo', null, logoEl(64)),
    hero ? h('div.load-name', null,
      h('div.ln-stars', { 'aria-label': `Tier 1 of ${stars}` }, ...(starArt
        ? Array.from({ length: stars }, (_, i) => h('span.ln-star', { class: i === 0 ? 'on' : 'off' }))
        : [h('span.on', null, '★'), h('span.off', null, '★'.repeat(stars - 1))])),
      h('div.ln-name', null, hero.name),
      h('div.ln-title', null, hero.epithet ?? '')) : null,
    h('div.load-bottom', null,
      h('div.load-tips', null,
        h('button.tip-arrow', { 'aria-label': 'Previous tip', onclick: () => showTip(-1) }, '‹'),
        h('div.tip-body', null, h('span.tip-label', null, 'Tip'), tipText),
        h('button.tip-arrow', { 'aria-label': 'Next tip', onclick: () => showTip(1) }, '›')),
      h('div.load-bar', null, fill, h('div.load-frame')),
      h('div.load-row', null, h('span.load-text', null, 'Loading…'), pct)));
  stageEl().append(el);
  const cycle = setInterval(() => showTip(1), 4200);

  // Preload only what the first screens need (UI kit, icons, title and menu art). Splash tiers, maps, intro
  // slides and backgrounds load when their screen opens: preloading all ~70 MB made phones (and the web copy
  // inside the Claude app) stutter while dozens of 1080x1920 images decoded at once.
  const FIRST = new Set(['bg.title_hd', 'bg.menu', 'ui.logo', 'ui.sigil']);
  const urls = [...new Set(assets.all()
    .filter((a) => FIRST.has(a.id) || (a.category === 'ui' && !a.id.startsWith('ui.cutin.')) || a.category === 'icon')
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
 * UI skin slots. Each id is a 9-slice PNG in the registry. When delivered, its URL becomes a CSS
 * variable and the html element gets a class, which swaps the CSS-drawn frame for the art.
 */
export const SKIN_SLOTS = {
  // HD ornate UI kit (ChatGPT batch 6, P1). The older pixel-art skins (ui.skin.*) are out of style
  // since 0.3.7 (menus are HD only) and are no longer applied; their files stay in the repo.
  // Buttons, panels, dialogs and titles come from the teal and gold kit (kit-art.ts) since 2026-12-22.
  'ui.button.round': 'round',
  'ui.button.round_pressed': 'round-p',
  'ui.frame.panel': 'f-panel',
  'ui.frame.ribbon': 'f-ribbon',
  'ui.frame.card': 'f-card',
  'ui.frame.item_slot': 'f-slot',
  'ui.bar.frame': 'f-bar',
  'ui.menu.unit_card': 'm-card',
  // Batch 8 (Zane's sketch): matching header, team frame, quest frame, dock buttons and currency capsule.
  'ui.menu.header': 'm-header',
  'ui.menu.team_frame': 'm-team',
  'ui.menu.quest_frame': 'm-quest',
  'ui.menu.dock_button': 'm-dockbtn',
  'ui.menu.dock_button_main': 'm-dockbtn-main',
  'ui.menu.capsule': 'm-capsule',
  'ui.map.plate': 'map-plate',
  'ui.loading.name_banner': 'name-banner',
} as const;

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

export function applySkin() {
  applyKit();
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
