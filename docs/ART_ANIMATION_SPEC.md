# Art and animation spec ("the config")

Owner of all art and animation: ChatGPT. Written by Claude as art director, 2026-12-21. Approver: Zane.
- Work order: [CHATGPT_PRIORITIES.md](CHATGPT_PRIORITIES.md). **Do the UI and menu scenes first. Characters are low priority right now.**
- Timings, anchors and easings the engine reads: [ANIMATION_CONFIG.json](ANIMATION_CONFIG.json).
- Every file you deliver has an entry in [ASSET_REGISTRY.json](ASSET_REGISTRY.json) and a request in [ASSET_REQUESTS.md](ASSET_REQUESTS.md). Batch 6 starts at AR-203.

This spec is binding. **MUST** and **MUST NOT** are hard rules: a delivery that breaks one is rejected and redone. "Should" is strong advice. Where this file and [ART_DIRECTION.md](ART_DIRECTION.md) disagree, this file wins (it is newer and carries Zane's latest direction). Paths below are under `public/`; registry `path` values leave out `public/`.

---

## 0. Hard rules (read before anything else)

### 0.1 HD and pixel art are strictly separated (Zane, 2026-12-21)
Mythic Saga uses two rendering modes. Each screen uses ONE mode for its art. They never mix on a screen.

| Mode | MUST be used for | Look |
| --- | --- | --- |
| **HD painted** (crisp, high resolution) | Title and intro, main menu, loading screens, quest map and world map, mission prep, team and unit screens, summon, forge, every button, frame, panel, banner, ribbon, bar frame and menu icon, item and booster icons, the Saga Burst cut-in, BATTLE START banner, DOWN stamp, the faded sigil, all splash art | Clean bold fantasy-anime illustration: crisp edges, ink contours, hard cel shading, soft cast shadows, rim light, ornate gold trims, glows and highlight sweeps. Painted at 3× the size it is shown. |
| **Pixel art** | ONLY (1) battle sprites of heroes, companions, enemies and bosses on the battlefield, the battlefield backgrounds and battle VFX, and (2) the village / kingdom view (village background, buildings, village props) | Crisp pixels, 1 px dark outline, no anti-aliasing, scaled by whole multiples with nearest-neighbour only. |

Rules:
1. Menu and UI art MUST NOT be pixel art. No pixel fonts, pixel frames or pixel icons on any menu screen.
2. Pixel art MUST NOT appear outside the battlefield and the village / kingdom view.
3. The same character MUST NOT appear as both a pixel sprite and an HD illustration on one screen. On menu screens a unit is always an HD splash crop. On the battlefield a unit is always its pixel sprite (and its pixel portrait on its command card). The Saga Burst cut-in is a full-screen takeover with an opaque background that hides the battlefield, so it counts as its own screen and uses HD splash art.
4. The battle screen's UI layer (command cards, item bar, bars, log bar, banners, stamps) is HD painted UI framing pixel content. These frames MUST NOT be pixel art.
5. Existing pixel-art menu assets (`ui.skin.*` nine-slices, `icon.nav.*`, `ui.mode.*`, `bg.title`, `bg.loading`, `bg.hub`, `bg.main_menu`) are out of style. They get HD replacements listed in CHATGPT_PRIORITIES.md (for example `bg.title_hd` replaces `bg.title`). Do not edit or delete the old files.

### 0.2 Originality
Zane's reference is another commercial hero collector. It shows only the mood he likes: vivid element-coloured splash art, loading cards with tips, a detailed pixel-art battlefield with small sprites, big ultimate cut-ins, gold-trimmed frames, outlined bold text, faded magic circles. You MUST NOT copy its characters, names, logos, frame shapes, ornaments, fonts, icons, layouts or text. Every shape MUST be designed fresh for Mythic Saga.

### 0.3 The game's own twist (show it in world and menu art)
Battles feel like a classic turn-based hero collector, but Mythic Saga adds its own layer: the player builds a **village that grows into a kingdom**. The kingdom earns **kingdom points** and advances through civilisation eras (frontier camp, walled village, market town, castle city, royal capital). From the kingdom the player marches out across a **bigger world map** to clear **orc war camps** region by region. World, menu and map art MUST tell this story: a growing human kingdom with teal-and-gold banners pushing back a rough orc frontier.

### 0.4 Scene cohesion (Zane)
Every screen MUST read as ONE finished picture, not separate images pasted together. For every asset:
1. Paint it against the whole screen it appears on. Screen layouts are given in this file.
2. Use the shared light direction, palette, line weight and shading (section A).
3. Leave calm, darker, low-detail space exactly where the game draws UI or text.
4. Before delivering, composite it over a 1080×2220 mock of its screen and check it.

### 0.5 Text
The game draws all text (names, numbers, labels, tips, button labels) itself. Art MUST NOT contain text, except the two logo-like marks specified with text: the BATTLE START banner and the DOWN stamp.

---

## A. Global style bible

### A.1 Stage and resolution
The game renders on a 420 px wide portrait stage (760-920 px tall) scaled to the screen, so a 1080×2220 phone shows it at about 2.6×.
- HD art MUST be painted at **about 3× the stage size it is shown at**. Full-screen scenes are 1080×1920 with key content inside the central 1080×1700.
- Pixel art is drawn at 1× stage size and scaled up with nearest-neighbour.

### A.2 Proportions
| Form | Head-to-body | Rules |
| --- | --- | --- |
| Splash art (HD) | 1 : 6.5 to 1 : 7 | 1024×1536 transparent. Face MUST be in the top fifth; record `focus` {x, y} in percent in the registry. 6 % padding; weapons and capes may break it. |
| Battle sprite (pixel) | 1 : 3 chibi-heroic | Head about 22-26 px tall in a 96 px frame. Weapon at least 40 % of body height. |
| Battle portrait (pixel, battle command cards only) | head and shoulders | 96×96, eyes on the 40 % line, looking right. |
| Enemies | 1 : 2 to 1 : 3 | Rounder and chunkier than heroes. |

### A.3 Line weight
- Splash (1024×1536): outer contour 6-8 px, inner lines 2-4 px, hair and fine folds 1.5-2 px. Line colour MUST NOT be pure black: `#1a1020` on warm areas, `#0e1626` on cool areas. Lines thin to 1 px where light hits (top-left edges).
- HD UI (painted at 3×): outer contour 3-4 px, inner bevel lines 1-2 px.
- HD icons at 128×128: outer contour 4 px `#140c18`.
- Pixel art: 1 px outline `#140c18`; selective outlining (darker local colour) allowed on lit edges.

### A.4 Shading and lighting
- Cel shading: 3 tones per material (light, base, shadow), plus a core shadow only in deep folds. Shadow shapes hard-edged and angular, hue-shifted toward purple-blue (`#3a2a5a` at 35-45 % multiply), never grey.
- Key light from the **top-left**, warm `#fff1d2`, about 45°. Weak cool fill from the right.
- One rim light per figure or object on the side away from the key light, in the element glow colour (or gold `#f3d98a` for UI), 2-4 px wide at HD.
- Soft cast shadows are wanted on HD UI: drop shadow under buttons and panels, `#000000` at 45 %, offset 0 × 6 px, blur 12 px (at 3×).
- Speculars only on metal, gems, eyes and liquids: small, sharp, white or element-tinted.
- MUST NOT use photographic textures, grain, or airbrushed shading on characters. Distant background layers may use soft gradients.

### A.5 Element palettes
`base` matches `ELEMENT_COLORS` in `src/assets/placeholder.ts` and MUST be used exactly.

| Element (shown as) | base | light | highlight | shadow | deep | glow |
| --- | --- | --- | --- | --- | --- | --- |
| fire (Fire) | `#e8572a` | `#ff8a4a` | `#ffd27a` | `#a8301c` | `#4a120c` | `#ffb347` |
| water (Water) | `#3b8fd9` | `#6fb8ff` | `#d4f1ff` | `#1f5a9e` | `#0c2444` | `#7fe3ff` |
| earth (Earth) | `#5fae4a` | `#8fd46a` | `#e8f5a0` | `#356b2a` | `#142a12` | `#b6ff7a` |
| thunder (Lightning) | `#e8c93a` | `#ffe36a` | `#fffbe0` | `#a8841c` | `#3a2a5a` | `#fff27a` |
| light (Light Magic) | `#f3ecc4` | `#fffaf0` | `#ffffff` | `#c9a54a` | `#6a5326` | `#fff6c8` |
| dark (Dark Magic) | `#8a52c9` | `#b07fff` | `#e6d4ff` | `#4e2a7e` | `#1c0c30` | `#c86cff` |
| Shadow Summoning (Amtrix only, never public) | `#1d5552` | `#2f8a84` | `#b8fff2` | `#0e2e2c` | `#05100f` | `#58e0c8` |

### A.6 UI palette (every screen)
| Token | Hex | Use |
| --- | --- | --- |
| navy | `#0b1420` | deepest backgrounds, outer shadows |
| panel | `#101c2a` (gradient top `#1d3b4f`) | panel fills |
| teal | `#1d5552` | kingdom banners, secondary buttons |
| gold | `#c9a54a` | trims, borders |
| gold highlight | `#f3d98a` | bevel highlights, highlight sweeps |
| gold shadow | `#7a5a1e` | bevel shadows |
| gold text gradient | `#fff6d6` → `#f3d98a` → `#c97a2a` | the game's title text; painted gold lettering MUST match it |
| emerald / spirit green | `#2f9a6a` / `#7dffb0` | magic glow, selection glow |
| crimson | `#b3262e` (light `#ff5a4a`, deep `#4a0c12`) | danger buttons, DOWN stamp, boss |
| steel grey | `#5a6270` (light `#9fb0c0`, deep `#262b33`) | disabled states |
| text | `#f4f6f8` | body text (drawn by the game) |

### A.7 Kingdom and orc visual language
- **Kingdom:** white-grey stone, teal `#1d5552` banners with a gold open-book-and-chain emblem, gold `#c9a54a` roof finials, warm lit windows, sunrise sky.
- **Orc frontier:** scorched earth `#6a4a2a`, rust leather `#7a3a1e`, bone `#e8dcc0`, crude iron `#4a4e58`, red-black war banners with an original jagged tusk mark, bonfire smoke, purple-grey mountains, stormy sky.
- The frontier gets lighter and greener as regions are cleared; map art SHOULD show the border between the two.

---

## B. Button and UI kit (priority P1)

The first thing to make. Every menu uses it. Buttons MUST be real, solid buttons, never highlighted text. The title screen's old "Tap to continue" text is now a START button drawn with `ui.button.ornate_gold`.

### B.1 Button design rules (every variant and state)
Each button MUST have all of these layers, painted:
1. **Drop shadow** under the body (A.4), kept inside the canvas.
2. **Outer frame:** gold `#c9a54a` rim about 5 px, with a 2 px `#f3d98a` bevel highlight on the top and left, and a 2 px `#7a5a1e` bevel shade on the bottom and right.
3. **Sword-hilt end caps (left and right):** each cap is a fine **sword crossguard**: a short horizontal guard, a wrapped grip stub and a round pommel gem, with the blade implied running inward along the rim. Left and right caps mirror each other. The gem takes the variant's gem colour. Caps MUST sit entirely inside the 60 px side slice zones.
4. **Small sigils:** two tiny engraved runes (original, 14-18 px) etched into the gold rim next to each cap, plus a faint circle sigil watermark in the centre of the fill at 10 % opacity.
5. **Layered fill:** a vertical gradient in the variant colours (B.2), an inner border 2 px lighter than the fill, and an **inner glow** about 8 px along the top inside edge.
6. **Highlight sweep:** a soft diagonal white band (25 % opacity, about 18 % of the width, angled 20°) across the upper half of the fill. Baked into the normal state; the game also animates a moving sweep (`motion.buttonSweep`).
7. **Calm centre:** the middle area between the caps, 30-98 px high, MUST be plain gradient (plus the faint watermark), because the game writes the label there in white with a dark outline.

### B.2 Variants (fills fade top to bottom)
| Variant | Fill top → bottom | Inner glow | Cap gem | Used for |
| --- | --- | --- | --- | --- |
| gold (primary) | `#ffe9a8` → `#e2b552` → `#9c6a1e` | `#fff6d6` | emerald `#2f9a6a` | START, Fight, Confirm, Summon, Evolve |
| teal (secondary) | `#3fa39c` → `#1d5552` → `#0e2e2c` | `#7dffb0` | gold `#f3d98a` | Team, Info, Auto, Back |
| crimson (danger) | `#ff7a6a` → `#b3262e` → `#4a0c12` | `#ffb0a0` | dark gold `#c9a54a` | Retreat, Sell, Delete |

### B.3 States (one file per variant and state)
| State | Rule |
| --- | --- |
| normal | as B.1 |
| pressed | body shifted down 4 px, drop shadow halved, top bevel highlight removed, inner glow at 50 %, fill 8 % darker, sweep removed. Same canvas and slice insets as normal. |
| disabled | the same frame and caps fully desaturated to steel grey (`#9fb0c0` → `#5a6270` → `#262b33`), gems dull grey `#6a707a`, no inner glow, no sweep. |

### B.4 Button files (code already reads these ids)
All 480×128 transparent PNG, painted (`pixelArt: false`), **9-slice with 30 px top/bottom and 60 px left/right insets**. The centre MUST stretch horizontally to 3× its width and vertically to 1.5× without visible repetition or distortion.

| Id | Path |
| --- | --- |
| `ui.button.ornate_gold` | `public/assets/ui/buttons/ornate_gold.png` |
| `ui.button.ornate_gold_pressed` | `public/assets/ui/buttons/ornate_gold_pressed.png` |
| `ui.button.ornate_gold_disabled` | `public/assets/ui/buttons/ornate_gold_disabled.png` |
| `ui.button.ornate_teal` | `public/assets/ui/buttons/ornate_teal.png` |
| `ui.button.ornate_teal_pressed` | `public/assets/ui/buttons/ornate_teal_pressed.png` |
| `ui.button.ornate_teal_disabled` | `public/assets/ui/buttons/ornate_teal_disabled.png` |
| `ui.button.ornate_crimson` | `public/assets/ui/buttons/ornate_crimson.png` |
| `ui.button.ornate_crimson_pressed` | `public/assets/ui/buttons/ornate_crimson_pressed.png` |
| `ui.button.ornate_crimson_disabled` | `public/assets/ui/buttons/ornate_crimson_disabled.png` |

Also in the kit:
| Id | Path | Size | Slice | Use |
| --- | --- | --- | --- | --- |
| `ui.button.round` / `ui.button.round_pressed` | `public/assets/ui/buttons/round.png` / `round_pressed.png` | 144×144 | none | 48 px icon buttons (back, settings, auto, speed): gold rim with two tiny crossguards at 10 and 2 o'clock, teal fill, calm centre for the game's icon |

### B.5 Frames, panels and bars
All transparent, painted, and sharing one corner ornament (a diamond with two leaf curls and a tiny sword tip) and one bevel with the buttons.
| Id | Path | Size | Slice | What it is |
| --- | --- | --- | --- | --- |
| `ui.frame.panel` | `public/assets/ui/frames/panel.png` | 288×288 | 72 | main content panel: fill `#1d3b4f` → `#101c2a` at 92 % opacity, gold rim with bevel, corner ornaments, faint sigil watermark |
| `ui.frame.modal` | `public/assets/ui/frames/modal.png` | 360×360 | 96 | dialog frame: grander corners and a small crest at top centre inside the top slice band |
| `ui.frame.ribbon` | `public/assets/ui/frames/ribbon.png` | 900×150 | 120 | screen title ribbon: teal cloth with folded gold-trimmed tails |
| `ui.frame.card` | `public/assets/ui/frames/card.png` | 600×200 | 60 | battle command card and list row: gold rim; left 200 px is a square portrait window with an inner bevel; centre transparent so the game's element-tinted fill shows |
| `ui.frame.item_slot` | `public/assets/ui/frames/item_slot.png` | 192×192 | 48 | square slot for items and boosters, recessed dark centre |
| `ui.bar.frame` | `public/assets/ui/frames/bar.png` | 600×60 | 30 | thin gold frame for HP, Saga Burst and loading bars; inside transparent; small rune caps at both ends |

### B.6 Faded sigil (`ui.sigil`, code already reads it)
1024×1024 PNG, transparent, **light line art in a single pale gold `#f3d98a`**. The game shows it at 15-25 % opacity and spins it slowly behind the title, the loading screen and the battle lower panel (and behind the BATTLE START banner).
- Original design: an outer ring of 48 ticks; a ring of six element glyphs designed for Mythic Saga (flame, droplet, leaf, bolt, sun, crescent) in small circles; a hexagram of two interlaced triangles; an inner ring of invented runic script (MUST NOT be a real alphabet); an open book with a chain link at the centre (the game's emblem).
- Line weights 4-10 px. Exactly centred and rotationally balanced so it spins without wobble. No fill, no glow baked in.

---

## C. Main menu concept (priority P2)

The menu is built and running (Batch 5). Layout (percent of stage height):
| Band | Content | Art |
| --- | --- | --- |
| 0-12 % | level panel (left), currencies (right) | `ui.menu.top_panel` over `bg.menu` |
| 12-72 % | five tall unit cards side by side, each a zoomed HD bust from the unit's splash (via `focus`) with just the name | `ui.menu.unit_card` over the splash crop |
| 72-86 % | Quest mode pill (swipe: Quest, Expeditions, World Map, Dungeons, Raids) | `ui.modepill.*` (AR-198 to AR-202, requested) |
| 86-100 % | dock: Village, Units, Summon, Forge, Team | `ui.menu.dock` + HD nav icons |

`bg.menu` (AR-197, requested) is **the Gate of Legends**: the kingdom's fortress gate seen from the front at sunrise, towers and teal banners at the left and right edges, a softly glowing teal rune portal in the arch, the middle 60 % calm and slightly darker behind the unit cards. It MUST be HD painted and MUST NOT reuse the summoning circle from the old hub art.

The game animates the menu (banners sway, the portal pulses, gold motes drift up, cards rise in with a 60 ms stagger), so `bg.menu` MUST leave the portal and banners as clear shapes. Optional extra layers if possible: `bg.menu.banner_l`, `bg.menu.banner_r` (transparent cut-outs of the two tower banners).

New menu art:
- `ui.menu.top_panel` 1080×220, transparent: a carved stone-and-gold header plate with two recessed pockets (left 520 px wide for the level panel, right 480 px for currencies) and a small crest at the centre. Calm pocket insides.
- `ui.menu.unit_card` 240×426, transparent centre: tall card frame, gold rim with the kit's corner ornaments, a teal name plate along the bottom 70 px (calm; the game writes the name), an element gem socket top-left (the game places the element icon). The inside MUST be transparent so the splash crop shows.
- `ui.menu.dock` 1080×300, transparent above the bar: dark stone-and-gold dock with five recessed wells (each 200×200), the centre well (Summon) raised and larger.
- HD nav icons, 192×192 transparent, painted, on a calm circular base: `icon.nav.village` (a small walled village with teal roofs), `icon.nav.units` (a sword and a staff crossed over a hero crest), `icon.nav.summon` (a glowing open grimoire with rising light), `icon.nav.forge` (new id, AR-271: anvil, hammer and sparks), `icon.nav.team` (three shields in a row under a banner). These replace the pixel `icon.nav.*`; Claude updates the existing registry entries (size, `pixelArt: false`) before you deliver.

---

## D. Title screen and intro sequence (priority P3)

### D.1 Title key art (`bg.title_hd`, code already reads it)
- 1080×1920, opaque, HD painted, path `public/assets/backgrounds/title_hd.png`. Replaces the pixel `bg.title` on the title screen (the old file stays).
- Scene: the kingdom's capital on a cliff at dawn seen from below, teal-and-gold banners on its towers, a vast faint grimoire-shaped sigil in the sky, and far on the horizon the smoke of orc war camps.
- **Calm zones:** the top 20 % (the logo `ui.logo` sits there) and the bottom 15 % (the START button, `ui.button.ornate_gold`, sits there). Both MUST be low-detail and slightly darker.
- `ui.sigil` spins faintly behind the logo, so the sky behind the logo SHOULD be an even tone.

### D.2 Intro sequence (first launch, skippable)
Four full-screen story slides, 1080×1920, opaque, HD painted, shown as slow pans with captions drawn by the game in the bottom 25 % (keep it darker and calm). They MUST read as one continuous story in one style.
| Id | Path | Scene |
| --- | --- | --- |
| `bg.intro.1` | `public/assets/backgrounds/intro_1.png` | A peaceful frontier village at sunset: wooden houses, a small teal banner, fields. |
| `bg.intro.2` | `public/assets/backgrounds/intro_2.png` | Night: orc war bands with torches pour over the hills toward the village under red-black banners. |
| `bg.intro.3` | `public/assets/backgrounds/intro_3.png` | In a ruined chapel an ancient grimoire opens and casts a teal-gold summoning sigil into the air; silhouettes of legendary heroes appear in the light (silhouettes only, no identifiable units). |
| `bg.intro.4` | `public/assets/backgrounds/intro_4.png` | Dawn: the summoned heroes stand on the village wall (back view, silhouettes), the orcs retreat, and in the distance a castle is sketched in light: the promise of a kingdom. |

Engine timing: `intro` in ANIMATION_CONFIG.json.

---

## E. Quest map, world map and mission prep (priority P4)

### E.1 Quest map (per chapter)
Already requested: `map.chapter.1` (AR-192), `icon.map.camp` (AR-193), `icon.map.camp_boss` (AR-194), `ui.map.plate` (AR-195), `icon.energy` (AR-196). Each camp marker has a name plate and energy cost, and three states: locked, open, cleared. Clearing a camp opens the next one along a road.
New:
- `icon.map.camp_cleared` 144×144: the same camp after victory, orc banners torn down, a teal kingdom banner planted, light smoke only.
- `icon.map.camp_locked` 144×144: the camp darkened and fogged with a small iron padlock sigil.

### E.2 World map (`map.world`)
1080×1920, opaque, HD painted: the realm from high above. Bottom: the player's kingdom (a castle town by a river). Rising up the map: the Whispering Wilds forest, river ruins, a misty marsh, the scorched Orc Frontier with several war camps, and at the top the storm-wrapped mountain fortress of the orc warlord. Each region is a chapter; leave calm patches at (30,84) (66,66) (34,48) (64,30) (46,12) percent for region plates. The border between kingdom green and frontier brown MUST be visible.

### E.3 Mission prep (`bg.prep`)
When the player taps a camp, a panel shows the camp name, energy cost, enemies, team select, items, boosters and an auto-repeat toggle. `bg.prep` 1080×1920, opaque, HD painted: a war-tent interior at dusk, a map table with pins and a lantern on the left, a weapon rack and a kingdom banner on the right. The centre 80 % width × 70 % height MUST be calm and dark (the panel sits there).

---

## F. Loading screens (priority P5)

The loading screen is **built in code** from the HD unit splash (`hero.<id>.t<N>.splash`) on an element-coloured backdrop, with `ui.sigil` spinning behind, a name banner with rarity stars, a tip panel and a progress bar. ChatGPT's loading work is therefore:
1. **Deliver HD splash art for every starter unit** (Brann, Nerissa, Talon, Cassian, Nyx, Aurelle, all at T1 first) meeting I.5 and the crop rule below.
2. **Deliver `ui.sigil`** (B.6).
3. Only after 1 and 2, the optional frame pieces below. The code draws CSS stand-ins until then.

Layout (percent of stage height):
| Band | Content |
| --- | --- |
| 0-60 % | featured unit's splash, cropped from the face to about the knees via `focus`, over the element backdrop (`ui.cutin.<element>` dimmed if delivered, otherwise a CSS gradient) |
| 54-64 % | name banner: unit name (large), epithet (small), rarity stars underneath |
| 68-86 % | tip panel: "Tip" header, divider ornament, 1-3 lines of tip text |
| 90-94 % | progress bar with percent (`ui.bar.frame`) |

**Crop rule (`ui.loading.card_guide`):** splash art MUST have the face in the top fifth (focus y 10-20 %), the weapon or spell crossing the upper half, and nothing important below 75 % of the canvas height.

Optional frame pieces (HD, transparent):
- `ui.loading.name_banner` 900×180: teal banner plate with pointed gold-trimmed ends and a small crest at the left end; calm centre.
- `ui.loading.star` 96×96: one gold eight-point rarity star with a bevel and white sparkle; the game repeats it for 1-8 stars.
- `ui.loading.tip_panel` 960×420, nine-slice 96: deep blue `#16365a` → `#0b1420` panel with a gold frame, kit corner ornaments, a thin divider ornament at 28 % height (the "Tip" header sits above it), faint sigil watermark.

### F.1 The 25 tips (Claude moves them into `data/`)
1. Each quest costs energy. Energy refills over time, so spend it before it caps.
2. Fire beats Earth, Earth beats Lightning, Lightning beats Water, and Water beats Fire.
3. Light Magic and Dark Magic are each strong against the other. Bring both for tough stages.
4. Hitting an enemy's weakness deals bonus damage and shows a gold damage number.
5. Each unit can be revived only once per mission with a Phoenix Feather, so choose your moment.
6. A revived unit comes back with half its HP. Heal it before the next big hit.
7. Herb Tonic heals one unit. Grand Elixir heals the whole team. Save the Elixir for boss waves.
8. A Saga Ember fills half a Saga Burst gauge. Use it to fire a Burst a turn early.
9. The Saga Burst gauge fills when your units deal hits and when they take hits.
10. Swipe up on a unit's card to fire its Saga Burst once the gauge glows.
11. Equip boosters before a run: Golden Charm for gold, Scholar's Seal for XP, War Horn for attack, Iron Ward for defence.
12. Boosters last for the whole run, every wave and the boss included.
13. The first unit in your team is the leader. Its leader skill boosts the whole team.
14. Skills have cooldowns. Check the number on the Skill button before you plan your turn.
15. Tap an enemy to choose your target. Auto-battle picks targets weak to your units.
16. Clear an orc camp on the map to open the road to the next one.
17. Turn on auto-repeat to run a cleared mission again while you manage your kingdom.
18. Producers in your village keep working while you are away. Collect when you return.
19. Upgrade the Town Hall to raise every other building's level cap.
20. Every building you upgrade earns kingdom points. Enough points advance your kingdom to a new era.
21. Send units on expeditions to gather wood, stone, ore and herbs.
22. Units of the matching element bring back 50 % more from an expedition.
23. Each evolution tier adds 10 % to what a unit gathers on expeditions.
24. Evolve units to unlock companions, new skills and a new look.
25. Evolution needs max level, gold and element sigils. Higher tiers also need Saga Crystals and Mythic Cores.

(Tip 20 mentions Kingdom Points, which are planned and not in the game yet.)

---

## G. Battle UI frames and effects (priority P6)

### G.1 Battle screen layout (420 px stage)
| Band | Content | Mode |
| --- | --- | --- |
| top 44 px | HUD: Retreat, stage name, wave, turn, speed, auto | HD UI |
| about 45 % | battlefield: background, sprites, VFX, damage numbers, callouts | pixel art |
| target bar | target name and HP | HD UI |
| lower panel | 2-column grid of command cards (portrait, name, HP bar, Saga Burst gauge, Skill and Burst buttons), item bar under the cards, `ui.sigil` behind | HD UI frames, pixel portraits |
| bottom 36 px | battle log bar | HD UI |
| overlay | BATTLE START banner, Saga Burst cut-in, victory / defeat | HD |

### G.2 BATTLE START banner (`ui.battle.start_banner`)
1024×384, transparent, HD. A horizontal gold-framed plaque (navy inside) with a crossed sword-and-staff crest rising above the centre and gold wing flourishes at both ends. **BATTLE START** in thick gold bevelled capitals (`#fff6d6` → `#f3d98a` → `#c97a2a`) with a 6 px dark-brown outline `#3a1a05`. 24 px clear margin for glow. The game puts `ui.sigil` behind it, scales it in from the centre, holds, then scales it up and fades (`motion.banner`).

### G.3 DOWN stamp (`ui.battle.down_stamp`)
256×128, transparent, HD. A rubber-stamp "DOWN" in thick crimson `#ff5a4a` capitals inside a rough rectangular border, already rotated -12° in the art, with ink-edge breaks. It stamps onto a knocked-out unit's card from 200 % scale.

### G.4 Saga Burst cut-in backgrounds (`ui.cutin.<element>`)
When a unit fires its Saga Burst the game covers the stage for about 1.4 s. Layers, back to front: (1) `ui.cutin.<element>`, (2) speed lines (game), (3) the unit's HD splash sliding across, (4) the ability name in gradient text (game), (5) a white flash (game). Timings: `cutIn` in the config.

Each `ui.cutin.<element>`: 1080×1920, opaque, HD painted, path `public/assets/ui/cutin/<element>.png`.
- A diagonal energy field rising from bottom-left to top-right at about 18° (the speed-line angle). Detail and brightness concentrate in the right third and the top-left corner.
- **Figure safe area:** 15-85 % width, 4-72 % height, mid-value so light and dark costumes both read.
- **Name text safe area:** full-width band at 66-84 % height, value under 35 %, low detail.
- Outer 5 % of every edge: no key detail. No characters, no text.

| Element | Motif (original) | Colours |
| --- | --- | --- |
| fire | a roaring vortex of flame tongues and forge sparks, cracked molten ground bottom-left | `#4a120c` → `#e8572a` → `#ffd27a` |
| water | a towering curling wave with light caustics, bubbles and spray | `#0c2444` → `#3b8fd9` → `#d4f1ff` |
| earth | spiralling vines, petals and floating stones around a glowing seed of light | `#142a12` → `#5fae4a` → `#e8f5a0` |
| thunder | a storm sky split by branching lightning, violet clouds | `#3a2a5a` → `#e8c93a` → `#fffbe0` |
| light | god-rays from a sun-ring of feather shapes, pale gold clouds | `#6a5326` → `#f3ecc4` → `#ffffff` |
| dark | a violet void with a cracked moon, drifting shadow ribbons and stars | `#1c0c30` → `#8a52c9` → `#e6d4ff` |

### G.5 Item and booster icons (HD)
128×128 transparent, painted, 4 px outline, top-left light. Shown at 30-40 stage px, so silhouettes MUST read at 32 px. Battle items have a soft coloured glow behind them; boosters sit on a round gold medallion so they read as a separate family. Ids use the game's `icon.item.<itemId>` format.

| Name | Id | Path | Design |
| --- | --- | --- | --- |
| Herb Tonic | `icon.item.herb_tonic` | `public/assets/icons/item_herb_tonic.png` | small round glass flask with a cork, green tonic with a floating sunleaf; green glow |
| Grand Elixir | `icon.item.grand_elixir` | `public/assets/icons/item_grand_elixir.png` | tall bottle in a gold filigree cage, teal-green liquid, three sparkles; grander than the Tonic |
| Phoenix Feather | `icon.item.phoenix_feather` | `public/assets/icons/item_phoenix_feather.png` | one long gold-and-scarlet feather with flame-tipped edges; warm gold glow |
| Saga Ember | `icon.item.saga_ember` | `public/assets/icons/item_saga_ember.png` | glowing gold-orange ember crystal in a small open bronze locket, sparks rising; orange glow |
| Golden Charm | `icon.item.booster_gold` | `public/assets/icons/item_booster_gold.png` | gold coin charm on a red cord with a four-leaf clover stamp, on a gold medallion |
| Scholar's Seal | `icon.item.booster_xp` | `public/assets/icons/item_booster_xp.png` | blue wax seal with a quill-and-book stamp on a scroll ribbon, on a gold medallion |
| War Horn | `icon.item.booster_might` | `public/assets/icons/item_booster_might.png` | curved bone war horn with bronze bands and a red tassel, on a gold medallion |
| Iron Ward | `icon.item.booster_ward` | `public/assets/icons/item_booster_ward.png` | small round iron shield with a gold rim and a teal rune boss, on a gold medallion |

### G.6 Damage numbers (guidance; the game draws them)
- Display font, weight 900, 2 px dark outline, 2 px drop shadow.
- Colours: normal `#ffffff`; weakness `#ffcf4a` at 120 %; resisted `#9fb0c0` at 90 %; critical `#ff7a3d` at 135 % with "!"; heal `#7dff9a` with "+"; buff `#7fc4ff` ▲; debuff `#ff8a8a` ▼.
- Motion: pops in at 130 %, settles to 100 % in 120 ms, rises 46 px and fades over 1 s (`motion.damageNumber`). Multi-hit numbers stagger 60 ms and offset 10 px.

### G.7 Battlefield backgrounds (pixel art)

**Owner direction update, 2026-12-22:** Zane preferred a detailed classic fantasy pixel-art battlefield rather than a smooth painted floor. ALL future `bg.battle.*` should be original crisp pixel scenery with rich terrain clusters, small grass/stone/dirt details and calm walkable space. Keep 1080×1440 opaque export, 270×360 working grid enlarged 4× nearest-neighbour; top 28% scenery, lower ground darker for existing runtime fade. HD royal UI and painted menu halls stay unchanged. Claude: disable canvas image smoothing for pixel-art battle backgrounds and test 130%→100% transform; preserve the existing smooth zoom animation itself.

1080×1440 portrait, opaque, detailed pixel art (270×360 native grid scaled 4× nearest-neighbour), ids `bg.battle.<name>`, paths `public/assets/backgrounds/battle_<name>.png`. Scenery in the top 28%, open ground below, darker, quieter terrain in the bottom 30% (it fades to dark). The view starts at 130% zoom and pulls out, so keep detail 12% from the edges.
| Band (from top) | Content |
| --- | --- |
| 0-28 % | sky and far scenery, medium detail |
| 28-40 % | horizon at about 36 %; landmarks (ruins, trees, orc tents) at the far left and right only |
| 40-92 % | **stage floor**: calm ground, gentle perspective, 2-3 close values of texture; brightest light pool at the centre (x 0.5, y 0.7) |
| 92-100 % | darker foreground lip (roots, stones) |
- Heroes stand at x 0.12-0.40, enemies at x 0.60-0.88, feet at y 0.58-0.86; a boss at x 0.72, y 0.84. Keep y 0.30-0.55 above each side calm for damage numbers.
- MUST NOT paint shadows where units stand (the game draws them). Top-left sun.

### G.8 Battle VFX (pixel art)
Horizontal strips, transparent, bright core and coloured falloff, look additive (the game may use screen blending). Frame 0 MUST already be bright; peak on frame 1-2; the last 2 frames are thin particles only.
| Type | Id / path | Frame | Frames | fps | Loop | Spawn point | Element looks |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Slash | `vfx.slash.<el>` / `public/assets/abilities/slash/<el>.png` | 128×128 | 6 | 18 | no | target body centre, arc sweeping from the attacker's side | fire flame crescent with embers; water curling wave blade; earth leaf-and-stone arc; thunder zig-zag cut with sparks; light white-gold crescent; dark violet tear with smoke |
| Impact (exists) | `vfx.hit.<el>` / `public/assets/abilities/hit/<el>.png` | 64×64 | 5 | 14 | no | target body centre | star burst + element debris |
| Projectile | `vfx.projectile.<el>` / `public/assets/abilities/projectile/<el>.png` | 64×32 | 4 | 16 | yes in flight | attacker effectAnchor → target centre in 220 ms; points right, mirrored for enemies | fireball, water orb, spinning seed pod, ball lightning, light arrow, shadow bolt |
| Area burst | `vfx.burst.<el>` / `public/assets/abilities/burst/<el>.png` | 256×256 | 10 | 16 | no | centre of the enemy group | big element explosion for Saga Bursts and all-target skills |
| Aura | `vfx.aura.<el>` / `public/assets/abilities/aura/<el>.png` | 96×96 (T6+ 128×128) | 8 | 10 | yes | feet anchor, behind the unit | rising motes and a ground ring; T5+ units only |
| Heal | `vfx.heal` / `public/assets/abilities/common/heal.png` | 96×128 | 10 | 14 | no | feet anchor | green-gold spiral of leaves and plus-sparkles rising |
| Revive | `vfx.revive` / `public/assets/abilities/common/revive.png` | 128×192 | 12 | 14 | no | feet anchor | a golden fire feather descends, opens into a pillar of warm light and a ground ring, sparks rise |
| Buff | `vfx.buff` / `public/assets/abilities/common/buff.png` | 64×96 | 8 | 14 | no | feet anchor | blue-gold upward chevrons and a rising ring |
| Debuff | `vfx.debuff` / `public/assets/abilities/common/debuff.png` | 64×96 | 8 | 14 | no | head top | red-violet downward chevrons and a sinking cracked ring |

---

## H. Village and kingdom (priority P7, pixel art)

The village view stays pixel art (existing `bg.village`, `building.*`) and grows into a kingdom across five eras: 1 frontier camp (tents, palisade, campfire), 2 walled village (wooden houses, stone well, timber wall), 3 market town (stone houses, stalls, a square), 4 castle city (stone walls, towers, a small keep), 5 royal capital (the castle from the title art, banners everywhere). Each era will get its own village background (`bg.village.era<N>`, 640×360 pixel art), requested by Claude once kingdom points are built. For now only:
- `icon.kingdom_points` 128×128 HD (it is shown in menus): a gold crown resting on an open book, a teal gem, small rays.

---

## I. Characters and battle sprite animation (priority P8, low for now)

Exception: HD splash art for the six starter units is needed earlier for loading screens (section F).

### I.1 Tier escalation (all units)
Constant across tiers: face, eye colour, hairstyle and hair colour, primary outfit colour, weapon type, and one signature accessory chosen at T1. A unit MUST be recognisable from silhouette and colours alone at every tier.

| Tier | Stars | Silhouette | Outfit | Weapon | Accessories | Aura |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | ★ | small, simple, vertical | plain cloth or worn leather, 2 colours | basic, no glow | signature accessory only | none; faint element rim light |
| T2 | ★★ | wider stance | one armour piece added | small trim | one charm or pouch | 3-5 motes near the weapon |
| T3 | ★★★ | cape, scarf or tabard adds a trailing shape | matching set begins, first gold trim | element runes, soft edge glow | leader crest | thin weapon glow |
| T4 | ★★★★ | broader shoulders | layered armour, 3 colours + gold | about 15 % larger, runes glow | second accessory | short element trails |
| T5 | ★★★★★ | clear triangular hero silhouette, cape in motion | ornate engraved armour | unique shape | ornament behind head or shoulders | ground aura about 15 % of the figure |
| T6 | ★★★★★★ | larger presence; first companion (separate sprite) | ceremonial armour, element gems | emits the element | 2-3 orbiting shards | aura to the waist |
| T7 | ★★★★★★★ | wings, spectral cloak or great mantle | legendary armour, crystal inlays | largest legendary form | crown, light horns or back sigil ring | full-body aura |
| T8 | ★★★★★★★★ | ascended, biggest silhouette; sprite frame grows to 128 | mythic version of the same outfit | partly made of the element | large original sigil ring behind | aura + ambient particles |

Escalate by adding, never by replacing identity. Companions are always separate sheets. Amtrix keeps his rules in ART_DIRECTION.md and is owner-only.

### I.2 Battle sprite size, facing, anchors (pixel art)
| Item | T1-T5 | T6-T8 |
| --- | --- | --- |
| Frame | 96×96 | 128×128 |
| Facing | right | right |
| Feet anchor | x 40, y 88 (0.42, 0.917) | x 54, y 118 (0.42, 0.922) |
| Body centre | x 40, y 56 | x 54, y 74 |
| Head top | y 26 | y 30 |
- Feet MUST sit on the same pixel row in every frame of every animation (only jump frames leave it, and they return to it).
- 30-40 px free on the right for the weapon swing. No painted ground shadow (the game draws one).
- 16-24 colours per sprite. MUST read at 1×.

### I.3 Animation set (Claude plans the motion; ChatGPT draws the frames)
Ids `hero.<heroId>.t<N>.<anim>`, paths `public/assets/heroes/<heroId>/sprites/t<N>_<anim>.png`, one horizontal row, PNG width = frames × frame width. Frames are 0-based. `hitFrame` = frame on which damage, flashes and impact VFX fire. `effectAnchor` = where the weapon tip is on the hit frame and where VFX spawn (fractions of the frame). `idle` and `attack` already exist; the engine falls back to `idle` for any missing sheet.

| Anim | Frames | fps | Loop | hitFrame | effectAnchor | Frame plan |
| --- | --- | --- | --- | --- | --- | --- |
| idle | 6 (4 allowed) | 8 (6 if 4 frames) | yes | none | none | 0 neutral, 1-2 breathe in (chest up 1 px; hair and cloth lag a frame), 3 top, 4-5 settle |
| move (dash) | 6 | 14 | no | none | none | 0 crouch, 1 push-off, 2-3 dash pose with a 2-3 px smear, 4 land, 5 brake |
| attack | 6 | 12 | no | 3 | 0.86, 0.52 | 0 anticipation, 1 wind-up, 2 smear swing, 3 contact, 4 follow-through, 5 recover to idle 0 |
| skill | 8 | 12 | no | 5 | 0.82, 0.45 | 0-1 gather sparks, 2-3 charge glow, 4 release wind-up, 5 release, 6 follow-through, 7 recover |
| burst | 12 | 14 | no | 8 | 0.80, 0.40 | 0-2 power-up with aura flare, 3-4 leap or step, 5-7 build-up, 8 big strike, 9-10 follow-through, 11 heroic recover |
| hurt | 3 | 12 | no | none | none | 0 flinch back 2 px, 1 recoil, 2 return |
| ko | 6 | 10 | no, hold last | none | none | 0 stagger, 1 knees buckle, 2-3 fall, 4-5 down (frame 5 held; the game greys and fades it to 45 %) |
| victory | 8 | 10 | loops from frame 4 | none | none | 0-3 turn and raise weapon (once), 4-7 breathing hero pose with a weapon glint |
| revive | 8 | 12 | no | none | none | 0 down (= ko frame 5), 1-2 lifted by light, 3-4 rise to kneel, 5 stand with glow, 6 ready flourish, 7 idle 0 |

Principles (MUST): anticipation before every action, follow-through after it; one smear frame on the fastest attack frame; hair, capes and tails lag one frame and overshoot one frame; the contact frame is the strongest silhouette; attack, skill, burst, hurt and revive end on idle frame 0; whole-pixel motion, constant volumes, no jitter.

Companions: 96×64 small, 112×112 large, feet anchor bottom-centre minus 6 px, idle 6 @ 8 fps, attack 6 @ 12 fps, hitFrame 3.

### I.4 Enemies and bosses (pixel art, face left)
| Class | Frame | Feet anchor | Examples |
| --- | --- | --- | --- |
| small | 96×96 | x 56, y 88 (0.58, 0.917) | Moss Slime, Ember Imp, Storm Wisp |
| large | 128×128 | x 74, y 118 (0.58, 0.922) | Brook Crab, Grave Thrall, orc brutes |
| boss | 192×192 | x 110, y 180 (0.57, 0.94) | Cindermaw, the Ashen Drake |
| finale boss (later) | 256×256 | x 146, y 240 | reserved |

| Anim | Normal frames / fps | Boss frames / fps | Loop | hitFrame |
| --- | --- | --- | --- | --- |
| idle | 4 / 6 | 6 / 8 | yes | none |
| attack | 6 / 12 | 8 / 12 | no | 3 (boss 5) |
| skill | reuse attack | 10 / 12 | no | 6 |
| hurt | 2 / 12 | 3 / 12 | no | none |
| ko | 5 / 12, dissolves into element motes | 10 / 10, collapse then burst | no | none |
Ids `enemy.<id>.<anim>`; paths `public/assets/enemies/<id>/<anim>.png`, bosses `public/assets/bosses/<id>/<anim>.png`. Enemies are rounder than heroes with one exaggerated feature; orcs use the A.7 frontier palette with war paint in their element colour; bosses have a glowing weak point and keep 10 px clear around the silhouette in every frame.

### I.5 Splash art (HD)
1024×1536 transparent, face in the top fifth, `focus` recorded, clean edges at 2× (shown large in the cut-in and on loading cards). Reference style: Brann T1 splash (`public/assets/heroes/brann/splash/t1.png`).

---

## J. Delivery checklist (MUST pass for every asset)

Every asset:
- [ ] Exact size, format and path from its registry entry; lowercase; no spaces.
- [ ] Correct mode (rule 0.1): HD for every menu and UI piece; pixel only for battlefield sprites, battle backgrounds, battle VFX and the village view.
- [ ] Transparent or opaque exactly as requested; no stray half-transparent pixels on pixel art.
- [ ] Top-left key light; palette from A.5 and A.6; line weights from A.3.
- [ ] No text in the art (except BATTLE START and DOWN).
- [ ] Original: no copied characters, logos, frames, fonts, ornaments or text.
- [ ] Composited over a 1080×2220 mock of its screen; UI and text zones calm (rule 0.4).

HD UI pieces (buttons, frames, banners, icons):
- [ ] Crisp at 100 % zoom; no blur, no compression artefacts; readable at the stage size it is shown at (check at 33 %).
- [ ] Buttons: all seven B.1 layers present; caps inside the 60 px side insets; centre stretches cleanly; normal, pressed and disabled share canvas and insets.
- [ ] Same corner ornament and bevel as the rest of the kit.

Sprite sheets:
- [ ] One row, identical frame size, PNG width = frames × frame width.
- [ ] Feet on the anchor row every frame; heroes face right, enemies left.
- [ ] Hit frame matches `hitFrame`; weapon tip on that frame at `effectAnchor`.
- [ ] Non-looping actions end on idle frame 0; loops play 5 times without a pop.
- [ ] Previewed at the listed fps at 1× and 2×; hard edges; nearest-neighbour only.

Splash art:
- [ ] 1024×1536 transparent; face in the top fifth; `focus` recorded; clean edges at 2×.

Then set the asset's `status` to `delivered` in ASSET_REGISTRY.json (fix `animation.frames` and `width` if you delivered fewer frames), update its Status line in ASSET_REQUESTS.md, and add a CHANGELOG line. Never overwrite an asset with `approved: true` without Zane's permission.
