# Mythic Saga — portrait Home and battle visual direction

Owner: Zane · Art direction: ChatGPT · 2026-12-22 (Toronto)

These are original illustrative **design mockups**, not runtime screenshots or registered game-ready textures. Zane liked the portrait heroic crystal kingdom home direction and requested the two large Units and Evolve buttons removed. This is the direction to develop across all screens. Preserve working gameplay, existing approved artwork and the current roster.

## Visual references

### Home
![Revised portrait home](previews/mobile_home_revised.png)

### Combat
![Pixel combat concept](previews/mobile_battle_concept.png)

## Claude: implementation notes

### Portrait home
- Use the current portrait stage as the foundation. Keep the top profile/level/XP/stamina on the left and gold/gem wallet on the right. Live data and plus icons, not the sample values or name.
- The main artwork: deep blue floating crystal kingdom, large original anime hero with a strong dark contour, bright saturated elemental magic, deep hard shadows, and sharp gold highlights. Keep the hero face and silhouette visible. The hero can be the selected/featured home unit.
- Exactly **three** prominent action tiles: **Summon / Quest / Shop** in one row immediately above the bottom dock. No large Units or Evolve tiles anywhere on Home.
- Fixed bottom navigation: **Home / Units / Enhance / Evolve / Inventory / Menu**. Highlight the active tab. Reuse current route handlers; if a destination is not yet implemented, use an honest disabled/coming-soon state. Do not invent purchase or progression logic.
- Keep side utilities compact: Inbox, Rewards, Notices, Events. Show badges only when the underlying state requires one. Hide unavailable utilities until implemented, rather than adding fake data. Avoid blocking the featured hero.
- Mockup coordinates (approximate normalized fractions): header y=0–0.09; logo y=0.09–0.22; hero and scene y=0.22–0.74; three-tile row y=0.74–0.86; bottom dock y=0.89–1.00. Side utility strip x=0.85–0.99. These are visual anchors, not rigid screen pixel positions.

### Responsive layering / hit areas
- Target common portrait phones (360×640, 390×844, 412×892 CSS px); also check tall and short screens, 800×1280 tablets and wide desktop letterboxing. Keep the existing 420-wide portrait stage if helpful. Fit the art without distortion: preserve aspect ratio, center/crop or extend only background art. Do not stretch artwork or UI labels non-uniformly.
- Respect safe-area insets. Keep the header, three-action row, and dock anchored with responsive layout. Give each accessible button at least a 44×44 CSS px hit area, adequate gaps and keyboard/focus/pressed states.
- A short-term visual prototype can place semantically labelled transparent HTML buttons over the **static** mockup's tiles, provided the exact image transform (including scale/letterbox offsets) is also applied to hit areas. Never stretch the image independently of the hit areas. This is a prototype only: baked profile/HP/currency values and artwork labels cannot update.
- Production: split the scene backdrop, hero/element FX, logo, frames and icons into separate clean source assets; keep text, currencies, experience and stamina values as DOM elements. Reuse integrated kit components and registered textures where feasible; request any new clean layers through the asset registry. Do not ship a flat screenshot as the UI. Keep the art layer pointer-events-free and make the overlay buttons the true interactive surfaces.

### Combat
- Retain the existing turn-based rules, waves, party-size limit, turn handling, selection, target, skill/Burst, auto and speed controls. The screenshot is illustrative; any shown names, cards, enemy or numbers are examples, not gameplay data. Use the actual registered hero IDs and the current five-slot team; don't change roster or team size to match a visual mockup.
- Pixel-art only for the combat scene: readable square pixels, detailed background terrain, original character silhouettes with hair, clothing and weapons visibly attached; hard-alpha sprite frames, no resampling blur. Keep the existing 270×360 native battle background grid enlarged 4× to 1080×1440, preserve 130%→100% opening zoom and disable smoothing on pixel layers. Preserve hero/right and enemy/left facing direction.
- Give the battlefield the majority of screen height, with a thin top wave/turn and enemy status HUD. Make enemy targeting and HP readable. Keep space between formations so attacks have room to animate.
- Below the action, use compact navy-and-gold panels, bright green health fills and distinct skill/Burst meter colours. Reflow to match actual party size, showing the owning unit's actual HP and max HP, selection, cooldown/readiness and status. Keep the enemy stats and player stats distinguishable (crimson vs blue/gold, not colour alone). Keep buttons labelled and controls visible without scrolling during battle.
- Animation direction: other living units keep their distinct rhythmic idles; attack sequence is anticipation/crouch → dash → clear pixel slash arc and impact sparks → hit-stop/recoil → retreat → recover to idle. Damage number and health update tied to the existing contact frame; no new gameplay logic. Elemental effects should be bright and local, briefly visible without hiding nearby combatants. Preserve original Brann pilot direction.
- Use actual layered sprites and VFX from the registry. The full combat mockup is a visual layout reference only, not an enemy design, animation sheet, or new asset request.

## Shared visual rule
HD menus: crisp navy and gold, vivid blue crystal accents, restrained fine text shadows, bright saturated highlights and deep dark shadows; no washed-out teal tint. Original mouthless anime faces, individually shaped eyes, hairstyles, apparel, weapons and poses; distinct T1 silhouettes that can grow through T8. Combat: original pixel bodies and effects that clearly correspond to the hero's HD appearance. Apply the style across Units, Enhance, Evolve, Summon, Quest, Shop and inventory screens over time; keep all registered mechanics and approved assets intact.

## Acceptance checks
- Home has exactly three large actions; Units and Evolve live in the dock.
- Navigation remains functional at the tested small/tall phone and tablet sizes, with no clipping or distortion.
- Actual player data displays correctly; selected tabs, combat HP/fill, target, action eligibility and speed state reflect real state.
- Pixel sprites and effects remain crisp and attacks readable, with idle loops between actions.
- Zane reviews the new visual direction in a running build before any wider overhaul. Claude registers missing clean assets; ChatGPT supplies them on art-only PRs.
