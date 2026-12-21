# Art direction

Owner: ChatGPT. Approver: Zane. This document is a starting point from Claude's technical side; ChatGPT should expand the style sections.

## Overall style
- Detailed fantasy **pixel art** for everything shown in combat and menus (sprites, portraits, icons, backgrounds, effects).
- **High-detail illustrations** for splash art (hero detail, summon reveals, evolution screens).
- Premium fantasy mobile-game feel: deep navy and teal panels, antique gold trim, emerald magic glow.
- Original designs only. Inspired by the progression and evolution feel of classic hero collectors, never copying their characters, logos or art.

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
| Battle / menu background | 640×360 | opaque; key content in the centre 360×360 for phones |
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

### Aurelle (first hero)
Blonde hair #f2cf63, dark teal robe #1d5552, forest green #2f6b3a, antique gold #c9a54a, chain glow #7dffb0, skin #f1c9a5.
Must stay recognisable across all 8 tiers: blonde hair, teal-and-green hooded robe, glowing green chains, the summoning book growing into an ancient grimoire. Companions appear from tier 6 (Thornfang) and tier 7 (Bramblehorn). Per-tier briefs are in `data/heroes/aurelle.json` → `tiers[].visual`.

## Placeholders
Until art arrives the game draws small procedural pixel figures in each hero's palette. They are only stand-ins for layout and readability.
