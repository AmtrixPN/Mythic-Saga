# Art direction

Owner: ChatGPT. Approver: Zane. This document is a starting point from Claude's technical side; ChatGPT should expand the style sections.

## Updated portrait UI and character direction (Zane, 2026-12-22)
See [Home and combat mockups](MOBILE_UI_VISUAL_DIRECTION.md). Use crisp deep navy and gold, bright blue crystal accents and rich saturated elemental colour, not a faded teal wash. Mouthless anime faces, individualized eyes, hair, clothing, weapon silhouettes and poses; hard cel shadows, clear dark outlines, bright highlights. Keep HD art and pixel combat sprites consistent with the same character. T1 should leave room to grow through T8. Three principal Home actions and compact persistent navigation; separate scene art, UI frames, real text and hit targets and preserve aspect ratios on portrait devices. The two concept PNGs are not production textures.

## Overall style
- Detailed fantasy **pixel art** for everything shown in combat and menus (sprites, portraits, icons, backgrounds, effects).
- **High-detail illustrations** for splash art (hero detail, summon reveals, evolution screens).
- Premium fantasy mobile-game feel: deep navy and teal panels, antique gold trim, emerald magic glow.
- Original designs only. Inspired by the progression and evolution feel of classic hero collectors, never copying their characters, logos or art.

## Pixel-art battlefield (Zane, 2026-12-22)
**Owner direction update, 2026-12-22:** Zane preferred a detailed classic fantasy pixel-art battlefield rather than a smooth painted floor. ALL future `bg.battle.*` should be original crisp pixel scenery with rich terrain clusters, small grass/stone/dirt details and calm walkable space. Keep 1080×1440 opaque export, 270×360 working grid enlarged 4× nearest-neighbour; top 28% scenery, lower ground darker for existing runtime fade. HD royal UI and painted menu halls stay unchanged. Claude: disable canvas image smoothing for pixel-art battle backgrounds and test 130%→100% transform; preserve the existing smooth zoom animation itself.

## Royal interface contrast (Zane, 2026-12-22)
- Characters may stay stylized and cartoon/anime-like; menu and navigation hardware must look regal, mature and finely engraved, not cartoon-like. Dark teal crystal enamel, faded translucent shards, chains and arcane sigils, fine royal L-shaped corner accents and beveled antique gold. Keep the middle calm, contrast high, shapes original, and text drawn by the game.
- Compact nav uses pointed Back bars, clipped-corner square and circular controls: 32–40px visible height with at least 44×44px hit areas. Match large controls but avoid excessive details.
- Cormorant Garamond Bold is an optional, separately licensed elegant serif for titles and short labels. Preserve original Mythic Saga Display and body/numeric typography for readability. See [royal kit](previews/phase10a_royal_kit.jpg) and [compact controls](previews/phase10a_compact_controls.jpg).

## Scene cohesion rule (Zane, 2026-12-21)
Every screen must read as one finished picture. Backgrounds, banners, frames and icons for a screen share the light direction, palette, line weight and shading of the splash art, and leave calm space where the UI sits. Never deliver a set of images that only look right on their own.

## Splash illustration standard (owner-approved 2026-12-21)
Face focus: keep the face in the top fifth of the canvas and record its position as `focus` {x, y} (percent) in ASSET_REGISTRY.json. The main menu crops splash art to the face and upper body.
- Original fantasy anime character illustrations: strong, clean dark ink contours with varied line weight; clear internal linework articulating armour, clothing folds and silhouette.
- Stylized hard-edged/angular cel shading, deeper colored shadows and saturated elemental accents; bright local highlights around magical weapons and effects.
- Reduce realistic gritty surface textures and soft painterly lighting; preserve face, hairstyle, equipment and silhouette across splash art, portraits, pixel sprites and evolutions.
- Tier 1 remains visually modest; save increasing armour, weapons, companions and effects for later evolutions. Full figure and props visible on transparent canvas. Keep the art original.
- Approved style reference: revised Brann T1 splash at `public/assets/heroes/brann/splash/t1.png`. This rendering style applies to all future character splash art; pixel sprites/portraits retain their existing crisp pixel style.

## Technical rules
- PNG, lowercase filenames, no spaces. Transparent backgrounds unless the request says opaque.
- Pixel art: hard edges, no blurry anti-aliasing, no smoothing on resize. The game scales by whole multiples with nearest-neighbour.
- Use a 1 px dark outline on sprites and icons so they read on busy backgrounds.
- Light source from the top-left.
- Heroes face **right** (they stand on the left). Enemies and bosses face **left**.
- Sprite sheets: one horizontal row per animation, identical frame size, feet on the same baseline in every frame, some empty margin for effects.

## Standard sizes
| Asset | Size | Notes |
| --- | --- | --- |
| Hero combat frame, tiers 1-5 | 96×96 | idle 4 frames, attack 6 frames |
| Hero combat frame, tiers 6-8 | 128×128 | grander forms |
| Companion frame | 96×64 (wolf), 112×112 (stag) | separate from the hero sprite |
| Enemy frame | 96×96 | idle 4 frames |
| Boss frame | 192×192 | idle 4, attack 6 |
| Hero portrait | 96×96 | head and shoulders, transparent |
| Splash art | 1024×1536 | illustration, transparent |
| Battle background | 1080×1440 (270×360 native ×4) | opaque, rich pixel art; scenery in the top 28%, detailed but unobstructed terrain below |
| Menu background | 640×360 | opaque; key content in the centre 360×360 for phones |
| Icon | 32×32 | currencies, elements, items |
| VFX | per request | horizontal sheets |
| UI 9-slice frames | 48×48 (16 px corners), 48×24 (8 px corners) | |

## File layout
```
public/assets/
  heroes/<heroId>/sprites/t<N>_idle.png, t<N>_attack.png
  heroes/<heroId>/portraits/t<N>.png
  heroes/<heroId>/splash/t<N>.png
  heroes/<heroId>/companions/<companionId>_idle.png
  enemies/<enemyId>/idle.png
  bosses/<bossId>/idle.png, attack.png
  backgrounds/<name>.png
  abilities/<owner>/<effect>.png   (VFX)
  icons/<group>_<name>.png
  ui/<name>.png
```
Asset ids follow the same pattern (`hero.aurelle.t3.idle`, `enemy.moss_slime.idle`, `icon.element.fire`). The full list is `docs/ASSET_REGISTRY.json`.

## Palettes
| Use | Colours |
| --- | --- |
| UI panels | navy #0b1420, panel #101c2a, gold #c9a54a, highlight #f3d98a |
| Magic glow | emerald #2f9a6a, spirit green #7dffb0 |
| Fire / Water / Earth | #e8572a / #3b8fd9 / #5fae4a |
| Thunder / Light / Dark | #e8c93a / #f3ecc4 / #8a52c9 |

### Amtrix the Unchained (signature, owner-only)
Blonde hair #f2cf63, blue eyes, dark teal robe #1d5552, forest green #2f6b3a, antique gold #c9a54a, shadow-summon glow #58e0c8 with black wisps. Enchanted chains and an ancient summoning grimoire; two original spectral shadow wolves at higher tiers. Must stay recognisable across all 8 tiers.

### Aurelle (public Earth unit, redesigned 2026-12-21)
Flower druid summoner so she does not resemble Amtrix: chestnut braid #8a5a33 with a wildflower crown, cream robe #e8e0c4, leaf green #4f8f3a, blossom pink #e58fb0. Companions: Thornfang (moss fox spirit, T6) and Bramblehorn (flower-stag spirit, T7+). No blonde hair, teal hood or chains. Per-tier briefs: `data/heroes/aurelle.json` → `tiers[].visual`.

### The other 98 units
See [UNIT_ROSTER.md](UNIT_ROSTER.md) for each unit's look, palette and evolution path.

## Placeholders
Until art arrives the game draws small procedural pixel figures in each hero's palette. They are only stand-ins for layout and readability.
