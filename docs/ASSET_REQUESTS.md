# Asset requests

Requests from Claude (game development) to ChatGPT (art and creative design).
**ASSET_REGISTRY.json is the machine-readable twin of this file**: when an asset changes status, update both.

## How to deliver an asset

1. Read the request below and [ART_DIRECTION.md](ART_DIRECTION.md).
2. Export a PNG at exactly the listed size, to the listed path under `public/`.
   Lowercase filenames, no spaces. Keep transparency where requested. Never resize pixel art with smoothing: use nearest-neighbour only.
3. For animations, put frames left to right in one row, every frame the same size, character aligned on the same baseline in each frame.
   If you can only deliver fewer frames for now, deliver them and change `animation.frames` (and the PNG width) in the registry.
4. In `docs/ASSET_REGISTRY.json`, set the asset's `status` to `delivered`. The game starts using the file immediately; until then it draws a placeholder.
5. Update the **Status** line here and add a line to [CHANGELOG.md](CHANGELOG.md). Never replace an asset whose `approved` is true without Zane's permission.

Statuses: `requested` → `in_progress` → `delivered` → `approved` → `integrated` (or `rejected`, with a note).
Priority: **P0** = needed for the playable slice, **P1** = next, **P2** = nice to have.

## START HERE: Batch 11, teal and gold menus (Zane, 2026-12-22)
**Phase 10A delivered (23/23 PNGs).** Matching crisp HD teal-and-gold buttons, frames, tabs, CTA, six elements and three currency icons. All exact registry sizes and transparent outside frames; see [kit preview](previews/phase10a_kit.png) and [portrait layout mock](previews/phase10a_phone_mock.jpg). Integrated by Claude 2026-12-22; awaiting Zane's review.
Zane wants every button teal in the middle with a gold border, clean cut corners, and a painted backdrop behind each screen.
The game already draws all of these shapes in code, so each file drops straight in: open the game to see the exact shape and size.
Order, and the battle and unit art that belongs with it: [CHATGPT_PRIORITIES.md](CHATGPT_PRIORITIES.md) P10. Full descriptions are in ASSET_REGISTRY.json.

| Request | Asset id | Size | Path | What | Status |
| --- | --- | --- | --- | --- | --- |
| AR-560 | `ui.kit.button` | 480×128 | `assets/ui/kit/button.png` | Kit button: teal (normal) | integrated |
| AR-561 | `ui.kit.button_primary` | 480×128 | `assets/ui/kit/button_primary.png` | Kit button: bright teal (main action) | integrated |
| AR-562 | `ui.kit.button_danger` | 480×128 | `assets/ui/kit/button_danger.png` | Kit button: crimson (danger) | integrated |
| AR-563 | `ui.kit.button_quiet` | 480×128 | `assets/ui/kit/button_quiet.png` | Kit button: dark (cancel, close) | integrated |
| AR-564 | `ui.kit.button_disabled` | 480×128 | `assets/ui/kit/button_disabled.png` | Kit button: disabled | integrated |
| AR-565 | `ui.kit.panel` | 288×288 | `assets/ui/kit/panel.png` | Kit panel and dialog frame | integrated |
| AR-566 | `ui.kit.tab` | 360×96 | `assets/ui/kit/tab.png` | Kit tab: not selected | integrated |
| AR-567 | `ui.kit.tab_on` | 360×96 | `assets/ui/kit/tab_on.png` | Kit tab: selected | integrated |
| AR-568 | `ui.kit.diamond` | 192×192 | `assets/ui/kit/diamond.png` | Kit diamond button | integrated |
| AR-569 | `ui.kit.cta` | 900×288 | `assets/ui/kit/cta.png` | Kit big Summon button | integrated |
| AR-570 | `ui.kit.cta_disabled` | 900×288 | `assets/ui/kit/cta_disabled.png` | Kit big Summon button: disabled | integrated |
| AR-571 | `ui.kit.title` | 600×176 | `assets/ui/kit/title.png` | Kit screen title plate | integrated |
| AR-572 | `ui.kit.plate` | 720×132 | `assets/ui/kit/plate.png` | Kit unit name plate | integrated |
| AR-573 | `ui.kit.strip` | 560×120 | `assets/ui/kit/strip.png` | Kit section title strip | integrated |
| AR-574 | `bg.summon_hall` | 1080×1920 | `assets/backgrounds/summon_hall.png` | Summon hall backdrop | integrated |
| AR-575 | `bg.units` | 1080×1920 | `assets/backgrounds/units.png` | Units hall backdrop | integrated |
| AR-576 | `bg.forge_hall` | 1080×1920 | `assets/backgrounds/forge_hall.png` | Forge backdrop | integrated |
| AR-577 | `bg.expedition_hall` | 1080×1920 | `assets/backgrounds/expedition_hall.png` | Expeditions backdrop | integrated |

Also redo as HD, 128×128, transparent (they were small pixel requests, never delivered): `icon.element.fire`, `.water`, `.earth`, `.thunder`, `.light`, `.dark` (AR-054 to AR-059) and `icon.currency.gems`, `icon.currency.gold` (AR-052, AR-053).

**Royal enamel refinement (Zane, 2026-12-22):** Phase 10A now has 14 refined frames, 9 unchanged icons, and 3 new compact controls. Zane approved the regal visual direction and requested the compact controls. Menus should use fine antique-gold L corners, low-contrast engraved shards/chains/sigils and deep teal, not cartoon-like flat slabs. Preserve cartoon/anime-styled characters separately. Optional Cormorant Garamond Bold (SIL OFL) font for title and meaningful button labels; retain existing readable body/numeric faces and original Mythic Saga Display as fallback. [Royal kit](previews/phase10a_royal_kit.jpg) · [Phone mock](previews/phase10a_royal_phone.jpg) · [Compact controls](previews/phase10a_compact_controls.jpg). All previews are illustrative, not runtime screenshots.

### Compact controls (Zane, 2026-12-22)
| Request | Asset id | Size | Path | What | Status |
| --- | --- | --- | --- | --- | --- |
| AR-735 | `ui.kit.compact_back` | 240×96 | `assets/ui/kit/compact_back.png` | Back (compact pointed bar) | integrated |
| AR-736 | `ui.kit.compact_square` | 144×144 | `assets/ui/kit/compact_square.png` | Compact square icon button | integrated |
| AR-737 | `ui.kit.compact_round` | 144×144 | `assets/ui/kit/compact_round.png` | Compact round icon button | integrated |
| P10A royal font | `font.royal` | woff | `assets/fonts/cormorant_garamond_bold.woff` | Cormorant Garamond Bold (SIL OFL), titles and short labels | integrated |

**Phase 10B delivered (4/4 opaque 1080×1920 PNGs, AR-574–577).** Original painted summon cathedral, units/barracks, forge at night and expedition map room at dawn, designed as one royal teal-and-gold kingdom. Important detail inset and quiet center for UI overlay. Reviewed in 1080×2220 portrait concept layouts, [four halls with royal UI](previews/phase10b_halls_with_ui.jpg), not gameplay footage. Awaiting Claude integration; Zane approved moving to Phase 10C.

## Battle screen (Zane, 2026-12-22)

**Owner direction update, 2026-12-22:** Zane preferred a detailed classic fantasy pixel-art battlefield rather than a smooth painted floor. ALL future `bg.battle.*` should be original crisp pixel scenery with rich terrain clusters, small grass/stone/dirt details and calm walkable space. Keep 1080×1440 opaque export, 270×360 working grid enlarged 4× nearest-neighbour; top 28% scenery, lower ground darker for existing runtime fade. HD royal UI and painted menu halls stay unchanged. Claude: disable canvas image smoothing for pixel-art battle backgrounds and test 130%→100% transform; preserve the existing smooth zoom animation itself.

**Phase 10C delivered (9/9 PNGs).** Six pixel-art environments AR-044, 344, 350, 357, 365, 373 plus HD transparent sigil and two hollow health frames AR-600–602. [Gallery](previews/phase10c_battlefield_gallery.jpg) · [Battle mock at 100%](previews/phase10c_battle_zoom_out_mock.jpg) · [Mock at 130%](previews/phase10c_battle_zoom_in_mock.jpg). Existing starter sprites used for illustrative formation and enemy slots represented as placeholders; not game screenshots. Awaiting Claude integration and Zane review before P10D.

#### AR-600 · Battle sigil field

- **Asset ID:** `ui.battle.sigil_field`
- **Path:** `public/assets/ui/battle/sigil_field.png`
- **Size:** 1080x1200 px
- **Format:** PNG, transparent background, HD painted
- **Priority:** P1
- **Status:** delivered
- **Description:** Large arcane circle that lies under the health panels: rings, runes and rays in muted silver-gold line art on transparent, with an empty diamond in the exact centre (about 170 px wide) where the game writes VS. Low contrast, since panels sit on top. HD, NOT pixel art.

#### AR-601 · Battle panel frame: team

- **Asset ID:** `ui.battle.panel_team`
- **Path:** `public/assets/ui/battle/panel_team.png`
- **Size:** 534x198 px
- **Format:** PNG, transparent background, HD painted
- **Priority:** P1
- **Status:** delivered
- **Description:** Frame laid over each team health panel. Transparent and hollow in the middle: one crisp gold bevel, at most 14 px thick, with a teal enamel inner line and a small cut-corner accent at the top left. HD, NOT pixel art.

#### AR-602 · Battle panel frame: enemy

- **Asset ID:** `ui.battle.panel_enemy`
- **Path:** `public/assets/ui/battle/panel_enemy.png`
- **Size:** 534x198 px
- **Format:** PNG, transparent background, HD painted
- **Priority:** P1
- **Status:** delivered
- **Description:** The same frame as ui.battle.panel_team, mirrored left to right, with a deep crimson enamel inner line instead of teal. HD, NOT pixel art.

## Batch 10: story campaign, six acts (Zane, 2026-12-22)

199 pictures, AR-344 to AR-542. **Work act by act and stop for Zane after Act I.** Everything has a stand-in in the game, so any order works and nothing breaks while pieces are missing. The full description, colours, size and file path of each picture are in `ASSET_REGISTRY.json` under the same id.

| Kind | Size | Style |
| --- | --- | --- |
| `bg.battle.cN` battle background | 1080×1440 (270×360 working grid) | Pixel art |
| `map.chapter.N` quest map | 1080×1920 | HD painted |
| `enemy.<id>.idle` normal enemy | 384×96, 4 frames of 96 | pixel, facing left |
| `enemy.<boss>.idle` boss | 768×192, 4 frames of 192 | pixel, facing left |
| `enemy.<boss>.attack` boss | 1152×192, 6 frames of 192 | pixel, facing left |
| `story.<boss>` boss portrait in story scenes | 1024×1280, transparent | HD painted |

### Act 1 (P1, 36 pictures)

| Request | Asset id | Name |
| --- | --- | --- |
| AR-344 | `bg.battle.c1` | Battle background: The Whispering Wilds |
| AR-345 | `enemy.orc_grunt.idle` | Orc Grunt: combat idle |
| AR-346 | `enemy.orc_spearhand.idle` | Orc Spearhand: combat idle |
| AR-347 | `enemy.vargul_tuskbreaker.idle` | Vargul Tuskbreaker: combat idle |
| AR-348 | `enemy.vargul_tuskbreaker.attack` | Vargul Tuskbreaker: combat attack |
| AR-349 | `story.vargul_tuskbreaker` | Vargul Tuskbreaker: story portrait |
| AR-350 | `bg.battle.c2` | Battle background: The Duskmire |
| AR-351 | `map.chapter.2` | Quest map: Chapter 2, The Duskmire |
| AR-352 | `enemy.bog_lurker.idle` | Bog Lurker: combat idle |
| AR-353 | `enemy.mire_witch.idle` | Mire Witch: combat idle |
| AR-354 | `enemy.old_mother_sallow.idle` | Old Mother Sallow: combat idle |
| AR-355 | `enemy.old_mother_sallow.attack` | Old Mother Sallow: combat attack |
| AR-356 | `story.old_mother_sallow` | Old Mother Sallow: story portrait |
| AR-357 | `bg.battle.c3` | Battle background: Ironroot Reach |
| AR-358 | `map.chapter.3` | Quest map: Chapter 3, Ironroot Reach |
| AR-359 | `enemy.orc_brute.idle` | Orc Brute: combat idle |
| AR-360 | `enemy.dire_boar.idle` | Dire Boar: combat idle |
| AR-361 | `enemy.war_drummer.idle` | War Drummer: combat idle |
| AR-362 | `enemy.grukk_the_siegewright.idle` | Grukk the Siegewright: combat idle |
| AR-363 | `enemy.grukk_the_siegewright.attack` | Grukk the Siegewright: combat attack |
| AR-364 | `story.grukk_the_siegewright` | Grukk the Siegewright: story portrait |
| AR-365 | `bg.battle.c4` | Battle background: Cinderpeak Foothills |
| AR-366 | `map.chapter.4` | Quest map: Chapter 4, Cinderpeak Foothills |
| AR-367 | `enemy.cinder_hound.idle` | Cinder Hound: combat idle |
| AR-368 | `enemy.orc_shaman.idle` | Orc Shaman: combat idle |
| AR-369 | `enemy.ironhide_troll.idle` | Ironhide Troll: combat idle |
| AR-370 | `enemy.ysha_ashspeaker.idle` | Ysha Ashspeaker: combat idle |
| AR-371 | `enemy.ysha_ashspeaker.attack` | Ysha Ashspeaker: combat attack |
| AR-372 | `story.ysha_ashspeaker` | Ysha Ashspeaker: story portrait |
| AR-373 | `bg.battle.c5` | Battle background: Warlord's Crown |
| AR-374 | `map.chapter.5` | Quest map: Chapter 5, Warlord's Crown |
| AR-375 | `enemy.orc_warguard.idle` | Orc Warguard: combat idle |
| AR-376 | `enemy.gorrakh.idle` | Gorrakh, Warlord of the Broken Crown: combat idle |
| AR-377 | `enemy.gorrakh.attack` | Gorrakh, Warlord of the Broken Crown: combat attack |
| AR-378 | `story.gorrakh` | Gorrakh, Warlord of the Broken Crown: story portrait |
| AR-540 | `story.maelis` | Elder Maelis: story portrait |

### Act 2 (P2, 36 pictures)

| Request | Asset id | Name |
| --- | --- | --- |
| AR-379 | `bg.battle.c6` | Battle background: Saltwind Shore |
| AR-380 | `map.chapter.6` | Quest map: Chapter 6, Saltwind Shore |
| AR-381 | `enemy.drowned_sailor.idle` | Drowned Sailor: combat idle |
| AR-382 | `enemy.reef_crawler.idle` | Reef Crawler: combat idle |
| AR-383 | `enemy.gull_harpy.idle` | Gull Harpy: combat idle |
| AR-384 | `enemy.captain_brackjaw.idle` | Captain Brackjaw: combat idle |
| AR-385 | `enemy.captain_brackjaw.attack` | Captain Brackjaw: combat attack |
| AR-386 | `story.captain_brackjaw` | Captain Brackjaw: story portrait |
| AR-387 | `bg.battle.c7` | Battle background: The Sunken Causeway |
| AR-388 | `map.chapter.7` | Quest map: Chapter 7, The Sunken Causeway |
| AR-389 | `enemy.tide_wisp.idle` | Tide Wisp: combat idle |
| AR-390 | `enemy.coral_golem.idle` | Coral Golem: combat idle |
| AR-391 | `enemy.the_twin_wardens.idle` | The Twin Wardens: combat idle |
| AR-392 | `enemy.the_twin_wardens.attack` | The Twin Wardens: combat attack |
| AR-393 | `story.the_twin_wardens` | The Twin Wardens: story portrait |
| AR-394 | `bg.battle.c8` | Battle background: Pearl Sanctum |
| AR-395 | `map.chapter.8` | Quest map: Chapter 8, Pearl Sanctum |
| AR-396 | `enemy.pearl_acolyte.idle` | Pearl Acolyte: combat idle |
| AR-397 | `enemy.siren.idle` | Lost Siren: combat idle |
| AR-398 | `enemy.abbess_ondine.idle` | Abbess Ondine: combat idle |
| AR-399 | `enemy.abbess_ondine.attack` | Abbess Ondine: combat attack |
| AR-400 | `story.abbess_ondine` | Abbess Ondine: story portrait |
| AR-401 | `bg.battle.c9` | Battle background: The Thunder Trench |
| AR-402 | `map.chapter.9` | Quest map: Chapter 9, The Thunder Trench |
| AR-403 | `enemy.abyss_eel.idle` | Abyss Eel: combat idle |
| AR-404 | `enemy.trench_knight.idle` | Trench Knight: combat idle |
| AR-405 | `enemy.kelvarax_the_deep_coil.idle` | Kelvarax, the Deep Coil: combat idle |
| AR-406 | `enemy.kelvarax_the_deep_coil.attack` | Kelvarax, the Deep Coil: combat attack |
| AR-407 | `story.kelvarax_the_deep_coil` | Kelvarax, the Deep Coil: story portrait |
| AR-408 | `bg.battle.c10` | Battle background: Maravel, the Drowned City |
| AR-409 | `map.chapter.10` | Quest map: Chapter 10, Maravel, the Drowned City |
| AR-410 | `enemy.queen_maravel.idle` | Queen Maravel, the Tide That Remembers: combat idle |
| AR-411 | `enemy.queen_maravel.attack` | Queen Maravel, the Tide That Remembers: combat attack |
| AR-412 | `story.queen_maravel` | Queen Maravel, the Tide That Remembers: story portrait |
| AR-541 | `icon.item.tome_grand` | Item icon: Grand Tome of Insight |
| AR-542 | `icon.item.tome_mythic` | Item icon: Mythic Tome of Insight |

### Act 3 (P2, 32 pictures)

| Request | Asset id | Name |
| --- | --- | --- |
| AR-413 | `bg.battle.c11` | Battle background: Galehome Rise |
| AR-414 | `map.chapter.11` | Quest map: Chapter 11, Galehome Rise |
| AR-415 | `enemy.sky_raider.idle` | Sky Raider: combat idle |
| AR-416 | `enemy.cloud_ram.idle` | Cloud Ram: combat idle |
| AR-417 | `enemy.old_ironfeather.idle` | Old Ironfeather: combat idle |
| AR-418 | `enemy.old_ironfeather.attack` | Old Ironfeather: combat attack |
| AR-419 | `story.old_ironfeather` | Old Ironfeather: story portrait |
| AR-420 | `bg.battle.c12` | Battle background: The Broken Isles |
| AR-421 | `map.chapter.12` | Quest map: Chapter 12, The Broken Isles |
| AR-422 | `enemy.rune_sentinel.idle` | Rune Sentinel: combat idle |
| AR-423 | `enemy.wind_dancer.idle` | Wind Dancer: combat idle |
| AR-424 | `enemy.the_lodestone_king.idle` | The Lodestone King: combat idle |
| AR-425 | `enemy.the_lodestone_king.attack` | The Lodestone King: combat attack |
| AR-426 | `story.the_lodestone_king` | The Lodestone King: story portrait |
| AR-427 | `bg.battle.c13` | Battle background: Stormwarden Citadel |
| AR-428 | `map.chapter.13` | Quest map: Chapter 13, Stormwarden Citadel |
| AR-429 | `enemy.stormwarden.idle` | Stormwarden: combat idle |
| AR-430 | `enemy.thunder_drake.idle` | Thunder Drake: combat idle |
| AR-431 | `enemy.marshal_coriande.idle` | Marshal Coriande: combat idle |
| AR-432 | `enemy.marshal_coriande.attack` | Marshal Coriande: combat attack |
| AR-433 | `story.marshal_coriande` | Marshal Coriande: story portrait |
| AR-434 | `bg.battle.c14` | Battle background: The Hushed Eye |
| AR-435 | `map.chapter.14` | Quest map: Chapter 14, The Hushed Eye |
| AR-436 | `enemy.echo_shade.idle` | Echo Shade: combat idle |
| AR-437 | `enemy.the_unspoken.idle` | The Unspoken: combat idle |
| AR-438 | `enemy.the_unspoken.attack` | The Unspoken: combat attack |
| AR-439 | `story.the_unspoken` | The Unspoken: story portrait |
| AR-440 | `bg.battle.c15` | Battle background: Throne of Thunder |
| AR-441 | `map.chapter.15` | Quest map: Chapter 15, Throne of Thunder |
| AR-442 | `enemy.vaelkor.idle` | Vaelkor, the Stormbound Tyrant: combat idle |
| AR-443 | `enemy.vaelkor.attack` | Vaelkor, the Stormbound Tyrant: combat attack |
| AR-444 | `story.vaelkor` | Vaelkor, the Stormbound Tyrant: story portrait |

### Act 4 (P3, 32 pictures)

| Request | Asset id | Name |
| --- | --- | --- |
| AR-445 | `bg.battle.c16` | Battle background: The Glass Desert |
| AR-446 | `map.chapter.16` | Quest map: Chapter 16, The Glass Desert |
| AR-447 | `enemy.dune_stalker.idle` | Dune Stalker: combat idle |
| AR-448 | `enemy.sand_shaper.idle` | Sand Shaper: combat idle |
| AR-449 | `enemy.the_mirage_vizier.idle` | The Mirage Vizier: combat idle |
| AR-450 | `enemy.the_mirage_vizier.attack` | The Mirage Vizier: combat attack |
| AR-451 | `story.the_mirage_vizier` | The Mirage Vizier: story portrait |
| AR-452 | `bg.battle.c17` | Battle background: Kharzun, City of Kilns |
| AR-453 | `map.chapter.17` | Quest map: Chapter 17, Kharzun, City of Kilns |
| AR-454 | `enemy.furnace_thrall.idle` | Furnace Thrall: combat idle |
| AR-455 | `enemy.brass_legionary.idle` | Brass Legionary: combat idle |
| AR-456 | `enemy.forgemistress_ozma.idle` | Forgemistress Ozma: combat idle |
| AR-457 | `enemy.forgemistress_ozma.attack` | Forgemistress Ozma: combat attack |
| AR-458 | `story.forgemistress_ozma` | Forgemistress Ozma: story portrait |
| AR-459 | `bg.battle.c18` | Battle background: The Obsidian March |
| AR-460 | `map.chapter.18` | Quest map: Chapter 18, The Obsidian March |
| AR-461 | `enemy.magma_brute.idle` | Magma Brute: combat idle |
| AR-462 | `enemy.general_tarrask.idle` | General Tarrask: combat idle |
| AR-463 | `enemy.general_tarrask.attack` | General Tarrask: combat attack |
| AR-464 | `story.general_tarrask` | General Tarrask: story portrait |
| AR-465 | `bg.battle.c19` | Battle background: The Phoenix Graves |
| AR-466 | `map.chapter.19` | Quest map: Chapter 19, The Phoenix Graves |
| AR-467 | `enemy.ash_revenant.idle` | Ash Revenant: combat idle |
| AR-468 | `enemy.flame_oracle.idle` | Flame Oracle: combat idle |
| AR-469 | `enemy.the_last_phoenix.idle` | The Last Phoenix: combat idle |
| AR-470 | `enemy.the_last_phoenix.attack` | The Last Phoenix: combat attack |
| AR-471 | `story.the_last_phoenix` | The Last Phoenix: story portrait |
| AR-472 | `bg.battle.c20` | Battle background: The Ember Throne |
| AR-473 | `map.chapter.20` | Quest map: Chapter 20, The Ember Throne |
| AR-474 | `enemy.ashkaroth.idle` | Ashkaroth, the Emperor Who Burns: combat idle |
| AR-475 | `enemy.ashkaroth.attack` | Ashkaroth, the Emperor Who Burns: combat attack |
| AR-476 | `story.ashkaroth` | Ashkaroth, the Emperor Who Burns: story portrait |

### Act 5 (P3, 32 pictures)

| Request | Asset id | Name |
| --- | --- | --- |
| AR-477 | `bg.battle.c21` | Battle background: The Pilgrim Road |
| AR-478 | `map.chapter.21` | Quest map: Chapter 21, The Pilgrim Road |
| AR-479 | `enemy.gilded_zealot.idle` | Gilded Zealot: combat idle |
| AR-480 | `enemy.lantern_monk.idle` | Lantern Monk: combat idle |
| AR-481 | `enemy.censer_bearer.idle` | Censer Bearer: combat idle |
| AR-482 | `enemy.prelate_aumond.idle` | Prelate Aumond: combat idle |
| AR-483 | `enemy.prelate_aumond.attack` | Prelate Aumond: combat attack |
| AR-484 | `story.prelate_aumond` | Prelate Aumond: story portrait |
| AR-485 | `bg.battle.c22` | Battle background: Aurelion, the Shining City |
| AR-486 | `map.chapter.22` | Quest map: Chapter 22, Aurelion, the Shining City |
| AR-487 | `enemy.seraph_guard.idle` | Seraph Guard: combat idle |
| AR-488 | `enemy.mirror_saint.idle` | Mirror Saint: combat idle |
| AR-489 | `enemy.the_choir_of_one.idle` | The Choir of One: combat idle |
| AR-490 | `enemy.the_choir_of_one.attack` | The Choir of One: combat attack |
| AR-491 | `story.the_choir_of_one` | The Choir of One: story portrait |
| AR-492 | `bg.battle.c23` | Battle background: The Undercroft |
| AR-493 | `map.chapter.23` | Quest map: Chapter 23, The Undercroft |
| AR-494 | `enemy.grief_wraith.idle` | Grief Wraith: combat idle |
| AR-495 | `enemy.the_sum_of_sorrows.idle` | The Sum of Sorrows: combat idle |
| AR-496 | `enemy.the_sum_of_sorrows.attack` | The Sum of Sorrows: combat attack |
| AR-497 | `story.the_sum_of_sorrows` | The Sum of Sorrows: story portrait |
| AR-498 | `bg.battle.c24` | Battle background: The Seraph Heights |
| AR-499 | `map.chapter.24` | Quest map: Chapter 24, The Seraph Heights |
| AR-500 | `enemy.sun_lion.idle` | Sun Lion: combat idle |
| AR-501 | `enemy.ser_halvard.idle` | Ser Halvard, Gate of Dawn: combat idle |
| AR-502 | `enemy.ser_halvard.attack` | Ser Halvard, Gate of Dawn: combat attack |
| AR-503 | `story.ser_halvard` | Ser Halvard, Gate of Dawn: story portrait |
| AR-504 | `bg.battle.c25` | Battle background: The Everlight |
| AR-505 | `map.chapter.25` | Quest map: Chapter 25, The Everlight |
| AR-506 | `enemy.ilyrane.idle` | Ilyrane, the Merciless Dawn: combat idle |
| AR-507 | `enemy.ilyrane.attack` | Ilyrane, the Merciless Dawn: combat attack |
| AR-508 | `story.ilyrane` | Ilyrane, the Merciless Dawn: story portrait |

### Act 6 (P3, 31 pictures)

| Request | Asset id | Name |
| --- | --- | --- |
| AR-509 | `bg.battle.c26` | Battle background: The Blank Marches |
| AR-510 | `map.chapter.26` | Quest map: Chapter 26, The Blank Marches |
| AR-511 | `enemy.ink_hound.idle` | Ink Hound: combat idle |
| AR-512 | `enemy.hollow_soldier.idle` | Hollow Soldier: combat idle |
| AR-513 | `enemy.the_erased_king.idle` | The Erased King: combat idle |
| AR-514 | `enemy.the_erased_king.attack` | The Erased King: combat attack |
| AR-515 | `story.the_erased_king` | The Erased King: story portrait |
| AR-516 | `bg.battle.c27` | Battle background: The Moonless Wood |
| AR-517 | `map.chapter.27` | Quest map: Chapter 27, The Moonless Wood |
| AR-518 | `enemy.nightmare_stag.idle` | Nightmare Stag: combat idle |
| AR-519 | `enemy.moon_eater.idle` | Moon-Eater: combat idle |
| AR-520 | `enemy.the_huntress_unnamed.idle` | The Huntress Unnamed: combat idle |
| AR-521 | `enemy.the_huntress_unnamed.attack` | The Huntress Unnamed: combat attack |
| AR-522 | `story.the_huntress_unnamed` | The Huntress Unnamed: story portrait |
| AR-523 | `bg.battle.c28` | Battle background: The Scriptorium |
| AR-524 | `map.chapter.28` | Quest map: Chapter 28, The Scriptorium |
| AR-525 | `enemy.quill_wraith.idle` | Quill Wraith: combat idle |
| AR-526 | `enemy.the_grand_errata.idle` | The Grand Errata: combat idle |
| AR-527 | `enemy.the_grand_errata.attack` | The Grand Errata: combat attack |
| AR-528 | `story.the_grand_errata` | The Grand Errata: story portrait |
| AR-529 | `bg.battle.c29` | Battle background: The Hollow Host |
| AR-530 | `map.chapter.29` | Quest map: Chapter 29, The Hollow Host |
| AR-531 | `enemy.void_colossus.idle` | Void Colossus: combat idle |
| AR-532 | `enemy.amtrix_shadow.idle` | The Shadow of Amtrix: combat idle |
| AR-533 | `enemy.amtrix_shadow.attack` | The Shadow of Amtrix: combat attack |
| AR-534 | `story.amtrix_shadow` | The Shadow of Amtrix: story portrait |
| AR-535 | `bg.battle.c30` | Battle background: The Last Page |
| AR-536 | `map.chapter.30` | Quest map: Chapter 30, The Last Page |
| AR-537 | `enemy.morvane.idle` | Morvane, the Unwriter: combat idle |
| AR-538 | `enemy.morvane.attack` | Morvane, the Unwriter: combat attack |
| AR-539 | `story.morvane` | Morvane, the Unwriter: story portrait |

## Batch 9: painted doors for the summoning gate (Claude, 2026-12-22)
Zane asked for summoning animations with a Brave Frontier-style opening. Claude built them in code: the Gate of Legends
(`bg.menu`) stands sealed at night, its chains burst, the doors swing open and the unit steps out of the light. The doors
and chains are drawn in code for now, and each painted piece drops straight in. Exact shapes and positions are in the registry descriptions.

| Request | Asset id | Size | Path | What | Status |
| --- | --- | --- | --- | --- | --- |
| AR-340 | `ui.summon.door_left` | 362×1070 | `assets/ui/summon/door_left.png` | Summon gate: left door leaf | requested |
| AR-341 | `ui.summon.door_right` | 362×1070 | `assets/ui/summon/door_right.png` | Summon gate: right door leaf | requested |
| AR-342 | `ui.summon.chains` | 724×1070 | `assets/ui/summon/chains.png` | Summon gate: chains and seal | requested |
| AR-343 | `ui.summon.seal` | 360×360 | `assets/ui/summon/seal.png` | Summon gate: padlock only | requested |

## Batch 8, main menu to Zane's sketch + starter screen (Zane, 2026-12-22)
Zane drew the main menu layout he wants and the game now builds it in code (0.4.4): one framed header bar
(left: level, name, EXP; right: two rows, gems + gold above, energy + settings below), one frame around all
five team cards, a rounded frame around the Quest banner, and five box buttons edge to edge at the bottom.
**Every piece must look like one family with the Quest banner** (same gold bevel, navy inside, teal gems).
Until these land the game uses ui.frame.panel for every frame. The first-unit choice now shows one unit at
a time on an element backdrop with a stat band, so it needs the six backdrops and four stat icons.
Companion font delivered: `font.numbers` (WOFF/TTF) pairs with Mythic Saga Display. See [MYTHIC_SAGA_NUMBERS.md](MYTHIC_SAGA_NUMBERS.md). Owner review and in-game integration pending.

| Request | Asset id | Size | Path | What | Status |
| --- | --- | --- | --- | --- | --- |
| AR-302 | `ui.menu.header` | 1080×260 | `assets/ui/menu/header.png` | Main menu header bar (two-row wallet) | integrated |
| AR-303 | `ui.menu.team_frame` | 1080×1200 | `assets/ui/menu/team_frame.png` | Team cards frame | integrated |
| AR-304 | `ui.menu.quest_frame` | 1080×320 | `assets/ui/menu/quest_frame.png` | Quest banner frame | integrated |
| AR-305 | `ui.menu.dock_button` | 216×240 | `assets/ui/menu/dock_button.png` | Dock button (teal) | integrated |
| AR-306 | `ui.menu.dock_button_main` | 216×240 | `assets/ui/menu/dock_button_main.png` | Dock button (gold, Summon) | integrated |
| AR-307 | `ui.menu.capsule` | 360×84 | `assets/ui/menu/capsule.png` | Currency capsule | integrated |
| AR-308 | `icon.stat.hp` | 96×96 | `assets/icons/stats/hp.png` | Stat icon HP | integrated |
| AR-309 | `icon.stat.atk` | 96×96 | `assets/icons/stats/atk.png` | Stat icon ATK | integrated |
| AR-310 | `icon.stat.def` | 96×96 | `assets/icons/stats/def.png` | Stat icon DEF | integrated |
| AR-311 | `icon.stat.rec` | 96×96 | `assets/icons/stats/rec.png` | Stat icon REC | integrated |
| AR-312 | `bg.starter.fire` | 1080×1920 | `assets/backgrounds/starter_fire.png` | Starter backdrop fire | integrated |
| AR-313 | `bg.starter.water` | 1080×1920 | `assets/backgrounds/starter_water.png` | Starter backdrop water | integrated |
| AR-314 | `bg.starter.earth` | 1080×1920 | `assets/backgrounds/starter_earth.png` | Starter backdrop earth | integrated |
| AR-315 | `bg.starter.thunder` | 1080×1920 | `assets/backgrounds/starter_thunder.png` | Starter backdrop thunder | integrated |
| AR-316 | `bg.starter.light` | 1080×1920 | `assets/backgrounds/starter_light.png` | Starter backdrop light | integrated |
| AR-317 | `bg.starter.dark` | 1080×1920 | `assets/backgrounds/starter_dark.png` | Starter backdrop dark | integrated |

## Batch 6 (menus, intro, missions, UI kit; characters later)

Zane's direction, 2026-12-21: the main menu, title and intro, missions and the overall look come first. Character art waits.
Work in the order of [CHATGPT_PRIORITIES.md](CHATGPT_PRIORITIES.md) and follow [ART_ANIMATION_SPEC.md](ART_ANIMATION_SPEC.md) to the letter, starting with its section 0 hard rules:
- Menus, title, intro, loading, maps, mission prep, buttons and frames MUST be crisp HD painted art. Pixel art MUST be used ONLY for battle sprites, battle backgrounds and VFX, and the village/kingdom view.
- The same character MUST NOT appear in both pixel and HD style on one screen.
- Buttons MUST be real ornate buttons (sword-hilt caps, sigils, bevel, inner glow, highlight sweep), never highlighted text.
- Each screen's art MUST read as one picture (shared light, palette, line weight) with calm space left for the UI.
Full per-asset descriptions are in the registry entries below (`description` and `notes`). Animation timings live in [ANIMATION_CONFIG.json](ANIMATION_CONFIG.json).

| Request | Asset id | Size | Path | What | Status |
| --- | --- | --- | --- | --- | --- |
| AR-203 | `ui.button.ornate_gold` | 480×128 | `assets/ui/buttons/ornate_gold.png` | Ornate button: gold (normal) | integrated |
| AR-204 | `ui.button.ornate_gold_pressed` | 480×128 | `assets/ui/buttons/ornate_gold_pressed.png` | Ornate button: gold (pressed) | integrated |
| AR-205 | `ui.button.ornate_gold_disabled` | 480×128 | `assets/ui/buttons/ornate_gold_disabled.png` | Ornate button: gold (disabled) | integrated |
| AR-206 | `ui.button.ornate_teal` | 480×128 | `assets/ui/buttons/ornate_teal.png` | Ornate button: teal (normal) | integrated |
| AR-207 | `ui.button.ornate_teal_pressed` | 480×128 | `assets/ui/buttons/ornate_teal_pressed.png` | Ornate button: teal (pressed) | integrated |
| AR-208 | `ui.button.ornate_teal_disabled` | 480×128 | `assets/ui/buttons/ornate_teal_disabled.png` | Ornate button: teal (disabled) | integrated |
| AR-209 | `ui.button.ornate_crimson` | 480×128 | `assets/ui/buttons/ornate_crimson.png` | Ornate button: crimson (normal) | integrated |
| AR-210 | `ui.button.ornate_crimson_pressed` | 480×128 | `assets/ui/buttons/ornate_crimson_pressed.png` | Ornate button: crimson (pressed) | integrated |
| AR-211 | `ui.button.ornate_crimson_disabled` | 480×128 | `assets/ui/buttons/ornate_crimson_disabled.png` | Ornate button: crimson (disabled) | integrated |
| AR-212 | `ui.button.round` | 144×144 | `assets/ui/buttons/round.png` | Round icon button (normal) | integrated |
| AR-213 | `ui.button.round_pressed` | 144×144 | `assets/ui/buttons/round_pressed.png` | Round icon button (pressed) | integrated |
| AR-214 | `ui.frame.panel` | 288×288 | `assets/ui/frames/panel.png` | Panel frame | integrated |
| AR-215 | `ui.frame.modal` | 360×360 | `assets/ui/frames/modal.png` | Modal dialog frame | integrated |
| AR-216 | `ui.frame.ribbon` | 900×150 | `assets/ui/frames/ribbon.png` | Header ribbon | integrated |
| AR-217 | `ui.frame.card` | 600×200 | `assets/ui/frames/card.png` | Command card frame | integrated |
| AR-218 | `ui.frame.item_slot` | 192×192 | `assets/ui/frames/item_slot.png` | Item slot frame | integrated |
| AR-219 | `ui.bar.frame` | 600×60 | `assets/ui/frames/bar.png` | Bar frame | integrated |
| AR-220 | `ui.sigil` | 1024×1024 | `assets/ui/sigil.png` | Faded sigil (magic circle) | integrated |
| AR-221 | `ui.menu.top_panel` | 1080×220 | `assets/ui/menu/top_panel.png` | Main menu top panel | integrated |
| AR-222 | `ui.menu.unit_card` | 240×426 | `assets/ui/menu/unit_card.png` | Main menu unit card frame | integrated |
| AR-223 | `ui.menu.dock` | 1080×300 | `assets/ui/menu/dock.png` | Main menu dock | integrated |
| AR-224 | `bg.title_hd` | 1080×1920 | `assets/backgrounds/title_hd.png` | Title key art (HD) | integrated |
| AR-225 | `bg.intro.1` | 1080×1920 | `assets/backgrounds/intro_1.png` | Intro slide 1 | integrated |
| AR-226 | `bg.intro.2` | 1080×1920 | `assets/backgrounds/intro_2.png` | Intro slide 2 | integrated |
| AR-227 | `bg.intro.3` | 1080×1920 | `assets/backgrounds/intro_3.png` | Intro slide 3 | integrated |
| AR-228 | `bg.intro.4` | 1080×1920 | `assets/backgrounds/intro_4.png` | Intro slide 4 | integrated |
| AR-229 | `map.world` | 1080×1920 | `assets/maps/world.png` | World map | integrated |
| AR-230 | `icon.map.camp_cleared` | 144×144 | `assets/icons/map_camp_cleared.png` | Map marker: cleared camp | integrated |
| AR-231 | `icon.map.camp_locked` | 144×144 | `assets/icons/map_camp_locked.png` | Map marker: locked camp | integrated |
| AR-232 | `bg.prep` | 1080×1920 | `assets/backgrounds/prep.png` | Mission prep backdrop | integrated |
| P0 font | `font.display` | woff | `assets/fonts/mythic_saga_display.woff` | Mythic Saga Display custom font (docs/MYTHIC_SAGA_FONT.md) | integrated |
| AR-234 | `ui.loading.name_banner` | 900×180 | `assets/ui/loading/name_banner.png` | Loading name banner | integrated |
| AR-235 | `ui.loading.star` | 96×96 | `assets/ui/loading/star.png` | Rarity star | integrated |
| AR-236 | `ui.loading.tip_panel` | 960×420 | `assets/ui/loading/tip_panel.png` | Loading tip panel | integrated |
| AR-237 | `ui.battle.start_banner` | 1024×384 | `assets/ui/battle/start_banner.png` | BATTLE START banner | integrated |
| AR-238 | `ui.battle.down_stamp` | 256×128 | `assets/ui/battle/down_stamp.png` | DOWN stamp | integrated |
| AR-239 | `ui.cutin.fire` | 1080×1920 | `assets/ui/cutin/fire.png` | Saga Burst cut-in background: fire | integrated |
| AR-240 | `ui.cutin.water` | 1080×1920 | `assets/ui/cutin/water.png` | Saga Burst cut-in background: water | integrated |
| AR-241 | `ui.cutin.earth` | 1080×1920 | `assets/ui/cutin/earth.png` | Saga Burst cut-in background: earth | integrated |
| AR-242 | `ui.cutin.thunder` | 1080×1920 | `assets/ui/cutin/thunder.png` | Saga Burst cut-in background: thunder | integrated |
| AR-243 | `ui.cutin.light` | 1080×1920 | `assets/ui/cutin/light.png` | Saga Burst cut-in background: light | integrated |
| AR-244 | `ui.cutin.dark` | 1080×1920 | `assets/ui/cutin/dark.png` | Saga Burst cut-in background: dark | integrated |
| AR-245 | `icon.item.herb_tonic` | 128×128 | `assets/icons/item_herb_tonic.png` | Item icon: Herb Tonic | integrated |
| AR-246 | `icon.item.grand_elixir` | 128×128 | `assets/icons/item_grand_elixir.png` | Item icon: Grand Elixir | integrated |
| AR-247 | `icon.item.phoenix_feather` | 128×128 | `assets/icons/item_phoenix_feather.png` | Item icon: Phoenix Feather | integrated |
| AR-248 | `icon.item.saga_ember` | 128×128 | `assets/icons/item_saga_ember.png` | Item icon: Saga Ember | integrated |
| AR-249 | `icon.item.booster_gold` | 128×128 | `assets/icons/item_booster_gold.png` | Item icon: Golden Charm | integrated |
| AR-250 | `icon.item.booster_xp` | 128×128 | `assets/icons/item_booster_xp.png` | Item icon: Scholar's Seal | integrated |
| AR-251 | `icon.item.booster_might` | 128×128 | `assets/icons/item_booster_might.png` | Item icon: War Horn | integrated |
| AR-252 | `icon.item.booster_ward` | 128×128 | `assets/icons/item_booster_ward.png` | Item icon: Iron Ward | integrated |
| AR-253 | `vfx.heal` | 960×128 | `assets/abilities/common/heal.png` | Heal effect | integrated |
| AR-254 | `vfx.revive` | 1536×192 | `assets/abilities/common/revive.png` | Revive effect (Phoenix Feather) | integrated |
| AR-255 | `vfx.buff` | 512×96 | `assets/abilities/common/buff.png` | Buff effect | integrated |
| AR-256 | `vfx.debuff` | 512×96 | `assets/abilities/common/debuff.png` | Debuff effect | integrated |
| AR-257 | `vfx.slash.fire` | 768×128 | `assets/abilities/slash/fire.png` | Slash effect: fire | integrated |
| AR-258 | `vfx.slash.water` | 768×128 | `assets/abilities/slash/water.png` | Slash effect: water | integrated |
| AR-259 | `vfx.slash.earth` | 768×128 | `assets/abilities/slash/earth.png` | Slash effect: earth | integrated |
| AR-260 | `vfx.slash.thunder` | 768×128 | `assets/abilities/slash/thunder.png` | Slash effect: thunder | integrated |
| AR-261 | `vfx.slash.light` | 768×128 | `assets/abilities/slash/light.png` | Slash effect: light | integrated |
| AR-262 | `vfx.slash.dark` | 768×128 | `assets/abilities/slash/dark.png` | Slash effect: dark | integrated |
| AR-263 | `icon.kingdom_points` | 128×128 | `assets/icons/kingdom_points.png` | Kingdom points icon | integrated |
| AR-264 | `hero.brann.t1.move` | 576×96 | `assets/heroes/brann/sprites/t1_move.png` | Brann T1 Ember Recruit: combat move | integrated |
| AR-265 | `hero.brann.t1.skill` | 768×96 | `assets/heroes/brann/sprites/t1_skill.png` | Brann T1 Ember Recruit: combat skill | integrated |
| AR-266 | `hero.brann.t1.burst` | 1152×96 | `assets/heroes/brann/sprites/t1_burst.png` | Brann T1 Ember Recruit: combat burst | integrated |
| AR-267 | `hero.brann.t1.hurt` | 288×96 | `assets/heroes/brann/sprites/t1_hurt.png` | Brann T1 Ember Recruit: combat hurt | integrated |
| AR-268 | `hero.brann.t1.ko` | 576×96 | `assets/heroes/brann/sprites/t1_ko.png` | Brann T1 Ember Recruit: combat ko | integrated |
| AR-269 | `hero.brann.t1.victory` | 768×96 | `assets/heroes/brann/sprites/t1_victory.png` | Brann T1 Ember Recruit: combat victory | integrated |
| AR-270 | `hero.brann.t1.revive` | 768×96 | `assets/heroes/brann/sprites/t1_revive.png` | Brann T1 Ember Recruit: combat revive | integrated |
| AR-318 | `hero.brann.t1.attack` | 576×96 | `assets/heroes/brann/sprites/t1_attack.png` | Brann T1 Ember Recruit: normal attack | requested |
| AR-271 | `icon.nav.forge` | 192×192 | `assets/icons/nav_forge.png` | Nav icon: Forge (HD) | integrated |

## Batch 7: soul stone icons (Zane, 2026-12-21)

Monsters now drop **soul stones** in their element's colour: Fire red, Water blue, Earth green, Thunder yellow, Light white, Dark (shadow) purple. Five sizes: Soul Mote, Soul Shard, Soul Stone, Soul Crystal, Soul Heart. Paint 30 icons (6 colours × 5 sizes) as one family, HD painted, not pixel art. The game adds the Cracked and Radiant looks on top, so paint only the clean stone. Work these in after P5 of CHATGPT_PRIORITIES.md.

| Request | Asset id | Size | Path | What | Status |
| --- | --- | --- | --- | --- | --- |
| AR-272 | `icon.soul.fire.1` | 128×128 | `assets/icons/soul/fire_1.png` | Soul stone icon: Ember Soul Mote (fire, size 1) | integrated |
| AR-273 | `icon.soul.fire.2` | 128×128 | `assets/icons/soul/fire_2.png` | Soul stone icon: Ember Soul Shard (fire, size 2) | integrated |
| AR-274 | `icon.soul.fire.3` | 128×128 | `assets/icons/soul/fire_3.png` | Soul stone icon: Ember Soul Stone (fire, size 3) | integrated |
| AR-275 | `icon.soul.fire.4` | 128×128 | `assets/icons/soul/fire_4.png` | Soul stone icon: Ember Soul Crystal (fire, size 4) | integrated |
| AR-276 | `icon.soul.fire.5` | 128×128 | `assets/icons/soul/fire_5.png` | Soul stone icon: Ember Soul Heart (fire, size 5) | integrated |
| AR-277 | `icon.soul.water.1` | 128×128 | `assets/icons/soul/water_1.png` | Soul stone icon: Tide Soul Mote (water, size 1) | integrated |
| AR-278 | `icon.soul.water.2` | 128×128 | `assets/icons/soul/water_2.png` | Soul stone icon: Tide Soul Shard (water, size 2) | integrated |
| AR-279 | `icon.soul.water.3` | 128×128 | `assets/icons/soul/water_3.png` | Soul stone icon: Tide Soul Stone (water, size 3) | integrated |
| AR-280 | `icon.soul.water.4` | 128×128 | `assets/icons/soul/water_4.png` | Soul stone icon: Tide Soul Crystal (water, size 4) | integrated |
| AR-281 | `icon.soul.water.5` | 128×128 | `assets/icons/soul/water_5.png` | Soul stone icon: Tide Soul Heart (water, size 5) | integrated |
| AR-282 | `icon.soul.earth.1` | 128×128 | `assets/icons/soul/earth_1.png` | Soul stone icon: Verdant Soul Mote (earth, size 1) | integrated |
| AR-283 | `icon.soul.earth.2` | 128×128 | `assets/icons/soul/earth_2.png` | Soul stone icon: Verdant Soul Shard (earth, size 2) | integrated |
| AR-284 | `icon.soul.earth.3` | 128×128 | `assets/icons/soul/earth_3.png` | Soul stone icon: Verdant Soul Stone (earth, size 3) | integrated |
| AR-285 | `icon.soul.earth.4` | 128×128 | `assets/icons/soul/earth_4.png` | Soul stone icon: Verdant Soul Crystal (earth, size 4) | integrated |
| AR-286 | `icon.soul.earth.5` | 128×128 | `assets/icons/soul/earth_5.png` | Soul stone icon: Verdant Soul Heart (earth, size 5) | integrated |
| AR-287 | `icon.soul.thunder.1` | 128×128 | `assets/icons/soul/thunder_1.png` | Soul stone icon: Storm Soul Mote (thunder, size 1) | integrated |
| AR-288 | `icon.soul.thunder.2` | 128×128 | `assets/icons/soul/thunder_2.png` | Soul stone icon: Storm Soul Shard (thunder, size 2) | integrated |
| AR-289 | `icon.soul.thunder.3` | 128×128 | `assets/icons/soul/thunder_3.png` | Soul stone icon: Storm Soul Stone (thunder, size 3) | integrated |
| AR-290 | `icon.soul.thunder.4` | 128×128 | `assets/icons/soul/thunder_4.png` | Soul stone icon: Storm Soul Crystal (thunder, size 4) | integrated |
| AR-291 | `icon.soul.thunder.5` | 128×128 | `assets/icons/soul/thunder_5.png` | Soul stone icon: Storm Soul Heart (thunder, size 5) | integrated |
| AR-292 | `icon.soul.light.1` | 128×128 | `assets/icons/soul/light_1.png` | Soul stone icon: Dawn Soul Mote (light, size 1) | integrated |
| AR-293 | `icon.soul.light.2` | 128×128 | `assets/icons/soul/light_2.png` | Soul stone icon: Dawn Soul Shard (light, size 2) | integrated |
| AR-294 | `icon.soul.light.3` | 128×128 | `assets/icons/soul/light_3.png` | Soul stone icon: Dawn Soul Stone (light, size 3) | integrated |
| AR-295 | `icon.soul.light.4` | 128×128 | `assets/icons/soul/light_4.png` | Soul stone icon: Dawn Soul Crystal (light, size 4) | integrated |
| AR-296 | `icon.soul.light.5` | 128×128 | `assets/icons/soul/light_5.png` | Soul stone icon: Dawn Soul Heart (light, size 5) | integrated |
| AR-297 | `icon.soul.dark.1` | 128×128 | `assets/icons/soul/dark_1.png` | Soul stone icon: Shadow Soul Mote (dark, size 1) | integrated |
| AR-298 | `icon.soul.dark.2` | 128×128 | `assets/icons/soul/dark_2.png` | Soul stone icon: Shadow Soul Shard (dark, size 2) | integrated |
| AR-299 | `icon.soul.dark.3` | 128×128 | `assets/icons/soul/dark_3.png` | Soul stone icon: Shadow Soul Stone (dark, size 3) | integrated |
| AR-300 | `icon.soul.dark.4` | 128×128 | `assets/icons/soul/dark_4.png` | Soul stone icon: Shadow Soul Crystal (dark, size 4) | integrated |
| AR-301 | `icon.soul.dark.5` | 128×128 | `assets/icons/soul/dark_5.png` | Soul stone icon: Shadow Soul Heart (dark, size 5) | integrated |

## Batch 5, main menu scene (requested by Zane 2026-12-21)

Zane redesigned the main menu (sketch in the project thread): level panel and currency on top, five tall unit cards that show a zoomed-in bust of each unit's splash art with just the name, a Quests pill you swipe to change mode, then the Village / Units / Summon / Forge / Team buttons. The screen is built and running.

**Scene cohesion rule (Zane, applies to all art from now on):** every screen must read as ONE finished picture, not separate images pasted together. When you paint a background, banner, frame or icon for a screen, design it against the whole screen: shared light direction, palette, line weight and shading style with the splash art, and leave calm space exactly where the UI sits (each request says where). Zane felt the current menu imagery does not suit together. The current `bg.hub` summoning-circle art and the square mode banners stay in the files, but the menu now asks for `bg.menu` and `ui.modepill.*` instead.

**Splash art and the menu cards:** the menu crops each splash to the face and upper body using the `focus` point in ASSET_REGISTRY.json (percent of width and height where the face is). Keep faces in the top fifth of the canvas, roughly centred, and add a `focus` value to each new splash you deliver.

#### AR-197 · Main menu scene: the Gate of Legends

- **Asset ID:** `bg.menu`
- **Path:** `public/assets/backgrounds/menu.png`
- **Size:** 1080x1920 px
- **Format:** PNG, opaque, painted illustration (smooth, bold anime style like the splash art)
- **Animation:** Static image
- **Priority:** P0
- **Status:** delivered (owner review pending)
- **Description:** The main menu backdrop, replacing bg.hub on the menu. A grand fortress gate seen from the front: two tall stone towers with gold trim and teal banners, a huge arched gateway between them with a softly glowing teal rune portal, a warm sunrise sky behind, a little mist at the bottom. Clean, sleek bold anime style, same line weight and cel shading as the splash art; not pixel art. It must work as ONE picture with the UI on top: the five unit cards cover the middle 60% of the height, the level and currency panels sit in the top 12%, the Quest pill and menu buttons cover the bottom 25%. So put the towers and banners at the left and right edges and the top of the arch above the cards, keep the middle calm and slightly darker. No text, no characters.

#### AR-198 · Menu mode pill: Quest

- **Asset ID:** `ui.modepill.quest`
- **Path:** `public/assets/ui/modes/pill_quest.png`
- **Size:** 900x276 px
- **Format:** PNG, opaque, painted illustration (smooth, bold anime style like the splash art)
- **Animation:** Static image
- **Priority:** P0
- **Status:** delivered (owner review pending)
- **Description:** Wide banner shown inside the rounded pill below the unit cards on the main menu: an armoured war party marching out of the gate toward a distant orc war camp on a hill. The game draws the mode name in big gold letters across the middle and a one-line caption at the bottom, so keep the centre band calm and put the detail at the left and right. Part of ONE composed menu scene with bg.menu: same light direction (warm sunrise from behind the gate), same palette (teal #1d5552, forest green, gold #c9a54a trim, warm amber sky), same line weight and bold anime cel shading as the splash art. No text.

#### AR-199 · Menu mode pill: Expeditions

- **Asset ID:** `ui.modepill.expeditions`
- **Path:** `public/assets/ui/modes/pill_expeditions.png`
- **Size:** 900x276 px
- **Format:** PNG, opaque, painted illustration (smooth, bold anime style like the splash art)
- **Animation:** Static image
- **Priority:** P0
- **Status:** delivered (owner review pending)
- **Description:** Wide banner shown inside the rounded pill below the unit cards on the main menu: a pack mule and two scouts setting off along a forest road with a map and lantern. The game draws the mode name in big gold letters across the middle and a one-line caption at the bottom, so keep the centre band calm and put the detail at the left and right. Part of ONE composed menu scene with bg.menu: same light direction (warm sunrise from behind the gate), same palette (teal #1d5552, forest green, gold #c9a54a trim, warm amber sky), same line weight and bold anime cel shading as the splash art. No text.

#### AR-200 · Menu mode pill: World Map

- **Asset ID:** `ui.modepill.world_map`
- **Path:** `public/assets/ui/modes/pill_world_map.png`
- **Size:** 900x276 px
- **Format:** PNG, opaque, painted illustration (smooth, bold anime style like the splash art)
- **Animation:** Static image
- **Priority:** P1
- **Status:** delivered (owner review pending)
- **Description:** Wide banner shown inside the rounded pill below the unit cards on the main menu: an old parchment map on a table with a compass and gold pins, regions glowing. The game draws the mode name in big gold letters across the middle and a one-line caption at the bottom, so keep the centre band calm and put the detail at the left and right. Part of ONE composed menu scene with bg.menu: same light direction (warm sunrise from behind the gate), same palette (teal #1d5552, forest green, gold #c9a54a trim, warm amber sky), same line weight and bold anime cel shading as the splash art. No text.

#### AR-201 · Menu mode pill: Dungeons

- **Asset ID:** `ui.modepill.dungeons`
- **Path:** `public/assets/ui/modes/pill_dungeons.png`
- **Size:** 900x276 px
- **Format:** PNG, opaque, painted illustration (smooth, bold anime style like the splash art)
- **Animation:** Static image
- **Priority:** P1
- **Status:** delivered (owner review pending)
- **Description:** Wide banner shown inside the rounded pill below the unit cards on the main menu: a dark stone stairway descending into a crystal-lit cave. The game draws the mode name in big gold letters across the middle and a one-line caption at the bottom, so keep the centre band calm and put the detail at the left and right. Part of ONE composed menu scene with bg.menu: same light direction (warm sunrise from behind the gate), same palette (teal #1d5552, forest green, gold #c9a54a trim, warm amber sky), same line weight and bold anime cel shading as the splash art. No text.

#### AR-202 · Menu mode pill: Raids

- **Asset ID:** `ui.modepill.raids`
- **Path:** `public/assets/ui/modes/pill_raids.png`
- **Size:** 900x276 px
- **Format:** PNG, opaque, painted illustration (smooth, bold anime style like the splash art)
- **Animation:** Static image
- **Priority:** P1
- **Status:** delivered (owner review pending)
- **Description:** Wide banner shown inside the rounded pill below the unit cards on the main menu: a colossal orc warlord silhouette over a burning fortress. The game draws the mode name in big gold letters across the middle and a one-line caption at the bottom, so keep the centre band calm and put the detail at the left and right. Part of ONE composed menu scene with bg.menu: same light direction (warm sunrise from behind the gate), same palette (teal #1d5552, forest green, gold #c9a54a trim, warm amber sky), same line weight and bold anime cel shading as the splash art. No text.

## Batch 4, quest map (requested by Zane 2026-12-21)

Zane wants the Quest screen to be a painted map: a splash-style illustration in the back, enemy camps with a name plate and energy cost on top, opening one after another as they are cleared. The game draws the plates, text, trail and status tags itself; these assets are the art underneath. Keep everything original (no copying any other game's map, names or logos). Batch 3 items that are still `requested` below can wait until these are done.

#### AR-192 · Quest map: Chapter 1, The Whispering Wilds

- **Asset ID:** `map.chapter.1`
- **Path:** `public/assets/maps/chapter_1.png`
- **Size:** 1080x1920 px
- **Format:** PNG, opaque, painted illustration (smooth, same bold anime style as the splash art)
- **Animation:** Static image
- **Priority:** P0
- **Status:** delivered (owner review pending)
- **Description:** Portrait painted quest map for chapter 1, seen from high above like a fantasy world map. Bottom: green meadow and a forest path where the adventure starts. Middle: a river with old stone ruins, then a dark shadowed grove. Top: scorched brown orc frontier land with a smoking war camp and jagged purple-grey mountains, stormy sky. Leave calm, readable patches at roughly these points (percent of width, height) because camp markers and name plates are drawn on top: (30,80) (68,62) (32,44) (64,24). Rich painted illustration in the same bold anime style as the splash art, not pixel art. Original design, no text on the image.

#### AR-193 · Quest map marker: enemy camp

- **Asset ID:** `icon.map.camp`
- **Path:** `public/assets/icons/map_camp.png`
- **Size:** 144x144 px
- **Format:** PNG, transparent background, painted illustration (smooth, same bold anime style as the splash art)
- **Animation:** Static image
- **Priority:** P0
- **Status:** delivered (owner review pending)
- **Description:** Map marker for a normal quest stage: a small enemy war camp (two hide tents, a spiked palisade, a torch and a crude red war banner), seen from above at a 3/4 angle. Readable at 72x72. Transparent background, soft shadow under it.

#### AR-194 · Quest map marker: boss stronghold

- **Asset ID:** `icon.map.camp_boss`
- **Path:** `public/assets/icons/map_camp_boss.png`
- **Size:** 192x192 px
- **Format:** PNG, transparent background, painted illustration (smooth, same bold anime style as the splash art)
- **Animation:** Static image
- **Priority:** P0
- **Status:** delivered (owner review pending)
- **Description:** Map marker for a boss stage: a larger orc stronghold (wooden fort with a skull gate, two torches, glowing red war banner, smoke). Same style as icon.map.camp but bigger and more menacing. Transparent background, soft shadow.

#### AR-195 · Quest map name plate (9-slice)

- **Asset ID:** `ui.map.plate`
- **Path:** `public/assets/ui/map_plate.png`
- **Size:** 240x72 px
- **Format:** PNG, transparent background, painted illustration (smooth, same bold anime style as the splash art)
- **Animation:** Static image
- **Priority:** P1
- **Status:** delivered (owner review pending)
- **Description:** Name plate frame for a map camp: a dark slate banner with ornate gold corner trim, like the other ui.skin frames, 9-slice with 24px corners. The camp title and energy cost are drawn on top as text, so the middle must be plain and dark.

#### AR-196 · Energy icon

- **Asset ID:** `icon.energy`
- **Path:** `public/assets/icons/energy.png`
- **Size:** 64x64 px
- **Format:** PNG, transparent background, painted illustration (smooth, same bold anime style as the splash art)
- **Animation:** Static image
- **Priority:** P0
- **Status:** delivered (owner review pending)
- **Description:** Energy icon: a small teal-and-gold lightning bolt inside a round gold-rimmed badge, matching the gem and gold currency icons. Transparent.

## Batch 3, app icon, loading screen, sparkle, UI skin and village (requested by Zane 2026-12-21)

Zane wants the game to feel clean and polished, like a big studio release, and is now testing it as an Android app on his phone.
Claude has built every screen as a template with placeholder blocks; each piece below replaces a placeholder with no code changes.
Order: 1) the app icon, loading background and tap sparkle, 2) the UI skin frames, 3) finish batch 1b (Amtrix and the six starters), 4) village backgrounds and buildings, 5) icons.
For the app icon, Zane asked for an M in the teal and gold style. Claude regenerates the Android launcher icons from `ui.app_icon` and `ui.app_icon_foreground` on the next app build.

### App icon, loading screen and tap sparkle (do these first)

#### AR-116 · App icon (launcher)

- **Asset ID:** `ui.app_icon`
- **Path:** `public/assets/ui/app_icon.png`
- **Size:** 1024x1024 px
- **Format:** PNG, opaque, painted, smooth
- **Animation:** Static image
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** The Mythic Saga phone app icon. A bold, clean letter M in gold (#f3d98a to #c9a54a gradient, slight bevel) on a deep teal (#1d5552 to #0b1420) rounded-square field, with a faint magic-chain or rune ring behind the M and a small teal glow. Must read clearly at 48x48 on a phone home screen: no small text, no thin lines. Painted (smooth) style is fine, it does not have to be pixel art. Opaque, full square (Android masks the corners).

#### AR-117 · App icon foreground layer (adaptive)

- **Asset ID:** `ui.app_icon_foreground`
- **Path:** `public/assets/ui/app_icon_foreground.png`
- **Size:** 1024x1024 px
- **Format:** PNG, transparent background, painted, smooth
- **Animation:** Static image
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** The same gold M as ui.app_icon but alone on a transparent background, for Android adaptive icons. Keep the M inside the centre 66% (about 676x676) because launchers crop the edges. Claude puts it over the teal background automatically.

#### AR-118 · Loading screen background

- **Asset ID:** `bg.loading`
- **Path:** `public/assets/backgrounds/loading.png`
- **Size:** 640x360 px
- **Format:** PNG, opaque, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** Loading screen scene shown for 1 to 3 seconds when the game opens. Night sky over the Orc Frontier with a glowing teal summoning circle and floating golden runes, very dark at the edges. The centre must stay calm and dark: the logo and a progress bar sit on top of it. Pixel art. Match the existing logo and menu art: dark teal (#1d5552) and forest green with gold (#c9a54a / #f3d98a) trim, fantasy frontier feel.

#### AR-119 · Tap sparkle

- **Asset ID:** `vfx.tap`
- **Path:** `public/assets/vfx/tap_sparkle.png`
- **Size:** 512x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 8 frames of 64x64 in one row, 16 fps, plays once
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** A small sparkle burst played wherever the player taps the screen. A gold four-point star flash that opens into a ring with a few teal and gold sparks flying out, then fades. 8 frames of 64x64 in one row, transparent, centred, quick (plays in about half a second). Subtle, not distracting, it plays on every tap.

### Main menu mode banners and Team icon (new main menu, Zane 2026-12-21)

The main menu now has a team strip of tall splash cards on top, a swipeable mode carousel in the middle and a bottom dock. The team cards use each unit's splash art (batch 1b). The carousel needs these banners.

#### AR-186 · Main menu mode banner: Quest

- **Asset ID:** `ui.mode.quest`
- **Path:** `public/assets/ui/modes/quest.png`
- **Size:** 340x220 px
- **Format:** PNG, opaque, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** Banner art for the swipeable mode carousel in the middle of the main menu: a gate of carved wood and iron with a glowing doorway and crossed swords, the Orc Frontier road beyond. The mode name is drawn by the game in large gold letters below the banner, so do not paint text. Painterly pixel art, framed by the game, keep the subject centred. Match the logo and menu art: teal and forest green with gold trim.

#### AR-187 · Main menu mode banner: Expeditions

- **Asset ID:** `ui.mode.expeditions`
- **Path:** `public/assets/ui/modes/expeditions.png`
- **Size:** 340x220 px
- **Format:** PNG, opaque, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** Banner art for the swipeable mode carousel in the middle of the main menu: a pack mule, lanterns and a winding trail into misty frontier hills, with a pickaxe and map. The mode name is drawn by the game in large gold letters below the banner, so do not paint text. Painterly pixel art, framed by the game, keep the subject centred. Match the logo and menu art: teal and forest green with gold trim.

#### AR-188 · Main menu mode banner: World Map

- **Asset ID:** `ui.mode.world_map`
- **Path:** `public/assets/ui/modes/world_map.png`
- **Size:** 340x220 px
- **Format:** PNG, opaque, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** Banner art for the swipeable mode carousel in the middle of the main menu: an unrolled painted map of the regions with a compass and pins, mountains and forest in the background. The mode name is drawn by the game in large gold letters below the banner, so do not paint text. Painterly pixel art, framed by the game, keep the subject centred. Match the logo and menu art: teal and forest green with gold trim.

#### AR-189 · Main menu mode banner: Dungeons

- **Asset ID:** `ui.mode.dungeons`
- **Path:** `public/assets/ui/modes/dungeons.png`
- **Size:** 340x220 px
- **Format:** PNG, opaque, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** Banner art for the swipeable mode carousel in the middle of the main menu: a dark stone stairway leading under a ruined keep, torches and glowing crystals. The mode name is drawn by the game in large gold letters below the banner, so do not paint text. Painterly pixel art, framed by the game, keep the subject centred. Match the logo and menu art: teal and forest green with gold trim.

#### AR-190 · Main menu mode banner: Raids

- **Asset ID:** `ui.mode.raids`
- **Path:** `public/assets/ui/modes/raids.png`
- **Size:** 340x220 px
- **Format:** PNG, opaque, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** Banner art for the swipeable mode carousel in the middle of the main menu: a massive orc warlord silhouette with a huge axe looming over a burning war camp, red sky. The mode name is drawn by the game in large gold letters below the banner, so do not paint text. Painterly pixel art, framed by the game, keep the subject centred. Match the logo and menu art: teal and forest green with gold trim.

#### AR-191 · Menu icon: Team

- **Asset ID:** `icon.nav.team`
- **Path:** `public/assets/icons/nav_team.png`
- **Size:** 192x192 px
- **Format:** PNG, transparent background, HD painted illustration (not pixel art)
- **Animation:** Static image
- **Priority:** P0
- **Status:** delivered (owner review pending)
- **Description:** HD dock icon: three shields under a teal banner on matching calm circular navy-teal base and gold rim. No text. Matches P2 dock.

### UI skin (nine-slice frames)

#### AR-120 · UI skin: Panel frame

- **Asset ID:** `ui.skin.panel`
- **Path:** `public/assets/ui/skin/panel.png`
- **Size:** 96x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** integrated (awaiting Zane approval)
- **Description:** Frame art for the main content panel used on every screen (cards with lists, unit details, village panels). Nine-slice: the outer 24px on each side are the corners and edges, the centre stretches, so keep the middle plain. Pixel art, transparent outside the frame. Match the existing logo and menu art: dark teal (#1d5552) and forest green with gold (#c9a54a / #f3d98a) trim, fantasy frontier feel.

#### AR-121 · UI skin: Pop-up window frame

- **Asset ID:** `ui.skin.modal`
- **Path:** `public/assets/ui/skin/modal.png`
- **Size:** 96x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** integrated (awaiting Zane approval)
- **Description:** Frame art for pop-up dialogs (building upgrade, summon results, settings). A little more ornate than the panel. Nine-slice: the outer 24px on each side are the corners and edges, the centre stretches, so keep the middle plain. Pixel art, transparent outside the frame. Match the existing logo and menu art: dark teal (#1d5552) and forest green with gold (#c9a54a / #f3d98a) trim, fantasy frontier feel.

#### AR-122 · UI skin: Button

- **Asset ID:** `ui.skin.button`
- **Path:** `public/assets/ui/skin/button.png`
- **Size:** 48x48 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** integrated (awaiting Zane approval)
- **Description:** Frame art for normal buttons (Cancel, Recall, Team). Dark slate-blue with a thin gold rim. Nine-slice: the outer 16px on each side are the corners and edges, the centre stretches, so keep the middle plain. Pixel art, transparent outside the frame. Match the existing logo and menu art: dark teal (#1d5552) and forest green with gold (#c9a54a / #f3d98a) trim, fantasy frontier feel.

#### AR-123 · UI skin: Primary button

- **Asset ID:** `ui.skin.button_primary`
- **Path:** `public/assets/ui/skin/button_primary.png`
- **Size:** 48x48 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** integrated (awaiting Zane approval)
- **Description:** Frame art for main action buttons (Summon, Build, Claim, Craft). Teal-green with a bright gold rim. Nine-slice: the outer 16px on each side are the corners and edges, the centre stretches, so keep the middle plain. Pixel art, transparent outside the frame. Match the existing logo and menu art: dark teal (#1d5552) and forest green with gold (#c9a54a / #f3d98a) trim, fantasy frontier feel.

#### AR-124 · UI skin: Main menu tile

- **Asset ID:** `ui.skin.nav_tile`
- **Path:** `public/assets/ui/skin/nav_tile.png`
- **Size:** 96x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** integrated (awaiting Zane approval)
- **Description:** Frame art for the nine main menu tiles behind each nav icon. Nine-slice: the outer 24px on each side are the corners and edges, the centre stretches, so keep the middle plain. Pixel art, transparent outside the frame. Match the existing logo and menu art: dark teal (#1d5552) and forest green with gold (#c9a54a / #f3d98a) trim, fantasy frontier feel.

#### AR-125 · UI skin: Top bar

- **Asset ID:** `ui.skin.topbar`
- **Path:** `public/assets/ui/skin/topbar.png`
- **Size:** 640x48 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** integrated (awaiting Zane approval)
- **Description:** Frame art for the header bar at the top of every screen with the Back button, screen title and gem and gold counters. Stretched to the full screen width, so keep detail at the ends. The image is stretched to the screen width. Pixel art, transparent outside the frame. Match the existing logo and menu art: dark teal (#1d5552) and forest green with gold (#c9a54a / #f3d98a) trim, fantasy frontier feel.

#### AR-126 · UI skin: Unit tile frame

- **Asset ID:** `ui.skin.unit_frame`
- **Path:** `public/assets/ui/skin/unit_frame.png`
- **Size:** 48x48 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** integrated (awaiting Zane approval)
- **Description:** Frame art for the square frame around unit portraits in lists. Neutral gold so the element colour can show inside. Nine-slice: the outer 16px on each side are the corners and edges, the centre stretches, so keep the middle plain. Pixel art, transparent outside the frame. Match the existing logo and menu art: dark teal (#1d5552) and forest green with gold (#c9a54a / #f3d98a) trim, fantasy frontier feel.

#### AR-127 · UI skin: Loading bar frame

- **Asset ID:** `ui.skin.loading_bar`
- **Path:** `public/assets/ui/skin/loading_bar.png`
- **Size:** 96x24 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** integrated (awaiting Zane approval)
- **Description:** Frame art for the frame around the loading progress bar. Thin gold frame with small rune caps at both ends; the inside is transparent because the fill draws under it. Nine-slice: the outer 6px on each side are the corners and edges, the centre stretches, so keep the middle plain. Pixel art, transparent outside the frame. Match the existing logo and menu art: dark teal (#1d5552) and forest green with gold (#c9a54a / #f3d98a) trim, fantasy frontier feel.

### Village, expedition and forge backgrounds

#### AR-118 · Loading screen background

- **Asset ID:** `bg.loading`
- **Path:** `public/assets/backgrounds/loading.png`
- **Size:** 640x360 px
- **Format:** PNG, opaque, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** delivered
- **Description:** Loading screen scene shown for 1 to 3 seconds when the game opens. Night sky over the Orc Frontier with a glowing teal summoning circle and floating golden runes, very dark at the edges. The centre must stay calm and dark: the logo and a progress bar sit on top of it. Pixel art. Match the existing logo and menu art: dark teal (#1d5552) and forest green with gold (#c9a54a / #f3d98a) trim, fantasy frontier feel.

#### AR-128 · Village background

- **Asset ID:** `bg.village`
- **Path:** `public/assets/backgrounds/village.png`
- **Size:** 640x360 px
- **Format:** PNG, opaque, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** integrated (awaiting Zane approval)
- **Description:** Village screen background: a grassy frontier valley seen from above, a river at one side, forest edges, warm daylight. Mostly calm open grass in the middle: buildings are drawn on top in a 5x3 grid. Pixel art, dark enough for panels on top.

#### AR-129 · Expeditions background

- **Asset ID:** `bg.expeditions`
- **Path:** `public/assets/backgrounds/expeditions.png`
- **Size:** 640x360 px
- **Format:** PNG, opaque, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** integrated (awaiting Zane approval)
- **Description:** Expeditions screen background: a map table in the Expedition Hall with a frontier map, compass and candles, dim and warm. Pixel art, dark enough for panels on top.

#### AR-130 · Forge background

- **Asset ID:** `bg.forge`
- **Path:** `public/assets/backgrounds/forge.png`
- **Size:** 640x360 px
- **Format:** PNG, opaque, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** integrated (awaiting Zane approval)
- **Description:** Blacksmith forge background: anvil, glowing furnace, racks of weapons, dark with orange firelight. Pixel art, dark enough for panels on top.

### Village buildings

#### AR-131 · Village: empty building plot

- **Asset ID:** `building.empty_plot`
- **Path:** `public/assets/village/empty_plot.png`
- **Size:** 64x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** integrated (awaiting Zane approval)
- **Description:** An empty building plot on grass: a square of packed dirt with wooden stakes, a rope and a small wooden sign. Seen from a 3/4 top-down angle like the buildings. 64x64 pixel art, transparent.

#### AR-132 · Village: Town Hall level 1

- **Asset ID:** `building.town_hall.l1`
- **Path:** `public/assets/village/town_hall_l1.png`
- **Size:** 64x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** integrated (awaiting Zane approval)
- **Description:** Town Hall at level 1 of 5: a timber longhouse with a banner (level 1) growing into a stone keep with towers and gold roofs (level 5). Each level should look a little bigger and richer than the last. Seen from a 3/4 top-down angle, sitting on a small patch of ground. 64x64 pixel art, transparent background. Levels without art reuse the nearest lower level, so levels 1 and 5 matter most.

#### AR-133 · Village: Town Hall level 2

- **Asset ID:** `building.town_hall.l2`
- **Path:** `public/assets/village/town_hall_l2.png`
- **Size:** 64x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P2
- **Status:** requested
- **Description:** Town Hall at level 2 of 5: a timber longhouse with a banner (level 1) growing into a stone keep with towers and gold roofs (level 5). Each level should look a little bigger and richer than the last. Seen from a 3/4 top-down angle, sitting on a small patch of ground. 64x64 pixel art, transparent background. Levels without art reuse the nearest lower level, so levels 1 and 5 matter most.

#### AR-134 · Village: Town Hall level 3

- **Asset ID:** `building.town_hall.l3`
- **Path:** `public/assets/village/town_hall_l3.png`
- **Size:** 64x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P2
- **Status:** requested
- **Description:** Town Hall at level 3 of 5: a timber longhouse with a banner (level 1) growing into a stone keep with towers and gold roofs (level 5). Each level should look a little bigger and richer than the last. Seen from a 3/4 top-down angle, sitting on a small patch of ground. 64x64 pixel art, transparent background. Levels without art reuse the nearest lower level, so levels 1 and 5 matter most.

#### AR-135 · Village: Town Hall level 4

- **Asset ID:** `building.town_hall.l4`
- **Path:** `public/assets/village/town_hall_l4.png`
- **Size:** 64x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P2
- **Status:** requested
- **Description:** Town Hall at level 4 of 5: a timber longhouse with a banner (level 1) growing into a stone keep with towers and gold roofs (level 5). Each level should look a little bigger and richer than the last. Seen from a 3/4 top-down angle, sitting on a small patch of ground. 64x64 pixel art, transparent background. Levels without art reuse the nearest lower level, so levels 1 and 5 matter most.

#### AR-136 · Village: Town Hall level 5

- **Asset ID:** `building.town_hall.l5`
- **Path:** `public/assets/village/town_hall_l5.png`
- **Size:** 64x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** integrated (awaiting Zane approval)
- **Description:** Town Hall at level 5 of 5: a timber longhouse with a banner (level 1) growing into a stone keep with towers and gold roofs (level 5). Each level should look a little bigger and richer than the last. Seen from a 3/4 top-down angle, sitting on a small patch of ground. 64x64 pixel art, transparent background. Levels without art reuse the nearest lower level, so levels 1 and 5 matter most.

#### AR-137 · Village: Gold Mine level 1

- **Asset ID:** `building.gold_mine.l1`
- **Path:** `public/assets/village/gold_mine_l1.png`
- **Size:** 64x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** integrated (awaiting Zane approval)
- **Description:** Gold Mine at level 1 of 5: a mine entrance in a rocky hill with a cart of gold nuggets; higher levels add rails, a crane and more gold. Each level should look a little bigger and richer than the last. Seen from a 3/4 top-down angle, sitting on a small patch of ground. 64x64 pixel art, transparent background. Levels without art reuse the nearest lower level, so levels 1 and 5 matter most.

#### AR-138 · Village: Gold Mine level 2

- **Asset ID:** `building.gold_mine.l2`
- **Path:** `public/assets/village/gold_mine_l2.png`
- **Size:** 64x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P2
- **Status:** requested
- **Description:** Gold Mine at level 2 of 5: a mine entrance in a rocky hill with a cart of gold nuggets; higher levels add rails, a crane and more gold. Each level should look a little bigger and richer than the last. Seen from a 3/4 top-down angle, sitting on a small patch of ground. 64x64 pixel art, transparent background. Levels without art reuse the nearest lower level, so levels 1 and 5 matter most.

#### AR-139 · Village: Gold Mine level 3

- **Asset ID:** `building.gold_mine.l3`
- **Path:** `public/assets/village/gold_mine_l3.png`
- **Size:** 64x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P2
- **Status:** requested
- **Description:** Gold Mine at level 3 of 5: a mine entrance in a rocky hill with a cart of gold nuggets; higher levels add rails, a crane and more gold. Each level should look a little bigger and richer than the last. Seen from a 3/4 top-down angle, sitting on a small patch of ground. 64x64 pixel art, transparent background. Levels without art reuse the nearest lower level, so levels 1 and 5 matter most.

#### AR-140 · Village: Gold Mine level 4

- **Asset ID:** `building.gold_mine.l4`
- **Path:** `public/assets/village/gold_mine_l4.png`
- **Size:** 64x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P2
- **Status:** requested
- **Description:** Gold Mine at level 4 of 5: a mine entrance in a rocky hill with a cart of gold nuggets; higher levels add rails, a crane and more gold. Each level should look a little bigger and richer than the last. Seen from a 3/4 top-down angle, sitting on a small patch of ground. 64x64 pixel art, transparent background. Levels without art reuse the nearest lower level, so levels 1 and 5 matter most.

#### AR-141 · Village: Gold Mine level 5

- **Asset ID:** `building.gold_mine.l5`
- **Path:** `public/assets/village/gold_mine_l5.png`
- **Size:** 64x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** integrated (awaiting Zane approval)
- **Description:** Gold Mine at level 5 of 5: a mine entrance in a rocky hill with a cart of gold nuggets; higher levels add rails, a crane and more gold. Each level should look a little bigger and richer than the last. Seen from a 3/4 top-down angle, sitting on a small patch of ground. 64x64 pixel art, transparent background. Levels without art reuse the nearest lower level, so levels 1 and 5 matter most.

#### AR-142 · Village: Lumber Mill level 1

- **Asset ID:** `building.lumber_mill.l1`
- **Path:** `public/assets/village/lumber_mill_l1.png`
- **Size:** 64x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** integrated (awaiting Zane approval)
- **Description:** Lumber Mill at level 1 of 5: a sawmill with a log pile and a water wheel; higher levels get bigger saws and stacked planks. Each level should look a little bigger and richer than the last. Seen from a 3/4 top-down angle, sitting on a small patch of ground. 64x64 pixel art, transparent background. Levels without art reuse the nearest lower level, so levels 1 and 5 matter most.

#### AR-143 · Village: Lumber Mill level 2

- **Asset ID:** `building.lumber_mill.l2`
- **Path:** `public/assets/village/lumber_mill_l2.png`
- **Size:** 64x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P2
- **Status:** requested
- **Description:** Lumber Mill at level 2 of 5: a sawmill with a log pile and a water wheel; higher levels get bigger saws and stacked planks. Each level should look a little bigger and richer than the last. Seen from a 3/4 top-down angle, sitting on a small patch of ground. 64x64 pixel art, transparent background. Levels without art reuse the nearest lower level, so levels 1 and 5 matter most.

#### AR-144 · Village: Lumber Mill level 3

- **Asset ID:** `building.lumber_mill.l3`
- **Path:** `public/assets/village/lumber_mill_l3.png`
- **Size:** 64x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P2
- **Status:** requested
- **Description:** Lumber Mill at level 3 of 5: a sawmill with a log pile and a water wheel; higher levels get bigger saws and stacked planks. Each level should look a little bigger and richer than the last. Seen from a 3/4 top-down angle, sitting on a small patch of ground. 64x64 pixel art, transparent background. Levels without art reuse the nearest lower level, so levels 1 and 5 matter most.

#### AR-145 · Village: Lumber Mill level 4

- **Asset ID:** `building.lumber_mill.l4`
- **Path:** `public/assets/village/lumber_mill_l4.png`
- **Size:** 64x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P2
- **Status:** requested
- **Description:** Lumber Mill at level 4 of 5: a sawmill with a log pile and a water wheel; higher levels get bigger saws and stacked planks. Each level should look a little bigger and richer than the last. Seen from a 3/4 top-down angle, sitting on a small patch of ground. 64x64 pixel art, transparent background. Levels without art reuse the nearest lower level, so levels 1 and 5 matter most.

#### AR-146 · Village: Lumber Mill level 5

- **Asset ID:** `building.lumber_mill.l5`
- **Path:** `public/assets/village/lumber_mill_l5.png`
- **Size:** 64x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** integrated (awaiting Zane approval)
- **Description:** Lumber Mill at level 5 of 5: a sawmill with a log pile and a water wheel; higher levels get bigger saws and stacked planks. Each level should look a little bigger and richer than the last. Seen from a 3/4 top-down angle, sitting on a small patch of ground. 64x64 pixel art, transparent background. Levels without art reuse the nearest lower level, so levels 1 and 5 matter most.

#### AR-147 · Village: Quarry level 1

- **Asset ID:** `building.quarry.l1`
- **Path:** `public/assets/village/quarry_l1.png`
- **Size:** 64x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** integrated (awaiting Zane approval)
- **Description:** Quarry at level 1 of 5: a stone cutting pit with blocks and a pulley; higher levels have deeper terraces and a crane. Each level should look a little bigger and richer than the last. Seen from a 3/4 top-down angle, sitting on a small patch of ground. 64x64 pixel art, transparent background. Levels without art reuse the nearest lower level, so levels 1 and 5 matter most.

#### AR-148 · Village: Quarry level 2

- **Asset ID:** `building.quarry.l2`
- **Path:** `public/assets/village/quarry_l2.png`
- **Size:** 64x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P2
- **Status:** requested
- **Description:** Quarry at level 2 of 5: a stone cutting pit with blocks and a pulley; higher levels have deeper terraces and a crane. Each level should look a little bigger and richer than the last. Seen from a 3/4 top-down angle, sitting on a small patch of ground. 64x64 pixel art, transparent background. Levels without art reuse the nearest lower level, so levels 1 and 5 matter most.

#### AR-149 · Village: Quarry level 3

- **Asset ID:** `building.quarry.l3`
- **Path:** `public/assets/village/quarry_l3.png`
- **Size:** 64x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P2
- **Status:** requested
- **Description:** Quarry at level 3 of 5: a stone cutting pit with blocks and a pulley; higher levels have deeper terraces and a crane. Each level should look a little bigger and richer than the last. Seen from a 3/4 top-down angle, sitting on a small patch of ground. 64x64 pixel art, transparent background. Levels without art reuse the nearest lower level, so levels 1 and 5 matter most.

#### AR-150 · Village: Quarry level 4

- **Asset ID:** `building.quarry.l4`
- **Path:** `public/assets/village/quarry_l4.png`
- **Size:** 64x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P2
- **Status:** requested
- **Description:** Quarry at level 4 of 5: a stone cutting pit with blocks and a pulley; higher levels have deeper terraces and a crane. Each level should look a little bigger and richer than the last. Seen from a 3/4 top-down angle, sitting on a small patch of ground. 64x64 pixel art, transparent background. Levels without art reuse the nearest lower level, so levels 1 and 5 matter most.

#### AR-151 · Village: Quarry level 5

- **Asset ID:** `building.quarry.l5`
- **Path:** `public/assets/village/quarry_l5.png`
- **Size:** 64x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** integrated (awaiting Zane approval)
- **Description:** Quarry at level 5 of 5: a stone cutting pit with blocks and a pulley; higher levels have deeper terraces and a crane. Each level should look a little bigger and richer than the last. Seen from a 3/4 top-down angle, sitting on a small patch of ground. 64x64 pixel art, transparent background. Levels without art reuse the nearest lower level, so levels 1 and 5 matter most.

#### AR-152 · Village: Expedition Hall level 1

- **Asset ID:** `building.expedition_hall.l1`
- **Path:** `public/assets/village/expedition_hall_l1.png`
- **Size:** 64x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** integrated (awaiting Zane approval)
- **Description:** Expedition Hall at level 1 of 4: a hall with a large map board and banners outside; higher levels add a watchtower and a stable. Each level should look a little bigger and richer than the last. Seen from a 3/4 top-down angle, sitting on a small patch of ground. 64x64 pixel art, transparent background. Levels without art reuse the nearest lower level, so levels 1 and 4 matter most.

#### AR-153 · Village: Expedition Hall level 2

- **Asset ID:** `building.expedition_hall.l2`
- **Path:** `public/assets/village/expedition_hall_l2.png`
- **Size:** 64x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P2
- **Status:** requested
- **Description:** Expedition Hall at level 2 of 4: a hall with a large map board and banners outside; higher levels add a watchtower and a stable. Each level should look a little bigger and richer than the last. Seen from a 3/4 top-down angle, sitting on a small patch of ground. 64x64 pixel art, transparent background. Levels without art reuse the nearest lower level, so levels 1 and 4 matter most.

#### AR-154 · Village: Expedition Hall level 3

- **Asset ID:** `building.expedition_hall.l3`
- **Path:** `public/assets/village/expedition_hall_l3.png`
- **Size:** 64x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P2
- **Status:** requested
- **Description:** Expedition Hall at level 3 of 4: a hall with a large map board and banners outside; higher levels add a watchtower and a stable. Each level should look a little bigger and richer than the last. Seen from a 3/4 top-down angle, sitting on a small patch of ground. 64x64 pixel art, transparent background. Levels without art reuse the nearest lower level, so levels 1 and 4 matter most.

#### AR-155 · Village: Expedition Hall level 4

- **Asset ID:** `building.expedition_hall.l4`
- **Path:** `public/assets/village/expedition_hall_l4.png`
- **Size:** 64x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** integrated (awaiting Zane approval)
- **Description:** Expedition Hall at level 4 of 4: a hall with a large map board and banners outside; higher levels add a watchtower and a stable. Each level should look a little bigger and richer than the last. Seen from a 3/4 top-down angle, sitting on a small patch of ground. 64x64 pixel art, transparent background. Levels without art reuse the nearest lower level, so levels 1 and 4 matter most.

#### AR-156 · Village: Blacksmith level 1

- **Asset ID:** `building.blacksmith.l1`
- **Path:** `public/assets/village/blacksmith_l1.png`
- **Size:** 64x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** integrated (awaiting Zane approval)
- **Description:** Blacksmith at level 1 of 4: a forge with an anvil, chimney smoke and weapon racks; higher levels glow with mana-crystal fire. Each level should look a little bigger and richer than the last. Seen from a 3/4 top-down angle, sitting on a small patch of ground. 64x64 pixel art, transparent background. Levels without art reuse the nearest lower level, so levels 1 and 4 matter most.

#### AR-157 · Village: Blacksmith level 2

- **Asset ID:** `building.blacksmith.l2`
- **Path:** `public/assets/village/blacksmith_l2.png`
- **Size:** 64x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P2
- **Status:** requested
- **Description:** Blacksmith at level 2 of 4: a forge with an anvil, chimney smoke and weapon racks; higher levels glow with mana-crystal fire. Each level should look a little bigger and richer than the last. Seen from a 3/4 top-down angle, sitting on a small patch of ground. 64x64 pixel art, transparent background. Levels without art reuse the nearest lower level, so levels 1 and 4 matter most.

#### AR-158 · Village: Blacksmith level 3

- **Asset ID:** `building.blacksmith.l3`
- **Path:** `public/assets/village/blacksmith_l3.png`
- **Size:** 64x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P2
- **Status:** requested
- **Description:** Blacksmith at level 3 of 4: a forge with an anvil, chimney smoke and weapon racks; higher levels glow with mana-crystal fire. Each level should look a little bigger and richer than the last. Seen from a 3/4 top-down angle, sitting on a small patch of ground. 64x64 pixel art, transparent background. Levels without art reuse the nearest lower level, so levels 1 and 4 matter most.

#### AR-159 · Village: Blacksmith level 4

- **Asset ID:** `building.blacksmith.l4`
- **Path:** `public/assets/village/blacksmith_l4.png`
- **Size:** 64x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** integrated (awaiting Zane approval)
- **Description:** Blacksmith at level 4 of 4: a forge with an anvil, chimney smoke and weapon racks; higher levels glow with mana-crystal fire. Each level should look a little bigger and richer than the last. Seen from a 3/4 top-down angle, sitting on a small patch of ground. 64x64 pixel art, transparent background. Levels without art reuse the nearest lower level, so levels 1 and 4 matter most.

#### AR-160 · Village: Storehouse level 1

- **Asset ID:** `building.storehouse.l1`
- **Path:** `public/assets/village/storehouse_l1.png`
- **Size:** 64x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** integrated (awaiting Zane approval)
- **Description:** Storehouse at level 1 of 5: a barn with crates and barrels; higher levels become a fortified stone warehouse. Each level should look a little bigger and richer than the last. Seen from a 3/4 top-down angle, sitting on a small patch of ground. 64x64 pixel art, transparent background. Levels without art reuse the nearest lower level, so levels 1 and 5 matter most.

#### AR-161 · Village: Storehouse level 2

- **Asset ID:** `building.storehouse.l2`
- **Path:** `public/assets/village/storehouse_l2.png`
- **Size:** 64x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P2
- **Status:** requested
- **Description:** Storehouse at level 2 of 5: a barn with crates and barrels; higher levels become a fortified stone warehouse. Each level should look a little bigger and richer than the last. Seen from a 3/4 top-down angle, sitting on a small patch of ground. 64x64 pixel art, transparent background. Levels without art reuse the nearest lower level, so levels 1 and 5 matter most.

#### AR-162 · Village: Storehouse level 3

- **Asset ID:** `building.storehouse.l3`
- **Path:** `public/assets/village/storehouse_l3.png`
- **Size:** 64x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P2
- **Status:** requested
- **Description:** Storehouse at level 3 of 5: a barn with crates and barrels; higher levels become a fortified stone warehouse. Each level should look a little bigger and richer than the last. Seen from a 3/4 top-down angle, sitting on a small patch of ground. 64x64 pixel art, transparent background. Levels without art reuse the nearest lower level, so levels 1 and 5 matter most.

#### AR-163 · Village: Storehouse level 4

- **Asset ID:** `building.storehouse.l4`
- **Path:** `public/assets/village/storehouse_l4.png`
- **Size:** 64x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P2
- **Status:** requested
- **Description:** Storehouse at level 4 of 5: a barn with crates and barrels; higher levels become a fortified stone warehouse. Each level should look a little bigger and richer than the last. Seen from a 3/4 top-down angle, sitting on a small patch of ground. 64x64 pixel art, transparent background. Levels without art reuse the nearest lower level, so levels 1 and 5 matter most.

#### AR-164 · Village: Storehouse level 5

- **Asset ID:** `building.storehouse.l5`
- **Path:** `public/assets/village/storehouse_l5.png`
- **Size:** 64x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** integrated (awaiting Zane approval)
- **Description:** Storehouse at level 5 of 5: a barn with crates and barrels; higher levels become a fortified stone warehouse. Each level should look a little bigger and richer than the last. Seen from a 3/4 top-down angle, sitting on a small patch of ground. 64x64 pixel art, transparent background. Levels without art reuse the nearest lower level, so levels 1 and 5 matter most.

### Resource, gear and expedition icons

#### AR-165 · Item icon: Frontier Timber

- **Asset ID:** `icon.item.wood`
- **Path:** `public/assets/icons/items/wood.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** integrated (awaiting Zane approval)
- **Description:** Inventory icon for Frontier Timber: Sturdy pine from the Orc Frontier. Used for building and crafting. 32x32 pixel art, transparent, 1px dark outline, readable at 16px.

#### AR-166 · Item icon: Quarry Stone

- **Asset ID:** `icon.item.stone`
- **Path:** `public/assets/icons/items/stone.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** integrated (awaiting Zane approval)
- **Description:** Inventory icon for Quarry Stone: Cut grey stone for walls, halls and forges. 32x32 pixel art, transparent, 1px dark outline, readable at 16px.

#### AR-167 · Item icon: Iron Ore

- **Asset ID:** `icon.item.iron_ore`
- **Path:** `public/assets/icons/items/iron_ore.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** integrated (awaiting Zane approval)
- **Description:** Inventory icon for Iron Ore: Raw ore the blacksmith smelts into blades and armour. 32x32 pixel art, transparent, 1px dark outline, readable at 16px.

#### AR-168 · Item icon: Boar Leather

- **Asset ID:** `icon.item.leather`
- **Path:** `public/assets/icons/items/leather.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** integrated (awaiting Zane approval)
- **Description:** Inventory icon for Boar Leather: Tough hide from frontier boars. Used for light armour. 32x32 pixel art, transparent, 1px dark outline, readable at 16px.

#### AR-169 · Item icon: Sunleaf Herbs

- **Asset ID:** `icon.item.herbs`
- **Path:** `public/assets/icons/items/herbs.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** integrated (awaiting Zane approval)
- **Description:** Inventory icon for Sunleaf Herbs: Healing herbs gathered from bright meadows. 32x32 pixel art, transparent, 1px dark outline, readable at 16px.

#### AR-170 · Item icon: Raw Mana Crystal

- **Asset ID:** `icon.item.crystal`
- **Path:** `public/assets/icons/items/crystal.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** integrated (awaiting Zane approval)
- **Description:** Inventory icon for Raw Mana Crystal: A glowing crystal shard used in charms and high-level buildings. 32x32 pixel art, transparent, 1px dark outline, readable at 16px.

#### AR-171 · Gear icon: Frontier Axe

- **Asset ID:** `icon.gear.frontier_axe`
- **Path:** `public/assets/icons/gear/frontier_axe.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P2
- **Status:** integrated (awaiting Zane approval)
- **Description:** Equipment icon for Frontier Axe (weapon, rarity 1 of 5): A woodcutter's axe that bites just as well into orc shields. 32x32 pixel art, transparent, 1px dark outline. Higher rarity looks more ornate.

#### AR-172 · Gear icon: Oak Staff

- **Asset ID:** `icon.gear.oak_staff`
- **Path:** `public/assets/icons/gear/oak_staff.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P2
- **Status:** integrated (awaiting Zane approval)
- **Description:** Equipment icon for Oak Staff (weapon, rarity 1 of 5): A carved staff that steadies a caster's focus. 32x32 pixel art, transparent, 1px dark outline. Higher rarity looks more ornate.

#### AR-173 · Gear icon: Leather Vest

- **Asset ID:** `icon.gear.leather_vest`
- **Path:** `public/assets/icons/gear/leather_vest.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P2
- **Status:** integrated (awaiting Zane approval)
- **Description:** Equipment icon for Leather Vest (armor, rarity 1 of 5): Light boar-hide armour for scouts and rangers. 32x32 pixel art, transparent, 1px dark outline. Higher rarity looks more ornate.

#### AR-174 · Gear icon: Herb Charm

- **Asset ID:** `icon.gear.herb_charm`
- **Path:** `public/assets/icons/gear/herb_charm.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P2
- **Status:** integrated (awaiting Zane approval)
- **Description:** Equipment icon for Herb Charm (accessory, rarity 1 of 5): A pouch of sunleaf that speeds recovery. 32x32 pixel art, transparent, 1px dark outline. Higher rarity looks more ornate.

#### AR-175 · Gear icon: Iron Longsword

- **Asset ID:** `icon.gear.iron_sword`
- **Path:** `public/assets/icons/gear/iron_sword.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P2
- **Status:** integrated (awaiting Zane approval)
- **Description:** Equipment icon for Iron Longsword (weapon, rarity 2 of 5): A well-balanced frontier blade. 32x32 pixel art, transparent, 1px dark outline. Higher rarity looks more ornate.

#### AR-176 · Gear icon: Iron Mail

- **Asset ID:** `icon.gear.iron_mail`
- **Path:** `public/assets/icons/gear/iron_mail.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P2
- **Status:** integrated (awaiting Zane approval)
- **Description:** Equipment icon for Iron Mail (armor, rarity 2 of 5): Riveted mail that turns aside orc cleavers. 32x32 pixel art, transparent, 1px dark outline. Higher rarity looks more ornate.

#### AR-177 · Gear icon: Runed Spear

- **Asset ID:** `icon.gear.runed_spear`
- **Path:** `public/assets/icons/gear/runed_spear.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P2
- **Status:** integrated (awaiting Zane approval)
- **Description:** Equipment icon for Runed Spear (weapon, rarity 3 of 5): A spear etched with glowing frontier runes. 32x32 pixel art, transparent, 1px dark outline. Higher rarity looks more ornate.

#### AR-178 · Gear icon: Crystal Pendant

- **Asset ID:** `icon.gear.crystal_pendant`
- **Path:** `public/assets/icons/gear/crystal_pendant.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P2
- **Status:** integrated (awaiting Zane approval)
- **Description:** Equipment icon for Crystal Pendant (accessory, rarity 3 of 5): A mana crystal set in iron that hums with power. 32x32 pixel art, transparent, 1px dark outline. Higher rarity looks more ornate.

#### AR-179 · Gear icon: Warden Plate

- **Asset ID:** `icon.gear.warden_plate`
- **Path:** `public/assets/icons/gear/warden_plate.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P2
- **Status:** integrated (awaiting Zane approval)
- **Description:** Equipment icon for Warden Plate (armor, rarity 4 of 5): Heavy plate worn by the wardens of the old frontier forts. 32x32 pixel art, transparent, 1px dark outline. Higher rarity looks more ornate.

#### AR-180 · Expedition icon: Frontier Woods

- **Asset ID:** `icon.expedition.frontier_woods`
- **Path:** `public/assets/icons/expeditions/frontier_woods.png`
- **Size:** 40x40 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P2
- **Status:** integrated (awaiting Zane approval)
- **Description:** Destination icon for the Frontier Woods expedition: Fell pines at the edge of orc country. A tiny scene in a rounded square, 40x40 pixel art, transparent corners.

#### AR-181 · Expedition icon: Boar Hunt

- **Asset ID:** `icon.expedition.boar_hunt`
- **Path:** `public/assets/icons/expeditions/boar_hunt.png`
- **Size:** 40x40 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P2
- **Status:** integrated (awaiting Zane approval)
- **Description:** Destination icon for the Boar Hunt expedition: Track wild boars across the plains for their hides. A tiny scene in a rounded square, 40x40 pixel art, transparent corners.

#### AR-182 · Expedition icon: Old Iron Mine

- **Asset ID:** `icon.expedition.old_iron_mine`
- **Path:** `public/assets/icons/expeditions/old_iron_mine.png`
- **Size:** 40x40 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P2
- **Status:** integrated (awaiting Zane approval)
- **Description:** Destination icon for the Old Iron Mine expedition: Dig through an abandoned dwarf mine for ore and stone. A tiny scene in a rounded square, 40x40 pixel art, transparent corners.

#### AR-183 · Expedition icon: Sunleaf Meadow

- **Asset ID:** `icon.expedition.sunleaf_meadow`
- **Path:** `public/assets/icons/expeditions/sunleaf_meadow.png`
- **Size:** 40x40 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P2
- **Status:** integrated (awaiting Zane approval)
- **Description:** Destination icon for the Sunleaf Meadow expedition: Gather healing herbs from sunlit hills. A tiny scene in a rounded square, 40x40 pixel art, transparent corners.

#### AR-184 · Expedition icon: Riverbank Crystals

- **Asset ID:** `icon.expedition.riverbank_crystals`
- **Path:** `public/assets/icons/expeditions/riverbank_crystals.png`
- **Size:** 40x40 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P2
- **Status:** integrated (awaiting Zane approval)
- **Description:** Destination icon for the Riverbank Crystals expedition: Pan the cold river for mana crystal shards. A tiny scene in a rounded square, 40x40 pixel art, transparent corners.

#### AR-185 · Expedition icon: Warlord Ruins

- **Asset ID:** `icon.expedition.warlord_ruins`
- **Path:** `public/assets/icons/expeditions/warlord_ruins.png`
- **Size:** 40x40 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P2
- **Status:** integrated (awaiting Zane approval)
- **Description:** Destination icon for the Warlord Ruins expedition: Search a burned orc war camp for relics and iron. A tiny scene in a rounded square, 40x40 pixel art, transparent corners.

## Batch 1b, main menu, starter choice and Amtrix (approved by Zane 2026-12-21)

Zane has approved the 100-unit roster ([UNIT_ROSTER.md](UNIT_ROSTER.md)) and asked ChatGPT to **start creating art now**.
Work through this batch first, in this order:
1. `ui.logo` (in batch 1 below), `bg.title`, `bg.hub` and the nine `icon.nav.*` menu icons: the new title screen and main menu use them today.
2. Amtrix tier 1: portrait, splash, idle.
3. The six starter units at tier 1 (portrait, splash, idle): Brann, Nerissa, Aurelle (redesigned flower druid, see AR-001 to AR-004), Talon, Cassian, Nyx. New players pick one of them on the starter screen.
4. Then the P0 items of batch 1, then P1.

### Hero combat sprites

#### AR-097 · Amtrix T1: combat idle

- **Asset ID:** `hero.amtrix.t1.idle`
- **Path:** `public/assets/heroes/amtrix/sprites/t1_idle.png`
- **Size:** 384x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 4 frames of 96x96, 6 fps, looping
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** Amtrix the Unchained, tier 1. Use Zane's approved reference: blonde hair, blue eyes, dark teal and forest-green hooded robes with restrained gold trim, enchanted glowing chains wrapped around the forearms and an ancient summoning grimoire. A young wandering mage, determined expression. Palette: blonde #f2cf63, teal #1d5552, forest green #2f6b3a, gold #c9a54a, shadow-summon glow teal #58e0c8 with black wisps. Full-body combat sprite, 3/4 view FACING RIGHT, idle loop with robe sway and chains gently swinging. Spirit wolves are NOT in this sheet.

#### AR-098 · Amtrix T1: combat attack (normal)

- **Asset ID:** `hero.amtrix.t1.attack`
- **Path:** `public/assets/heroes/amtrix/sprites/t1_attack.png`
- **Size:** 576x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 6 frames of 96x96, 12 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Amtrix the Unchained, tier 1. Use Zane's approved reference: blonde hair, blue eyes, dark teal and forest-green hooded robes with restrained gold trim, enchanted glowing chains wrapped around the forearms and an ancient summoning grimoire. A young wandering mage, determined expression. Palette: blonde #f2cf63, teal #1d5552, forest green #2f6b3a, gold #c9a54a, shadow-summon glow teal #58e0c8 with black wisps. Normal attack pose: raises the grimoire and fires; the three arcane missiles are separate VFX, so only draw the casting motion.

#### AR-101 · Brann T1: combat idle

- **Asset ID:** `hero.brann.t1.idle`
- **Path:** `public/assets/heroes/brann/sprites/t1_idle.png`
- **Size:** 576x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 6 frames of 96x96, 8 fps, looping
- **Priority:** P0
- **Status:** delivered (revised waiting idle; awaiting integration and Zane approval)
- **Description:** Brann the Ashforged. Male warrior of the Fire element. Hair: short spiky auburn hair. Outfit: crimson tabard over dark iron plate. Weapon: flaming greatsword. Colours: crimson, ember orange and gold. Effects: flames, embers and heat shimmer. Tier 1 look: Rookie warrior: plain, slightly worn version of the outfit (crimson tabard over dark iron plate); simple flaming greatsword; no aura. Starter unit shown on the new-player starter choice screen. Full-body combat sprite FACING RIGHT, idle loop.

#### AR-104 · Nerissa T1: combat idle

- **Asset ID:** `hero.nerissa.t1.idle`
- **Path:** `public/assets/heroes/nerissa/sprites/t1_idle.png`
- **Size:** 576x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 6 frames of 96x96, 8 fps, looping
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** Nerissa the Tidecaller. Female cleric of the Water element. Hair: flowing deep-blue hair. Outfit: white and sea-blue vestments. Weapon: coral staff topped with a glowing pearl. Colours: ocean blue, aqua and pearl white. Effects: water, bubbles, frost and mist. Tier 1 look: Rookie cleric: plain, slightly worn version of the outfit (white and sea-blue vestments); simple coral staff topped with a glowing pearl; no aura. Starter unit shown on the new-player starter choice screen. Full-body combat sprite FACING RIGHT, idle loop.

#### AR-107 · Talon T1: combat idle

- **Asset ID:** `hero.talon.t1.idle`
- **Path:** `public/assets/heroes/talon/sprites/t1_idle.png`
- **Size:** 576x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 6 frames of 96x96, 8 fps, looping
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** Talon the Stormquill. Male ranger of the Lightning element. Hair: short dark hair. Outfit: yellow and violet leathers with a short dark cape. Weapon: lightning-charged longbow. Colours: electric yellow, violet and white. Effects: crackling sparks and forked lightning. Tier 1 look: Rookie ranger: plain, slightly worn version of the outfit (yellow and violet leathers with a short dark cape); simple lightning-charged longbow; no aura. Starter unit shown on the new-player starter choice screen. Full-body combat sprite FACING RIGHT, idle loop.

#### AR-110 · Cassian T1: combat idle

- **Asset ID:** `hero.cassian.t1.idle`
- **Path:** `public/assets/heroes/cassian/sprites/t1_idle.png`
- **Size:** 576x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 6 frames of 96x96, 8 fps, looping
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** Cassian the Dawnward. Male guardian of the Light Magic element. Hair: platinum hair. Outfit: white and gold plate. Weapon: sun-emblazoned tower shield and radiant mace. Colours: white, gold and soft sky blue. Effects: radiant light, halos and sparkles. Tier 1 look: Rookie guardian: plain, slightly worn version of the outfit (white and gold plate); simple sun-emblazoned tower shield and radiant mace; no aura. Starter unit shown on the new-player starter choice screen. Full-body combat sprite FACING RIGHT, idle loop.

#### AR-113 · Nyx T1: combat idle

- **Asset ID:** `hero.nyx.t1.idle`
- **Path:** `public/assets/heroes/nyx/sprites/t1_idle.png`
- **Size:** 576x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 6 frames of 96x96, 8 fps, looping
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** Nyx the Veilthorn. Female rogue of the Dark Magic element. Hair: silver hair. Outfit: deep-violet hooded cloak and half mask. Weapon: twin curved daggers trailing purple shadow. Colours: deep violet, black and crimson. Effects: shadow smoke, dark runes and purple flame. Tier 1 look: Rookie rogue: plain, slightly worn version of the outfit (deep-violet hooded cloak and half mask); simple twin curved daggers trailing purple shadow; no aura. Starter unit shown on the new-player starter choice screen. Full-body combat sprite FACING RIGHT, idle loop.

### Hero portraits

#### AR-099 · Amtrix T1: portrait

- **Asset ID:** `hero.amtrix.t1.portrait`
- **Path:** `public/assets/heroes/amtrix/portraits/t1.png`
- **Size:** 96x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** Amtrix the Unchained, tier 1. Use Zane's approved reference: blonde hair, blue eyes, dark teal and forest-green hooded robes with restrained gold trim, enchanted glowing chains wrapped around the forearms and an ancient summoning grimoire. A young wandering mage, determined expression. Palette: blonde #f2cf63, teal #1d5552, forest green #2f6b3a, gold #c9a54a, shadow-summon glow teal #58e0c8 with black wisps. Head-and-shoulders pixel portrait facing slightly right, transparent background.

#### AR-102 · Brann T1: portrait

- **Asset ID:** `hero.brann.t1.portrait`
- **Path:** `public/assets/heroes/brann/portraits/t1.png`
- **Size:** 96x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** Brann the Ashforged. Male warrior of the Fire element. Hair: short spiky auburn hair. Outfit: crimson tabard over dark iron plate. Weapon: flaming greatsword. Colours: crimson, ember orange and gold. Effects: flames, embers and heat shimmer. Tier 1 look: Rookie warrior: plain, slightly worn version of the outfit (crimson tabard over dark iron plate); simple flaming greatsword; no aura. Starter unit shown on the new-player starter choice screen. Head-and-shoulders pixel portrait facing slightly right, transparent background.

#### AR-105 · Nerissa T1: portrait

- **Asset ID:** `hero.nerissa.t1.portrait`
- **Path:** `public/assets/heroes/nerissa/portraits/t1.png`
- **Size:** 96x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** Nerissa the Tidecaller. Female cleric of the Water element. Hair: flowing deep-blue hair. Outfit: white and sea-blue vestments. Weapon: coral staff topped with a glowing pearl. Colours: ocean blue, aqua and pearl white. Effects: water, bubbles, frost and mist. Tier 1 look: Rookie cleric: plain, slightly worn version of the outfit (white and sea-blue vestments); simple coral staff topped with a glowing pearl; no aura. Starter unit shown on the new-player starter choice screen. Head-and-shoulders pixel portrait facing slightly right, transparent background.

#### AR-108 · Talon T1: portrait

- **Asset ID:** `hero.talon.t1.portrait`
- **Path:** `public/assets/heroes/talon/portraits/t1.png`
- **Size:** 96x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** Talon the Stormquill. Male ranger of the Lightning element. Hair: short dark hair. Outfit: yellow and violet leathers with a short dark cape. Weapon: lightning-charged longbow. Colours: electric yellow, violet and white. Effects: crackling sparks and forked lightning. Tier 1 look: Rookie ranger: plain, slightly worn version of the outfit (yellow and violet leathers with a short dark cape); simple lightning-charged longbow; no aura. Starter unit shown on the new-player starter choice screen. Head-and-shoulders pixel portrait facing slightly right, transparent background.

#### AR-111 · Cassian T1: portrait

- **Asset ID:** `hero.cassian.t1.portrait`
- **Path:** `public/assets/heroes/cassian/portraits/t1.png`
- **Size:** 96x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** Cassian the Dawnward. Male guardian of the Light Magic element. Hair: platinum hair. Outfit: white and gold plate. Weapon: sun-emblazoned tower shield and radiant mace. Colours: white, gold and soft sky blue. Effects: radiant light, halos and sparkles. Tier 1 look: Rookie guardian: plain, slightly worn version of the outfit (white and gold plate); simple sun-emblazoned tower shield and radiant mace; no aura. Starter unit shown on the new-player starter choice screen. Head-and-shoulders pixel portrait facing slightly right, transparent background.

#### AR-114 · Nyx T1: portrait

- **Asset ID:** `hero.nyx.t1.portrait`
- **Path:** `public/assets/heroes/nyx/portraits/t1.png`
- **Size:** 96x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** Nyx the Veilthorn. Female rogue of the Dark Magic element. Hair: silver hair. Outfit: deep-violet hooded cloak and half mask. Weapon: twin curved daggers trailing purple shadow. Colours: deep violet, black and crimson. Effects: shadow smoke, dark runes and purple flame. Tier 1 look: Rookie rogue: plain, slightly worn version of the outfit (deep-violet hooded cloak and half mask); simple twin curved daggers trailing purple shadow; no aura. Starter unit shown on the new-player starter choice screen. Head-and-shoulders pixel portrait facing slightly right, transparent background.

### Hero splash art

#### AR-100 · Amtrix T1: splash art

- **Asset ID:** `hero.amtrix.t1.splash`
- **Path:** `public/assets/heroes/amtrix/splash/t1.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, high-detail illustration
- **Animation:** Static image
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** Amtrix the Unchained, tier 1. Use Zane's approved reference: blonde hair, blue eyes, dark teal and forest-green hooded robes with restrained gold trim, enchanted glowing chains wrapped around the forearms and an ancient summoning grimoire. A young wandering mage, determined expression. Palette: blonde #f2cf63, teal #1d5552, forest green #2f6b3a, gold #c9a54a, shadow-summon glow teal #58e0c8 with black wisps. High-detail splash illustration, dynamic casting pose, chains and teal shadow sigils swirling, transparent background. Also used on the title and main menu.

#### AR-103 · Brann T1: splash art

- **Asset ID:** `hero.brann.t1.splash`
- **Path:** `public/assets/heroes/brann/splash/t1.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, high-detail illustration
- **Animation:** Static image
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** Brann the Ashforged. Male warrior of the Fire element. Hair: short spiky auburn hair. Outfit: crimson tabard over dark iron plate. Weapon: flaming greatsword. Colours: crimson, ember orange and gold. Effects: flames, embers and heat shimmer. Tier 1 look: Rookie warrior: plain, slightly worn version of the outfit (crimson tabard over dark iron plate); simple flaming greatsword; no aura. Starter unit shown on the new-player starter choice screen. High-detail splash illustration, transparent background.

#### AR-106 · Nerissa T1: splash art

- **Asset ID:** `hero.nerissa.t1.splash`
- **Path:** `public/assets/heroes/nerissa/splash/t1.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, high-detail illustration
- **Animation:** Static image
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** Nerissa the Tidecaller. Female cleric of the Water element. Hair: flowing deep-blue hair. Outfit: white and sea-blue vestments. Weapon: coral staff topped with a glowing pearl. Colours: ocean blue, aqua and pearl white. Effects: water, bubbles, frost and mist. Tier 1 look: Rookie cleric: plain, slightly worn version of the outfit (white and sea-blue vestments); simple coral staff topped with a glowing pearl; no aura. Starter unit shown on the new-player starter choice screen. High-detail splash illustration, transparent background.

#### AR-109 · Talon T1: splash art

- **Asset ID:** `hero.talon.t1.splash`
- **Path:** `public/assets/heroes/talon/splash/t1.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, high-detail illustration
- **Animation:** Static image
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** Talon the Stormquill. Male ranger of the Lightning element. Hair: short dark hair. Outfit: yellow and violet leathers with a short dark cape. Weapon: lightning-charged longbow. Colours: electric yellow, violet and white. Effects: crackling sparks and forked lightning. Tier 1 look: Rookie ranger: plain, slightly worn version of the outfit (yellow and violet leathers with a short dark cape); simple lightning-charged longbow; no aura. Starter unit shown on the new-player starter choice screen. High-detail splash illustration, transparent background.

#### AR-112 · Cassian T1: splash art

- **Asset ID:** `hero.cassian.t1.splash`
- **Path:** `public/assets/heroes/cassian/splash/t1.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, high-detail illustration
- **Animation:** Static image
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** Cassian the Dawnward. Male guardian of the Light Magic element. Hair: platinum hair. Outfit: white and gold plate. Weapon: sun-emblazoned tower shield and radiant mace. Colours: white, gold and soft sky blue. Effects: radiant light, halos and sparkles. Tier 1 look: Rookie guardian: plain, slightly worn version of the outfit (white and gold plate); simple sun-emblazoned tower shield and radiant mace; no aura. Starter unit shown on the new-player starter choice screen. High-detail splash illustration, transparent background.

#### AR-115 · Nyx T1: splash art

- **Asset ID:** `hero.nyx.t1.splash`
- **Path:** `public/assets/heroes/nyx/splash/t1.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, high-detail illustration
- **Animation:** Static image
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** Nyx the Veilthorn. Female rogue of the Dark Magic element. Hair: silver hair. Outfit: deep-violet hooded cloak and half mask. Weapon: twin curved daggers trailing purple shadow. Colours: deep violet, black and crimson. Effects: shadow smoke, dark runes and purple flame. Tier 1 look: Rookie rogue: plain, slightly worn version of the outfit (deep-violet hooded cloak and half mask); simple twin curved daggers trailing purple shadow; no aura. Starter unit shown on the new-player starter choice screen. High-detail splash illustration, transparent background.

### Backgrounds

#### AR-085 · Title screen key art

- **Asset ID:** `bg.title`
- **Path:** `public/assets/backgrounds/title.png`
- **Size:** 640x360 px
- **Format:** PNG, opaque, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** Title screen pixel-art scene: golden morning over the Orc Frontier, rolling sunny meadows and forest, distant orc war-camp smoke on the horizon. In the foreground on a hill, a hooded wandering mage (Amtrix, seen from behind, blonde hair, dark teal and forest-green robes, chains on the grimoire) looks out over the land. Leave the top third calm for the logo and the bottom quarter calm for the "Tap to start" text. Keep key content in the centre 360x360.

#### AR-086 · Main menu hub background

- **Asset ID:** `bg.hub`
- **Path:** `public/assets/backgrounds/hub.png`
- **Size:** 640x360 px
- **Format:** PNG, opaque, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** Main menu hub pixel-art scene: a small cosy frontier village at dusk (wooden houses, a campfire, a summoning shrine with a teal glow, a notice board) seen from a slight top-down angle. Dark enough that gold-framed menu tiles read on top. Keep key content in the centre 360x360.

### Icons

#### AR-087 · Menu icon: Quest

- **Asset ID:** `icon.nav.quest`
- **Path:** `public/assets/icons/nav_quest.png`
- **Size:** 48x48 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** Main menu tile icon for "Quest": a rolled parchment quest scroll with a red wax seal and a small sword. 48x48 pixel art, transparent background, 1px dark outline, warm gold and teal accents to match the menu frames.

#### AR-088 · Menu icon: World Map

- **Asset ID:** `icon.nav.world_map`
- **Path:** `public/assets/icons/nav_world_map.png`
- **Size:** 48x48 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** Main menu tile icon for "World Map": a folded fantasy map with a compass rose. 48x48 pixel art, transparent background, 1px dark outline, warm gold and teal accents to match the menu frames.

#### AR-089 · Menu icon: Village

- **Asset ID:** `icon.nav.village`
- **Path:** `public/assets/icons/nav_village.png`
- **Size:** 192x192 px
- **Format:** PNG, transparent background, HD painted illustration (not pixel art)
- **Animation:** Static image
- **Priority:** P0
- **Status:** delivered (owner review pending)
- **Description:** HD dock icon: small walled kingdom village with teal roofs, gold roof finials, calm circular navy-teal base and beveled gold rim. No text. Matches P2 dock.

#### AR-090 · Menu icon: Units

- **Asset ID:** `icon.nav.units`
- **Path:** `public/assets/icons/nav_units.png`
- **Size:** 192x192 px
- **Format:** PNG, transparent background, HD painted illustration (not pixel art)
- **Animation:** Static image
- **Priority:** P0
- **Status:** delivered (owner review pending)
- **Description:** HD dock icon: crossed sword and staff above a hero crest on matching calm circular navy-teal base and gold rim. No text. Matches P2 dock.

#### AR-091 · Menu icon: Summon

- **Asset ID:** `icon.nav.summon`
- **Path:** `public/assets/icons/nav_summon.png`
- **Size:** 192x192 px
- **Format:** PNG, transparent background, HD painted illustration (not pixel art)
- **Animation:** Static image
- **Priority:** P0
- **Status:** delivered (owner review pending)
- **Description:** HD dock icon: open glowing grimoire with rising teal magical light on matching calm circular navy-teal base and gold rim. No text. Matches P2 dock.

#### AR-092 · Menu icon: Expeditions

- **Asset ID:** `icon.nav.expeditions`
- **Path:** `public/assets/icons/nav_expeditions.png`
- **Size:** 48x48 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** Main menu tile icon for "Expeditions": a backpack with a pickaxe and a lantern. 48x48 pixel art, transparent background, 1px dark outline, warm gold and teal accents to match the menu frames.

#### AR-093 · Menu icon: Equipment

- **Asset ID:** `icon.nav.equipment`
- **Path:** `public/assets/icons/nav_equipment.png`
- **Size:** 48x48 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** Main menu tile icon for "Equipment": a crossed sword and shield on an anvil. 48x48 pixel art, transparent background, 1px dark outline, warm gold and teal accents to match the menu frames.

#### AR-094 · Menu icon: Dungeons

- **Asset ID:** `icon.nav.dungeons`
- **Path:** `public/assets/icons/nav_dungeons.png`
- **Size:** 48x48 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** Main menu tile icon for "Dungeons": a dark stone archway with a skull keystone and torches. 48x48 pixel art, transparent background, 1px dark outline, warm gold and teal accents to match the menu frames.

#### AR-095 · Menu icon: Raids

- **Asset ID:** `icon.nav.raids`
- **Path:** `public/assets/icons/nav_raids.png`
- **Size:** 48x48 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** Main menu tile icon for "Raids": a huge horned boss skull with glowing red eyes. 48x48 pixel art, transparent background, 1px dark outline, warm gold and teal accents to match the menu frames.

#### AR-096 · Element icon: Shadow Summoning (owner-only)

- **Asset ID:** `icon.element.shadow`
- **Path:** `public/assets/icons/element_shadow.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Special element badge for Amtrix's exclusive Shadow Summoning: a black-and-teal summoning sigil with a broken gold chain link, inside a small round gem setting. Must look different from the public Dark Magic icon. 32x32 pixel art, transparent.

## Batch 1: vertical slice (requested 2026-12-21)

Summary: 84 assets. P0: 25, P1: 55, P2: 4.

### Hero combat sprites

#### AR-001 · Aurelle T1 Apprentice Summoner: combat idle

- **Asset ID:** `hero.aurelle.t1.idle`
- **Path:** `public/assets/heroes/aurelle/sprites/t1_idle.png`
- **Size:** 576x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 6 frames of 96x96, 8 fps, looping
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** Aurelle, tier 1 "Apprentice Summoner". Young druid apprentice. Long chestnut braid crowned with a small wildflower crown. Plain cream and leaf-green robe, bare feet with leaf wraps. Holds a small book of pressed flowers. Gentle, curious expression. Palette: chestnut hair (#8a5a33), cream robe (#e8e0c4), leaf green (#4f8f3a), blossom pink (#e58fb0), magic green glow (#7dffb0). REDESIGNED 2026-12-21: Aurelle is now a flower druid and must NOT resemble Amtrix (no blonde hair, no teal hood, no chains). Full-body combat sprite, 3/4 view FACING RIGHT, feet on the bottom row, gentle breathing/robe-sway idle loop. Companions are NOT drawn in this sheet (they are separate sprites).

#### AR-002 · Aurelle T1 Apprentice Summoner: combat attack

- **Asset ID:** `hero.aurelle.t1.attack`
- **Path:** `public/assets/heroes/aurelle/sprites/t1_attack.png`
- **Size:** 576x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 6 frames of 96x96, 12 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 1 "Apprentice Summoner". Young druid apprentice. Long chestnut braid crowned with a small wildflower crown. Plain cream and leaf-green robe, bare feet with leaf wraps. Holds a small book of pressed flowers. Gentle, curious expression. Palette: chestnut hair (#8a5a33), cream robe (#e8e0c4), leaf green (#4f8f3a), blossom pink (#e58fb0), magic green glow (#7dffb0). REDESIGNED 2026-12-21: Aurelle is now a flower druid and must NOT resemble Amtrix (no blonde hair, no teal hood, no chains). Same sprite as the idle sheet. Attack: wind-up, raise the book, a flowering vine lashes forward to the right, recover to idle pose on the final frame.

#### AR-005 · Aurelle T2 Chainbound Novice: combat idle

- **Asset ID:** `hero.aurelle.t2.idle`
- **Path:** `public/assets/heroes/aurelle/sprites/t2_idle.png`
- **Size:** 384x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 4 frames of 96x96, 6 fps, looping
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** Aurelle, tier 2 "Chainbound Novice". Flower crown fuller, robe gains a green shawl stitched with leaves. The book sprouts a few living vines; petals drift around it. Palette: chestnut hair (#8a5a33), cream robe (#e8e0c4), leaf green (#4f8f3a), blossom pink (#e58fb0), magic green glow (#7dffb0). REDESIGNED 2026-12-21: Aurelle is now a flower druid and must NOT resemble Amtrix (no blonde hair, no teal hood, no chains). Full-body combat sprite, 3/4 view FACING RIGHT, feet on the bottom row, gentle breathing/robe-sway idle loop. Companions are NOT drawn in this sheet (they are separate sprites).

#### AR-006 · Aurelle T2 Chainbound Novice: combat attack

- **Asset ID:** `hero.aurelle.t2.attack`
- **Path:** `public/assets/heroes/aurelle/sprites/t2_attack.png`
- **Size:** 576x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 6 frames of 96x96, 12 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 2 "Chainbound Novice". Flower crown fuller, robe gains a green shawl stitched with leaves. The book sprouts a few living vines; petals drift around it. Palette: chestnut hair (#8a5a33), cream robe (#e8e0c4), leaf green (#4f8f3a), blossom pink (#e58fb0), magic green glow (#7dffb0). REDESIGNED 2026-12-21: Aurelle is now a flower druid and must NOT resemble Amtrix (no blonde hair, no teal hood, no chains). Same sprite as the idle sheet. Attack: wind-up, raise the book, a flowering vine lashes forward to the right, recover to idle pose on the final frame.

#### AR-009 · Aurelle T3 Grimoire Adept: combat idle

- **Asset ID:** `hero.aurelle.t3.idle`
- **Path:** `public/assets/heroes/aurelle/sprites/t3_idle.png`
- **Size:** 384x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 4 frames of 96x96, 6 fps, looping
- **Priority:** P0
- **Status:** requested
- **Description:** Aurelle, tier 3 "Grimoire Adept". Layered cream robe with a moss-green mantle and a belt of seed pouches. The grimoire is larger, its cover grown over with moss and blossoms, glowing pink-green. Palette: chestnut hair (#8a5a33), cream robe (#e8e0c4), leaf green (#4f8f3a), blossom pink (#e58fb0), magic green glow (#7dffb0). REDESIGNED 2026-12-21: Aurelle is now a flower druid and must NOT resemble Amtrix (no blonde hair, no teal hood, no chains). Full-body combat sprite, 3/4 view FACING RIGHT, feet on the bottom row, gentle breathing/robe-sway idle loop. Companions are NOT drawn in this sheet (they are separate sprites).

#### AR-010 · Aurelle T3 Grimoire Adept: combat attack

- **Asset ID:** `hero.aurelle.t3.attack`
- **Path:** `public/assets/heroes/aurelle/sprites/t3_attack.png`
- **Size:** 576x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 6 frames of 96x96, 12 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 3 "Grimoire Adept". Layered cream robe with a moss-green mantle and a belt of seed pouches. The grimoire is larger, its cover grown over with moss and blossoms, glowing pink-green. Palette: chestnut hair (#8a5a33), cream robe (#e8e0c4), leaf green (#4f8f3a), blossom pink (#e58fb0), magic green glow (#7dffb0). REDESIGNED 2026-12-21: Aurelle is now a flower druid and must NOT resemble Amtrix (no blonde hair, no teal hood, no chains). Same sprite as the idle sheet. Attack: wind-up, raise the book, a flowering vine lashes forward to the right, recover to idle pose on the final frame.

#### AR-013 · Aurelle T4 Verdant Binder: combat idle

- **Asset ID:** `hero.aurelle.t4.idle`
- **Path:** `public/assets/heroes/aurelle/sprites/t4_idle.png`
- **Size:** 384x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 4 frames of 96x96, 6 fps, looping
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 4 "Verdant Binder". Braid longer and woven with ivy. Vines from the grimoire wrap her forearms like bracers. A small floating ring of petals orbits her. Palette: chestnut hair (#8a5a33), cream robe (#e8e0c4), leaf green (#4f8f3a), blossom pink (#e58fb0), magic green glow (#7dffb0). REDESIGNED 2026-12-21: Aurelle is now a flower druid and must NOT resemble Amtrix (no blonde hair, no teal hood, no chains). Full-body combat sprite, 3/4 view FACING RIGHT, feet on the bottom row, gentle breathing/robe-sway idle loop. Companions are NOT drawn in this sheet (they are separate sprites).

#### AR-014 · Aurelle T4 Verdant Binder: combat attack

- **Asset ID:** `hero.aurelle.t4.attack`
- **Path:** `public/assets/heroes/aurelle/sprites/t4_attack.png`
- **Size:** 576x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 6 frames of 96x96, 12 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 4 "Verdant Binder". Braid longer and woven with ivy. Vines from the grimoire wrap her forearms like bracers. A small floating ring of petals orbits her. Palette: chestnut hair (#8a5a33), cream robe (#e8e0c4), leaf green (#4f8f3a), blossom pink (#e58fb0), magic green glow (#7dffb0). REDESIGNED 2026-12-21: Aurelle is now a flower druid and must NOT resemble Amtrix (no blonde hair, no teal hood, no chains). Same sprite as the idle sheet. Attack: wind-up, raise the book, a flowering vine lashes forward to the right, recover to idle pose on the final frame.

#### AR-017 · Aurelle T5 Warden of Chains: combat idle

- **Asset ID:** `hero.aurelle.t5.idle`
- **Path:** `public/assets/heroes/aurelle/sprites/t5_idle.png`
- **Size:** 384x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 4 frames of 96x96, 6 fps, looping
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 5 "Warden of Chains". Ornate druid robes with gold leaf embroidery, a bark-and-blossom shoulder piece. Faint spirit outlines of a moss fox and a flower stag behind her. Palette: chestnut hair (#8a5a33), cream robe (#e8e0c4), leaf green (#4f8f3a), blossom pink (#e58fb0), magic green glow (#7dffb0). REDESIGNED 2026-12-21: Aurelle is now a flower druid and must NOT resemble Amtrix (no blonde hair, no teal hood, no chains). Full-body combat sprite, 3/4 view FACING RIGHT, feet on the bottom row, gentle breathing/robe-sway idle loop. Companions are NOT drawn in this sheet (they are separate sprites).

#### AR-018 · Aurelle T5 Warden of Chains: combat attack

- **Asset ID:** `hero.aurelle.t5.attack`
- **Path:** `public/assets/heroes/aurelle/sprites/t5_attack.png`
- **Size:** 576x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 6 frames of 96x96, 12 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 5 "Warden of Chains". Ornate druid robes with gold leaf embroidery, a bark-and-blossom shoulder piece. Faint spirit outlines of a moss fox and a flower stag behind her. Palette: chestnut hair (#8a5a33), cream robe (#e8e0c4), leaf green (#4f8f3a), blossom pink (#e58fb0), magic green glow (#7dffb0). REDESIGNED 2026-12-21: Aurelle is now a flower druid and must NOT resemble Amtrix (no blonde hair, no teal hood, no chains). Same sprite as the idle sheet. Attack: wind-up, raise the book, a flowering vine lashes forward to the right, recover to idle pose on the final frame.

#### AR-021 · Aurelle T6 Twin-Pact Summoner: combat idle

- **Asset ID:** `hero.aurelle.t6.idle`
- **Path:** `public/assets/heroes/aurelle/sprites/t6_idle.png`
- **Size:** 512x128 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 4 frames of 128x128, 6 fps, looping
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 6 "Twin-Pact Summoner". FIRST COMPANION Thornfang appears: a fox-sized moss spirit with a fluffy leaf tail. Robes grow a long split train of leaves. Grimoire floats open, blooming. Palette: chestnut hair (#8a5a33), cream robe (#e8e0c4), leaf green (#4f8f3a), blossom pink (#e58fb0), magic green glow (#7dffb0). REDESIGNED 2026-12-21: Aurelle is now a flower druid and must NOT resemble Amtrix (no blonde hair, no teal hood, no chains). Full-body combat sprite, 3/4 view FACING RIGHT, feet on the bottom row, gentle breathing/robe-sway idle loop. Companions are NOT drawn in this sheet (they are separate sprites).

#### AR-022 · Aurelle T6 Twin-Pact Summoner: combat attack

- **Asset ID:** `hero.aurelle.t6.attack`
- **Path:** `public/assets/heroes/aurelle/sprites/t6_attack.png`
- **Size:** 768x128 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 6 frames of 128x128, 12 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 6 "Twin-Pact Summoner". FIRST COMPANION Thornfang appears: a fox-sized moss spirit with a fluffy leaf tail. Robes grow a long split train of leaves. Grimoire floats open, blooming. Palette: chestnut hair (#8a5a33), cream robe (#e8e0c4), leaf green (#4f8f3a), blossom pink (#e58fb0), magic green glow (#7dffb0). REDESIGNED 2026-12-21: Aurelle is now a flower druid and must NOT resemble Amtrix (no blonde hair, no teal hood, no chains). Same sprite as the idle sheet. Attack: wind-up, raise the book, a flowering vine lashes forward to the right, recover to idle pose on the final frame.

#### AR-025 · Aurelle T7 Archsummoner: combat idle

- **Asset ID:** `hero.aurelle.t7.idle`
- **Path:** `public/assets/heroes/aurelle/sprites/t7_idle.png`
- **Size:** 512x128 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 4 frames of 128x128, 6 fps, looping
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 7 "Archsummoner". BOTH COMPANIONS: Thornfang and Bramblehorn, a towering flower-stag spirit with blossoming antlers. Her crown becomes a wreath of glowing flowers. Palette: chestnut hair (#8a5a33), cream robe (#e8e0c4), leaf green (#4f8f3a), blossom pink (#e58fb0), magic green glow (#7dffb0). REDESIGNED 2026-12-21: Aurelle is now a flower druid and must NOT resemble Amtrix (no blonde hair, no teal hood, no chains). Full-body combat sprite, 3/4 view FACING RIGHT, feet on the bottom row, gentle breathing/robe-sway idle loop. Companions are NOT drawn in this sheet (they are separate sprites).

#### AR-026 · Aurelle T7 Archsummoner: combat attack

- **Asset ID:** `hero.aurelle.t7.attack`
- **Path:** `public/assets/heroes/aurelle/sprites/t7_attack.png`
- **Size:** 768x128 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 6 frames of 128x128, 12 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 7 "Archsummoner". BOTH COMPANIONS: Thornfang and Bramblehorn, a towering flower-stag spirit with blossoming antlers. Her crown becomes a wreath of glowing flowers. Palette: chestnut hair (#8a5a33), cream robe (#e8e0c4), leaf green (#4f8f3a), blossom pink (#e58fb0), magic green glow (#7dffb0). REDESIGNED 2026-12-21: Aurelle is now a flower druid and must NOT resemble Amtrix (no blonde hair, no teal hood, no chains). Same sprite as the idle sheet. Attack: wind-up, raise the book, a flowering vine lashes forward to the right, recover to idle pose on the final frame.

#### AR-029 · Aurelle T8 Sovereign of the Eternal Grimoire: combat idle

- **Asset ID:** `hero.aurelle.t8.idle`
- **Path:** `public/assets/heroes/aurelle/sprites/t8_idle.png`
- **Size:** 512x128 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 4 frames of 128x128, 6 fps, looping
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 8 "Sovereign of the Eternal Grimoire". Final form: robes dissolve into petals and light at the edges, a halo of blossoms, the grimoire opens into a giant flower-beast. Ascended companions with crystal blossoms. Palette: chestnut hair (#8a5a33), cream robe (#e8e0c4), leaf green (#4f8f3a), blossom pink (#e58fb0), magic green glow (#7dffb0). REDESIGNED 2026-12-21: Aurelle is now a flower druid and must NOT resemble Amtrix (no blonde hair, no teal hood, no chains). Full-body combat sprite, 3/4 view FACING RIGHT, feet on the bottom row, gentle breathing/robe-sway idle loop. Companions are NOT drawn in this sheet (they are separate sprites).

#### AR-030 · Aurelle T8 Sovereign of the Eternal Grimoire: combat attack

- **Asset ID:** `hero.aurelle.t8.attack`
- **Path:** `public/assets/heroes/aurelle/sprites/t8_attack.png`
- **Size:** 768x128 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 6 frames of 128x128, 12 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 8 "Sovereign of the Eternal Grimoire". Final form: robes dissolve into petals and light at the edges, a halo of blossoms, the grimoire opens into a giant flower-beast. Ascended companions with crystal blossoms. Palette: chestnut hair (#8a5a33), cream robe (#e8e0c4), leaf green (#4f8f3a), blossom pink (#e58fb0), magic green glow (#7dffb0). REDESIGNED 2026-12-21: Aurelle is now a flower druid and must NOT resemble Amtrix (no blonde hair, no teal hood, no chains). Same sprite as the idle sheet. Attack: wind-up, raise the book, a flowering vine lashes forward to the right, recover to idle pose on the final frame.

### Companion sprites

#### AR-033 · Thornfang (Aurelle companion): combat idle

- **Asset ID:** `hero.aurelle.companion.thornfang.idle`
- **Path:** `public/assets/heroes/aurelle/companions/thornfang_idle.png`
- **Size:** 384x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 4 frames of 96x64, 6 fps, looping
- **Priority:** P1
- **Status:** requested
- **Description:** A fox-sized moss spirit with a fluffy leaf tail and glowing green eyes that bounds beside Aurelle. Moss fox spirit companion that stands in front of Aurelle in battle from tier 6. Side view FACING RIGHT, idle loop with flickering green spirit glow. Mossy green, bark brown, leaf tail, glowing #7dffb0 eyes.

#### AR-034 · Bramblehorn (Aurelle companion): combat idle

- **Asset ID:** `hero.aurelle.companion.bramblehorn.idle`
- **Path:** `public/assets/heroes/aurelle/companions/bramblehorn_idle.png`
- **Size:** 448x112 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 4 frames of 112x112, 5 fps, looping
- **Priority:** P1
- **Status:** requested
- **Description:** A towering flower-stag spirit of mossy bark with blossoming antlers. Flower-stag spirit companion that stands behind Aurelle in battle from tier 7. Side view FACING RIGHT, slow idle loop, petals drift from the blossoming antlers.

### Hero portraits

#### AR-003 · Aurelle T1 Apprentice Summoner: portrait icon

- **Asset ID:** `hero.aurelle.t1.portrait`
- **Path:** `public/assets/heroes/aurelle/portraits/t1.png`
- **Size:** 96x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** Aurelle, tier 1 "Apprentice Summoner". Young druid apprentice. Long chestnut braid crowned with a small wildflower crown. Plain cream and leaf-green robe, bare feet with leaf wraps. Holds a small book of pressed flowers. Gentle, curious expression. Palette: chestnut hair (#8a5a33), cream robe (#e8e0c4), leaf green (#4f8f3a), blossom pink (#e58fb0), magic green glow (#7dffb0). REDESIGNED 2026-12-21: Aurelle is now a flower druid and must NOT resemble Amtrix (no blonde hair, no teal hood, no chains). Head-and-shoulders pixel-art portrait for hero lists and battle cards, facing slightly right. Transparent background, no frame (the UI draws the frame).

#### AR-007 · Aurelle T2 Chainbound Novice: portrait icon

- **Asset ID:** `hero.aurelle.t2.portrait`
- **Path:** `public/assets/heroes/aurelle/portraits/t2.png`
- **Size:** 96x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** Aurelle, tier 2 "Chainbound Novice". Flower crown fuller, robe gains a green shawl stitched with leaves. The book sprouts a few living vines; petals drift around it. Palette: chestnut hair (#8a5a33), cream robe (#e8e0c4), leaf green (#4f8f3a), blossom pink (#e58fb0), magic green glow (#7dffb0). REDESIGNED 2026-12-21: Aurelle is now a flower druid and must NOT resemble Amtrix (no blonde hair, no teal hood, no chains). Head-and-shoulders pixel-art portrait for hero lists and battle cards, facing slightly right. Transparent background, no frame (the UI draws the frame).

#### AR-011 · Aurelle T3 Grimoire Adept: portrait icon

- **Asset ID:** `hero.aurelle.t3.portrait`
- **Path:** `public/assets/heroes/aurelle/portraits/t3.png`
- **Size:** 96x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** requested
- **Description:** Aurelle, tier 3 "Grimoire Adept". Layered cream robe with a moss-green mantle and a belt of seed pouches. The grimoire is larger, its cover grown over with moss and blossoms, glowing pink-green. Palette: chestnut hair (#8a5a33), cream robe (#e8e0c4), leaf green (#4f8f3a), blossom pink (#e58fb0), magic green glow (#7dffb0). REDESIGNED 2026-12-21: Aurelle is now a flower druid and must NOT resemble Amtrix (no blonde hair, no teal hood, no chains). Head-and-shoulders pixel-art portrait for hero lists and battle cards, facing slightly right. Transparent background, no frame (the UI draws the frame).

#### AR-015 · Aurelle T4 Verdant Binder: portrait icon

- **Asset ID:** `hero.aurelle.t4.portrait`
- **Path:** `public/assets/heroes/aurelle/portraits/t4.png`
- **Size:** 96x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 4 "Verdant Binder". Braid longer and woven with ivy. Vines from the grimoire wrap her forearms like bracers. A small floating ring of petals orbits her. Palette: chestnut hair (#8a5a33), cream robe (#e8e0c4), leaf green (#4f8f3a), blossom pink (#e58fb0), magic green glow (#7dffb0). REDESIGNED 2026-12-21: Aurelle is now a flower druid and must NOT resemble Amtrix (no blonde hair, no teal hood, no chains). Head-and-shoulders pixel-art portrait for hero lists and battle cards, facing slightly right. Transparent background, no frame (the UI draws the frame).

#### AR-019 · Aurelle T5 Warden of Chains: portrait icon

- **Asset ID:** `hero.aurelle.t5.portrait`
- **Path:** `public/assets/heroes/aurelle/portraits/t5.png`
- **Size:** 96x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 5 "Warden of Chains". Ornate druid robes with gold leaf embroidery, a bark-and-blossom shoulder piece. Faint spirit outlines of a moss fox and a flower stag behind her. Palette: chestnut hair (#8a5a33), cream robe (#e8e0c4), leaf green (#4f8f3a), blossom pink (#e58fb0), magic green glow (#7dffb0). REDESIGNED 2026-12-21: Aurelle is now a flower druid and must NOT resemble Amtrix (no blonde hair, no teal hood, no chains). Head-and-shoulders pixel-art portrait for hero lists and battle cards, facing slightly right. Transparent background, no frame (the UI draws the frame).

#### AR-023 · Aurelle T6 Twin-Pact Summoner: portrait icon

- **Asset ID:** `hero.aurelle.t6.portrait`
- **Path:** `public/assets/heroes/aurelle/portraits/t6.png`
- **Size:** 96x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 6 "Twin-Pact Summoner". FIRST COMPANION Thornfang appears: a fox-sized moss spirit with a fluffy leaf tail. Robes grow a long split train of leaves. Grimoire floats open, blooming. Palette: chestnut hair (#8a5a33), cream robe (#e8e0c4), leaf green (#4f8f3a), blossom pink (#e58fb0), magic green glow (#7dffb0). REDESIGNED 2026-12-21: Aurelle is now a flower druid and must NOT resemble Amtrix (no blonde hair, no teal hood, no chains). Head-and-shoulders pixel-art portrait for hero lists and battle cards, facing slightly right. Transparent background, no frame (the UI draws the frame).

#### AR-027 · Aurelle T7 Archsummoner: portrait icon

- **Asset ID:** `hero.aurelle.t7.portrait`
- **Path:** `public/assets/heroes/aurelle/portraits/t7.png`
- **Size:** 96x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 7 "Archsummoner". BOTH COMPANIONS: Thornfang and Bramblehorn, a towering flower-stag spirit with blossoming antlers. Her crown becomes a wreath of glowing flowers. Palette: chestnut hair (#8a5a33), cream robe (#e8e0c4), leaf green (#4f8f3a), blossom pink (#e58fb0), magic green glow (#7dffb0). REDESIGNED 2026-12-21: Aurelle is now a flower druid and must NOT resemble Amtrix (no blonde hair, no teal hood, no chains). Head-and-shoulders pixel-art portrait for hero lists and battle cards, facing slightly right. Transparent background, no frame (the UI draws the frame).

#### AR-031 · Aurelle T8 Sovereign of the Eternal Grimoire: portrait icon

- **Asset ID:** `hero.aurelle.t8.portrait`
- **Path:** `public/assets/heroes/aurelle/portraits/t8.png`
- **Size:** 96x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 8 "Sovereign of the Eternal Grimoire". Final form: robes dissolve into petals and light at the edges, a halo of blossoms, the grimoire opens into a giant flower-beast. Ascended companions with crystal blossoms. Palette: chestnut hair (#8a5a33), cream robe (#e8e0c4), leaf green (#4f8f3a), blossom pink (#e58fb0), magic green glow (#7dffb0). REDESIGNED 2026-12-21: Aurelle is now a flower druid and must NOT resemble Amtrix (no blonde hair, no teal hood, no chains). Head-and-shoulders pixel-art portrait for hero lists and battle cards, facing slightly right. Transparent background, no frame (the UI draws the frame).

### Hero splash art

#### AR-004 · Aurelle T1 Apprentice Summoner: splash art

- **Asset ID:** `hero.aurelle.t1.splash`
- **Path:** `public/assets/heroes/aurelle/splash/t1.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, high-detail illustration
- **Animation:** Static image
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** Aurelle, tier 1 "Apprentice Summoner". Young druid apprentice. Long chestnut braid crowned with a small wildflower crown. Plain cream and leaf-green robe, bare feet with leaf wraps. Holds a small book of pressed flowers. Gentle, curious expression. Palette: chestnut hair (#8a5a33), cream robe (#e8e0c4), leaf green (#4f8f3a), blossom pink (#e58fb0), magic green glow (#7dffb0). REDESIGNED 2026-12-21: Aurelle is now a flower druid and must NOT resemble Amtrix (no blonde hair, no teal hood, no chains). High-detail full-body splash illustration for the hero detail, summon reveal and evolution screens. Dynamic pose, magic effects allowed, transparent background. Tiers 6-8 include the active companion(s) in the splash.

#### AR-008 · Aurelle T2 Chainbound Novice: splash art

- **Asset ID:** `hero.aurelle.t2.splash`
- **Path:** `public/assets/heroes/aurelle/splash/t2.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, high-detail illustration
- **Animation:** Static image
- **Priority:** P1
- **Status:** integrated (awaiting Zane approval)
- **Description:** Aurelle, tier 2 "Chainbound Novice". Flower crown fuller, robe gains a green shawl stitched with leaves. The book sprouts a few living vines; petals drift around it. Palette: chestnut hair (#8a5a33), cream robe (#e8e0c4), leaf green (#4f8f3a), blossom pink (#e58fb0), magic green glow (#7dffb0). REDESIGNED 2026-12-21: Aurelle is now a flower druid and must NOT resemble Amtrix (no blonde hair, no teal hood, no chains). High-detail full-body splash illustration for the hero detail, summon reveal and evolution screens. Dynamic pose, magic effects allowed, transparent background. Tiers 6-8 include the active companion(s) in the splash.

#### AR-012 · Aurelle T3 Grimoire Adept: splash art

- **Asset ID:** `hero.aurelle.t3.splash`
- **Path:** `public/assets/heroes/aurelle/splash/t3.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, high-detail illustration
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 3 "Grimoire Adept". Layered cream robe with a moss-green mantle and a belt of seed pouches. The grimoire is larger, its cover grown over with moss and blossoms, glowing pink-green. Palette: chestnut hair (#8a5a33), cream robe (#e8e0c4), leaf green (#4f8f3a), blossom pink (#e58fb0), magic green glow (#7dffb0). REDESIGNED 2026-12-21: Aurelle is now a flower druid and must NOT resemble Amtrix (no blonde hair, no teal hood, no chains). High-detail full-body splash illustration for the hero detail, summon reveal and evolution screens. Dynamic pose, magic effects allowed, transparent background. Tiers 6-8 include the active companion(s) in the splash.

#### AR-016 · Aurelle T4 Verdant Binder: splash art

- **Asset ID:** `hero.aurelle.t4.splash`
- **Path:** `public/assets/heroes/aurelle/splash/t4.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, high-detail illustration
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 4 "Verdant Binder". Braid longer and woven with ivy. Vines from the grimoire wrap her forearms like bracers. A small floating ring of petals orbits her. Palette: chestnut hair (#8a5a33), cream robe (#e8e0c4), leaf green (#4f8f3a), blossom pink (#e58fb0), magic green glow (#7dffb0). REDESIGNED 2026-12-21: Aurelle is now a flower druid and must NOT resemble Amtrix (no blonde hair, no teal hood, no chains). High-detail full-body splash illustration for the hero detail, summon reveal and evolution screens. Dynamic pose, magic effects allowed, transparent background. Tiers 6-8 include the active companion(s) in the splash.

#### AR-020 · Aurelle T5 Warden of Chains: splash art

- **Asset ID:** `hero.aurelle.t5.splash`
- **Path:** `public/assets/heroes/aurelle/splash/t5.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, high-detail illustration
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 5 "Warden of Chains". Ornate druid robes with gold leaf embroidery, a bark-and-blossom shoulder piece. Faint spirit outlines of a moss fox and a flower stag behind her. Palette: chestnut hair (#8a5a33), cream robe (#e8e0c4), leaf green (#4f8f3a), blossom pink (#e58fb0), magic green glow (#7dffb0). REDESIGNED 2026-12-21: Aurelle is now a flower druid and must NOT resemble Amtrix (no blonde hair, no teal hood, no chains). High-detail full-body splash illustration for the hero detail, summon reveal and evolution screens. Dynamic pose, magic effects allowed, transparent background. Tiers 6-8 include the active companion(s) in the splash.

#### AR-024 · Aurelle T6 Twin-Pact Summoner: splash art

- **Asset ID:** `hero.aurelle.t6.splash`
- **Path:** `public/assets/heroes/aurelle/splash/t6.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, high-detail illustration
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 6 "Twin-Pact Summoner". FIRST COMPANION Thornfang appears: a fox-sized moss spirit with a fluffy leaf tail. Robes grow a long split train of leaves. Grimoire floats open, blooming. Palette: chestnut hair (#8a5a33), cream robe (#e8e0c4), leaf green (#4f8f3a), blossom pink (#e58fb0), magic green glow (#7dffb0). REDESIGNED 2026-12-21: Aurelle is now a flower druid and must NOT resemble Amtrix (no blonde hair, no teal hood, no chains). High-detail full-body splash illustration for the hero detail, summon reveal and evolution screens. Dynamic pose, magic effects allowed, transparent background. Tiers 6-8 include the active companion(s) in the splash.

#### AR-028 · Aurelle T7 Archsummoner: splash art

- **Asset ID:** `hero.aurelle.t7.splash`
- **Path:** `public/assets/heroes/aurelle/splash/t7.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, high-detail illustration
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 7 "Archsummoner". BOTH COMPANIONS: Thornfang and Bramblehorn, a towering flower-stag spirit with blossoming antlers. Her crown becomes a wreath of glowing flowers. Palette: chestnut hair (#8a5a33), cream robe (#e8e0c4), leaf green (#4f8f3a), blossom pink (#e58fb0), magic green glow (#7dffb0). REDESIGNED 2026-12-21: Aurelle is now a flower druid and must NOT resemble Amtrix (no blonde hair, no teal hood, no chains). High-detail full-body splash illustration for the hero detail, summon reveal and evolution screens. Dynamic pose, magic effects allowed, transparent background. Tiers 6-8 include the active companion(s) in the splash.

#### AR-032 · Aurelle T8 Sovereign of the Eternal Grimoire: splash art

- **Asset ID:** `hero.aurelle.t8.splash`
- **Path:** `public/assets/heroes/aurelle/splash/t8.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, high-detail illustration
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 8 "Sovereign of the Eternal Grimoire". Final form: robes dissolve into petals and light at the edges, a halo of blossoms, the grimoire opens into a giant flower-beast. Ascended companions with crystal blossoms. Palette: chestnut hair (#8a5a33), cream robe (#e8e0c4), leaf green (#4f8f3a), blossom pink (#e58fb0), magic green glow (#7dffb0). REDESIGNED 2026-12-21: Aurelle is now a flower druid and must NOT resemble Amtrix (no blonde hair, no teal hood, no chains). High-detail full-body splash illustration for the hero detail, summon reveal and evolution screens. Dynamic pose, magic effects allowed, transparent background. Tiers 6-8 include the active companion(s) in the splash.

### Enemy sprites

#### AR-035 · Moss Slime: combat idle

- **Asset ID:** `enemy.moss_slime.idle`
- **Path:** `public/assets/enemies/moss_slime/idle.png`
- **Size:** 384x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 4 frames of 96x96, 6 fps, looping
- **Priority:** P0
- **Status:** requested
- **Description:** A wobbling green slime covered in moss and tiny mushrooms. Earth element. Combat sprite FACING LEFT (enemies stand on the right of the battlefield). Idle loop. Main colours #5f9d3c, #2f5a24, accent #d9e66b.

#### AR-036 · Ember Imp: combat idle

- **Asset ID:** `enemy.ember_imp.idle`
- **Path:** `public/assets/enemies/ember_imp/idle.png`
- **Size:** 384x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 4 frames of 96x96, 6 fps, looping
- **Priority:** P0
- **Status:** requested
- **Description:** A small horned imp with a burning tail and a mischievous grin. Fire element. Combat sprite FACING LEFT (enemies stand on the right of the battlefield). Idle loop. Main colours #c0442a, #5a1d14, accent #ffb347.

#### AR-037 · Brook Crab: combat idle

- **Asset ID:** `enemy.brook_crab.idle`
- **Path:** `public/assets/enemies/brook_crab/idle.png`
- **Size:** 384x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 4 frames of 96x96, 6 fps, looping
- **Priority:** P0
- **Status:** requested
- **Description:** A river crab with a mossy blue shell and oversized claws. Water element. Combat sprite FACING LEFT (enemies stand on the right of the battlefield). Idle loop. Main colours #3d7fb6, #1f3e63, accent #a5e4ff.

#### AR-038 · Storm Wisp: combat idle

- **Asset ID:** `enemy.storm_wisp.idle`
- **Path:** `public/assets/enemies/storm_wisp/idle.png`
- **Size:** 384x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 4 frames of 96x96, 6 fps, looping
- **Priority:** P0
- **Status:** requested
- **Description:** A crackling yellow orb of living lightning with a tiny face. Thunder element. Combat sprite FACING LEFT (enemies stand on the right of the battlefield). Idle loop. Main colours #e8d24a, #6b5bbf, accent #ffffff.

#### AR-039 · Grave Thrall: combat idle

- **Asset ID:** `enemy.grave_thrall.idle`
- **Path:** `public/assets/enemies/grave_thrall/idle.png`
- **Size:** 384x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 4 frames of 96x96, 6 fps, looping
- **Priority:** P0
- **Status:** requested
- **Description:** A hunched skeletal servant wrapped in tattered violet cloth. Dark element. Combat sprite FACING LEFT (enemies stand on the right of the battlefield). Idle loop. Main colours #4a3a5e, #1e1828, accent #b07cff.

### Boss sprites

#### AR-040 · Cindermaw, the Ashen Drake: combat idle

- **Asset ID:** `enemy.cindermaw.idle`
- **Path:** `public/assets/bosses/cindermaw/idle.png`
- **Size:** 768x192 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 4 frames of 192x192, 6 fps, looping
- **Priority:** P0
- **Status:** requested
- **Description:** A hulking wingless drake of cracked obsidian scales with magma glowing between them, horns like a broken crown and a jaw full of embers. Fire element. Combat sprite FACING LEFT (enemies stand on the right of the battlefield). Idle loop. Main colours #3a2a2a, #1a1212, accent #ff6a1f. Chapter 1 boss: should feel big and threatening, fills most of the frame.

#### AR-041 · Cindermaw, the Ashen Drake: combat attack

- **Asset ID:** `enemy.cindermaw.attack`
- **Path:** `public/assets/bosses/cindermaw/attack.png`
- **Size:** 1152x192 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 6 frames of 192x192, 10 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Attack animation for Cindermaw, the Ashen Drake: rears back, lunges left with claws/jaws, embers fly. Same framing as the idle sheet.

### Backgrounds

#### AR-042 · Main menu background

- **Asset ID:** `bg.main_menu`
- **Path:** `public/assets/backgrounds/main_menu.png`
- **Size:** 640x360 px
- **Format:** PNG, opaque, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** requested
- **Description:** A vast ancient library overgrown by a forest at twilight: towering shelves, roots, floating glowing pages and chains, a distant tower. Calm, magical, premium fantasy mood. Space at the top for the logo. Pixel-art background, 640x360, opaque. Keep the important content inside the centre 360x360 so it can be cropped for portrait phones. Leave the lower third fairly flat and readable: units stand there.

#### AR-043 · Summon altar background

- **Asset ID:** `bg.summon_altar`
- **Path:** `public/assets/backgrounds/summon_altar.png`
- **Size:** 640x360 px
- **Format:** PNG, opaque, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** requested
- **Description:** A circular stone summoning altar inside a ruined temple, rune circle on the floor glowing teal-gold, pillars wrapped in chains, starry sky through a broken dome. Pixel-art background, 640x360, opaque. Keep the important content inside the centre 360x360 so it can be cropped for portrait phones. Leave the lower third fairly flat and readable: units stand there.

#### AR-044 · Battle background: Whispering Wilds forest

- **Asset ID:** `bg.battle.forest`
- **Path:** `public/assets/backgrounds/battle_forest.png`
- **Size:** 1080x1440 px
- **Format:** PNG, opaque, pixel art
- **Animation:** Static image
- **Priority:** P0
- **Status:** delivered
- **Description:** Lush green forest clearing: tall trees with thick canopy, god-rays, soft grass with small flowers. Behind the tree line, a bit of an orc campsite: two or three hide tents, a small fire, a stake fence and a ragged red banner. Used by the first stages. Detailed original fantasy pixel-art battlefield, portrait 1080x1440 opaque PNG (270x360 working pixel grid, nearest-neighbour integer 4x export). Scenery and horizon in top 28%; the open combat ground has natural, small, sparse pixel details (grass, stones, dirt, puddles or cinders appropriate to the biome), no large obstacles; bottom 30% darker and quieter for the runtime fade. Important detail 12% away from edges. Top-centre light. No fighters, text, or UI. No smoothing. Zane's latest direction supersedes the earlier painted-background style.

#### AR-045 · Battle background: Brookside Ruins

- **Asset ID:** `bg.battle.ruins`
- **Path:** `public/assets/backgrounds/battle_ruins.png`
- **Size:** 1080x1440 px
- **Format:** PNG, opaque, pixel art
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** A shallow brook running through broken pillars and an old stone bridge, reeds, a waterfall in the distance. Used by stage 1-2. Detailed original fantasy pixel-art battlefield, portrait 1080x1440 opaque PNG (270x360 working pixel grid, nearest-neighbour integer 4x export). Scenery and horizon in top 28%; the open combat ground has natural, small, sparse pixel details (grass, stones, dirt, puddles or cinders appropriate to the biome), no large obstacles; bottom 30% darker and quieter for the runtime fade. Important detail 12% away from edges. Top-centre light. No fighters, text, or UI. No smoothing. Zane's latest direction supersedes the earlier painted-background style.

#### AR-046 · Battle background: Ashen Hollow (boss)

- **Asset ID:** `bg.battle.boss`
- **Path:** `public/assets/backgrounds/battle_boss.png`
- **Size:** 1080x1440 px
- **Format:** PNG, opaque, pixel art
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** A scorched hollow of black ash and cracked earth with glowing magma veins, burnt trees and a sealed library gate in the back. Used by the chapter 1 boss. Detailed original fantasy pixel-art battlefield, portrait 1080x1440 opaque PNG (270x360 working pixel grid, nearest-neighbour integer 4x export). Scenery and horizon in top 28%; the open combat ground has natural, small, sparse pixel details (grass, stones, dirt, puddles or cinders appropriate to the biome), no large obstacles; bottom 30% darker and quieter for the runtime fade. Important detail 12% away from edges. Top-centre light. No fighters, text, or UI. No smoothing. Zane's latest direction supersedes the earlier painted-background style.

### UI

#### AR-047 · Mythic Saga logo

- **Asset ID:** `ui.logo`
- **Path:** `public/assets/ui/logo.png`
- **Size:** 1024x384 px
- **Format:** PNG, transparent background, high-detail illustration
- **Animation:** Static image
- **Priority:** P0
- **Status:** integrated (awaiting Zane approval)
- **Description:** Game logo "MYTHIC SAGA". Ornate gold-and-teal fantasy lettering with a subtle chain and open-book motif, slight emerald glow. Transparent background. Must read clearly at 320px wide.

#### AR-048 · Panel frame (9-slice)

- **Asset ID:** `ui.panel_frame`
- **Path:** `public/assets/ui/panel_frame.png`
- **Size:** 48x48 px (9-slice, 16 px corners)
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Pixel-art panel frame for menus: dark navy-teal fill (#101c2a) with an antique gold (#c9a54a) bevelled border and small corner ornaments. 9-slice: corners are exactly 16x16 px, edges must tile.

#### AR-049 · Primary button (9-slice)

- **Asset ID:** `ui.button_primary`
- **Path:** `public/assets/ui/button_primary.png`
- **Size:** 48x24 px (9-slice, 8 px corners)
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Pixel-art primary button: emerald-to-teal gradient fill with a gold border, slight top highlight. 9-slice with 8 px corners. Text is drawn by the game.

#### AR-050 · Secondary button (9-slice)

- **Asset ID:** `ui.button_secondary`
- **Path:** `public/assets/ui/button_secondary.png`
- **Size:** 48x24 px (9-slice, 8 px corners)
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P2
- **Status:** requested
- **Description:** Pixel-art secondary button: dark slate fill with a muted bronze border. 9-slice with 8 px corners.

#### AR-051 · Summon card back

- **Asset ID:** `ui.card_back`
- **Path:** `public/assets/ui/card_back.png`
- **Size:** 96x128 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Pixel-art back of a summon card before it flips: deep teal with a gold open-book emblem in the centre and an ornate border.

### Icons

#### AR-052 · Mythic Gem (premium currency)

- **Asset ID:** `icon.currency.gems`
- **Path:** `public/assets/icons/currency_gems.png`
- **Size:** 128x128 px
- **Format:** PNG, transparent background, HD painted (see Batch 11)
- **Animation:** Static image
- **Priority:** P0
- **Status:** delivered
- **Description:** A faceted teal gem with a gold setting. HD painted, transparent, one matching set, readable at 16 px. No letters. Replaces the earlier 32x32 pixel request.

#### AR-053 · Gold coin

- **Asset ID:** `icon.currency.gold`
- **Path:** `public/assets/icons/currency_gold.png`
- **Size:** 128x128 px
- **Format:** PNG, transparent background, HD painted (see Batch 11)
- **Animation:** Static image
- **Priority:** P0
- **Status:** delivered
- **Description:** A thick gold coin stamped with an open book. HD painted, transparent, one matching set, readable at 16 px. No letters. Replaces the earlier 32x32 pixel request.

#### AR-054 · Element icon: fire

- **Asset ID:** `icon.element.fire`
- **Path:** `public/assets/icons/element_fire.png`
- **Size:** 128x128 px
- **Format:** PNG, transparent background, HD painted (see Batch 11)
- **Animation:** Static image
- **Priority:** P0
- **Status:** delivered
- **Description:** Round glass orb with a thin gold rim and a bold emblem: a flame, red-orange. HD painted, transparent, one matching set, readable at 16 px. No letters. Replaces the earlier 32x32 pixel request.

#### AR-055 · Element icon: water

- **Asset ID:** `icon.element.water`
- **Path:** `public/assets/icons/element_water.png`
- **Size:** 128x128 px
- **Format:** PNG, transparent background, HD painted (see Batch 11)
- **Animation:** Static image
- **Priority:** P0
- **Status:** delivered
- **Description:** Round glass orb with a thin gold rim and a bold emblem: a drop with a wave, blue. HD painted, transparent, one matching set, readable at 16 px. No letters. Replaces the earlier 32x32 pixel request.

#### AR-056 · Element icon: earth

- **Asset ID:** `icon.element.earth`
- **Path:** `public/assets/icons/element_earth.png`
- **Size:** 128x128 px
- **Format:** PNG, transparent background, HD painted (see Batch 11)
- **Animation:** Static image
- **Priority:** P0
- **Status:** delivered
- **Description:** Round glass orb with a thin gold rim and a bold emblem: a leaf over stone, green. HD painted, transparent, one matching set, readable at 16 px. No letters. Replaces the earlier 32x32 pixel request.

#### AR-057 · Element icon: thunder

- **Asset ID:** `icon.element.thunder`
- **Path:** `public/assets/icons/element_thunder.png`
- **Size:** 128x128 px
- **Format:** PNG, transparent background, HD painted (see Batch 11)
- **Animation:** Static image
- **Priority:** P0
- **Status:** delivered
- **Description:** Round glass orb with a thin gold rim and a bold emblem: a lightning bolt, yellow. HD painted, transparent, one matching set, readable at 16 px. No letters. Replaces the earlier 32x32 pixel request.

#### AR-058 · Element icon: light

- **Asset ID:** `icon.element.light`
- **Path:** `public/assets/icons/element_light.png`
- **Size:** 128x128 px
- **Format:** PNG, transparent background, HD painted (see Batch 11)
- **Animation:** Static image
- **Priority:** P0
- **Status:** delivered
- **Description:** Round glass orb with a thin gold rim and a bold emblem: a sun star, white-gold. HD painted, transparent, one matching set, readable at 16 px. No letters. Replaces the earlier 32x32 pixel request.

#### AR-059 · Element icon: dark

- **Asset ID:** `icon.element.dark`
- **Path:** `public/assets/icons/element_dark.png`
- **Size:** 128x128 px
- **Format:** PNG, transparent background, HD painted (see Batch 11)
- **Animation:** Static image
- **Priority:** P0
- **Status:** delivered
- **Description:** Round glass orb with a thin gold rim and a bold emblem: a crescent moon, purple. HD painted, transparent, one matching set, readable at 16 px. No letters. Replaces the earlier 32x32 pixel request.

#### AR-060 · Item icon: Ember Sigil

- **Asset ID:** `icon.item.sigil_fire`
- **Path:** `public/assets/icons/item_sigil_fire.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Ember Sigil. A carved fire rune stone used to evolve fire heroes. Coloured for the fire element. 32x32 pixel-art icon, transparent background, 1px dark outline so it reads on any panel.

#### AR-061 · Item icon: Tide Sigil

- **Asset ID:** `icon.item.sigil_water`
- **Path:** `public/assets/icons/item_sigil_water.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Tide Sigil. A carved water rune stone used to evolve water heroes. Coloured for the water element. 32x32 pixel-art icon, transparent background, 1px dark outline so it reads on any panel.

#### AR-062 · Item icon: Verdant Sigil

- **Asset ID:** `icon.item.sigil_earth`
- **Path:** `public/assets/icons/item_sigil_earth.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Verdant Sigil. A carved earth rune stone used to evolve earth heroes. Coloured for the earth element. 32x32 pixel-art icon, transparent background, 1px dark outline so it reads on any panel.

#### AR-063 · Item icon: Storm Sigil

- **Asset ID:** `icon.item.sigil_thunder`
- **Path:** `public/assets/icons/item_sigil_thunder.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Storm Sigil. A carved thunder rune stone used to evolve thunder heroes. Coloured for the thunder element. 32x32 pixel-art icon, transparent background, 1px dark outline so it reads on any panel.

#### AR-064 · Item icon: Dawn Sigil

- **Asset ID:** `icon.item.sigil_light`
- **Path:** `public/assets/icons/item_sigil_light.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Dawn Sigil. A carved light rune stone used to evolve light heroes. Coloured for the light element. 32x32 pixel-art icon, transparent background, 1px dark outline so it reads on any panel.

#### AR-065 · Item icon: Umbral Sigil

- **Asset ID:** `icon.item.sigil_dark`
- **Path:** `public/assets/icons/item_sigil_dark.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Umbral Sigil. A carved dark rune stone used to evolve dark heroes. Coloured for the dark element. 32x32 pixel-art icon, transparent background, 1px dark outline so it reads on any panel.

#### AR-066 · Item icon: Saga Crystal

- **Asset ID:** `icon.item.saga_crystal`
- **Path:** `public/assets/icons/item_saga_crystal.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Saga Crystal. A crystal holding a fragment of a hero's legend. Needed for higher evolutions. 32x32 pixel-art icon, transparent background, 1px dark outline so it reads on any panel.

#### AR-067 · Item icon: Mythic Core

- **Asset ID:** `icon.item.mythic_core`
- **Path:** `public/assets/icons/item_mythic_core.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Mythic Core. A pulsing core of pure mythic power. Needed for the final evolutions. 32x32 pixel-art icon, transparent background, 1px dark outline so it reads on any panel.

#### AR-068 · Item icon: Minor Tome of Insight

- **Asset ID:** `icon.item.tome_minor`
- **Path:** `public/assets/icons/item_tome_minor.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Minor Tome of Insight. Grants 150 XP to a hero. 32x32 pixel-art icon, transparent background, 1px dark outline so it reads on any panel.

#### AR-069 · Item icon: Greater Tome of Insight

- **Asset ID:** `icon.item.tome_greater`
- **Path:** `public/assets/icons/item_tome_greater.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Greater Tome of Insight. Grants 900 XP to a hero. 32x32 pixel-art icon, transparent background, 1px dark outline so it reads on any panel.

### Ability and visual effects

#### AR-070 · Chain Lash hit effect

- **Asset ID:** `vfx.aurelle.chain_lash`
- **Path:** `public/assets/abilities/aurelle/chain_lash.png`
- **Size:** 576x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 6 frames of 96x96, 14 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** A flowering green vine whips in from the left and cracks against the target with leaf-shaped sparks. Horizontal sprite sheet, 6 frames of 96x96, transparent, additive-looking glow. Played centred on the target(s).

#### AR-071 · Binding Verse effect

- **Asset ID:** `vfx.aurelle.binding_verse`
- **Path:** `public/assets/abilities/aurelle/binding_verse.png`
- **Size:** 1024x128 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 8 frames of 128x128, 14 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Green runic text circles the target and tightens into thorned vines that snap shut. Horizontal sprite sheet, 8 frames of 128x128, transparent, additive-looking glow. Played centred on the target(s).

#### AR-072 · Grimoire of Chains effect

- **Asset ID:** `vfx.aurelle.grimoire_chains`
- **Path:** `public/assets/abilities/aurelle/grimoire_chains.png`
- **Size:** 1536x128 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 8 frames of 192x128, 14 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Thorned vines erupt from the ground in a sweeping line, binding everything in reach. Horizontal sprite sheet, 8 frames of 192x128, transparent, additive-looking glow. Played centred on the target(s).

#### AR-073 · Verdant Summons effect

- **Asset ID:** `vfx.aurelle.verdant_summons`
- **Path:** `public/assets/abilities/aurelle/verdant_summons.png`
- **Size:** 2560x256 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 10 frames of 256x256, 14 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** A large green summoning circle opens; spectral vines and leaf spirits burst out and slam down. Horizontal sprite sheet, 10 frames of 256x256, transparent, additive-looking glow. Played centred on the target(s).

#### AR-074 · Twin Pact: Thornfang Rush effect

- **Asset ID:** `vfx.aurelle.twin_pact`
- **Path:** `public/assets/abilities/aurelle/twin_pact.png`
- **Size:** 3072x256 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 12 frames of 256x256, 14 fps, plays once
- **Priority:** P2
- **Status:** requested
- **Description:** Thornfang the moss fox charges through in a streak of green light leaving thorn and petal trails. Horizontal sprite sheet, 12 frames of 256x256, transparent, additive-looking glow. Played centred on the target(s).

#### AR-075 · Eternal Grimoire: Sovereign Call effect

- **Asset ID:** `vfx.aurelle.eternal_grimoire`
- **Path:** `public/assets/abilities/aurelle/eternal_grimoire.png`
- **Size:** 3840x320 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 12 frames of 320x320, 14 fps, plays once
- **Priority:** P2
- **Status:** requested
- **Description:** The giant grimoire opens in the sky; golden-green light, a storm of petals and both companions descend in a massive radiant blast. Horizontal sprite sheet, 12 frames of 320x320, transparent, additive-looking glow. Played centred on the target(s).

#### AR-076 · Generic fire hit spark

- **Asset ID:** `vfx.hit.fire`
- **Path:** `public/assets/abilities/hit/fire.png`
- **Size:** 320x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 5 frames of 64x64, 14 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Small impact spark in the fire element style (a red-orange flame motif). Horizontal sprite sheet, 5 frames of 64x64, transparent, additive-looking glow. Played centred on the target(s).

#### AR-077 · Generic water hit spark

- **Asset ID:** `vfx.hit.water`
- **Path:** `public/assets/abilities/hit/water.png`
- **Size:** 320x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 5 frames of 64x64, 14 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Small impact spark in the water element style (a blue water droplet with a wave curl motif). Horizontal sprite sheet, 5 frames of 64x64, transparent, additive-looking glow. Played centred on the target(s).

#### AR-078 · Generic earth hit spark

- **Asset ID:** `vfx.hit.earth`
- **Path:** `public/assets/abilities/hit/earth.png`
- **Size:** 320x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 5 frames of 64x64, 14 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Small impact spark in the earth element style (a green leaf over a brown stone motif). Horizontal sprite sheet, 5 frames of 64x64, transparent, additive-looking glow. Played centred on the target(s).

#### AR-079 · Generic thunder hit spark

- **Asset ID:** `vfx.hit.thunder`
- **Path:** `public/assets/abilities/hit/thunder.png`
- **Size:** 320x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 5 frames of 64x64, 14 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Small impact spark in the thunder element style (a yellow lightning bolt motif). Horizontal sprite sheet, 5 frames of 64x64, transparent, additive-looking glow. Played centred on the target(s).

#### AR-080 · Generic light hit spark

- **Asset ID:** `vfx.hit.light`
- **Path:** `public/assets/abilities/hit/light.png`
- **Size:** 320x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 5 frames of 64x64, 14 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Small impact spark in the light element style (a white-gold radiant sun motif). Horizontal sprite sheet, 5 frames of 64x64, transparent, additive-looking glow. Played centred on the target(s).

#### AR-081 · Generic dark hit spark

- **Asset ID:** `vfx.hit.dark`
- **Path:** `public/assets/abilities/hit/dark.png`
- **Size:** 320x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 5 frames of 64x64, 14 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Small impact spark in the dark element style (a violet crescent moon with a shadow wisp motif). Horizontal sprite sheet, 5 frames of 64x64, transparent, additive-looking glow. Played centred on the target(s).

#### AR-082 · Summon portal

- **Asset ID:** `vfx.summon_portal`
- **Path:** `public/assets/abilities/summon_portal.png`
- **Size:** 3072x256 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 12 frames of 256x256, 14 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Teal-gold rune circle spins open, light pillar rises and bursts. Used for summon reveals. Horizontal sprite sheet, 12 frames of 256x256, transparent, additive-looking glow. Played centred on the target(s).

#### AR-083 · Evolution burst

- **Asset ID:** `vfx.evolution_burst`
- **Path:** `public/assets/abilities/evolution_burst.png`
- **Size:** 3072x256 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 12 frames of 256x256, 14 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Rising emerald-gold light spiral with chains shattering into sparkles. Used on the evolution screen. Horizontal sprite sheet, 12 frames of 256x256, transparent, additive-looking glow. Played centred on the target(s).

#### AR-084 · Cinder Breath (boss)

- **Asset ID:** `vfx.boss.cinder_breath`
- **Path:** `public/assets/abilities/boss/cinder_breath.png`
- **Size:** 2048x128 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 8 frames of 256x128, 14 fps, plays once
- **Priority:** P2
- **Status:** requested
- **Description:** A wide cone of embers and ash rolling from right to left across the hero line. Horizontal sprite sheet, 8 frames of 256x128, transparent, additive-looking glow. Played centred on the target(s).

## Batch 12: enemies that join the player (Zane, 2026-12-22)

Enemies the player beats can join as units and sit in the unit storage grid. Each needs one square portrait. Act I (P1) first, then the rest.

#### AR-630 · Soul orb (currency)

- **Asset ID:** `icon.currency.orbs`
- **Path:** `public/assets/icons/currency_orbs.png`
- **Size:** 128x128 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P1
- **Status:** delivered
- **Description:** A round violet spirit orb with a soft white swirl inside and a thin gold ring. A currency, so it must not look like a faceted soul stone. Crisp HD painted icon matching the gem and gold icons, transparent background, readable at 20 px.

#### AR-631 · Moss Slime: portrait

- **Asset ID:** `enemy.moss_slime.portrait`
- **Path:** `public/assets/enemies/moss_slime/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P1
- **Status:** requested
- **Description:** A wobbling green slime covered in moss and tiny mushrooms. Earth element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #5f9d3c, #2f5a24, accent #d9e66b.

#### AR-632 · Ember Imp: portrait

- **Asset ID:** `enemy.ember_imp.portrait`
- **Path:** `public/assets/enemies/ember_imp/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P1
- **Status:** requested
- **Description:** A small horned imp with a burning tail and a mischievous grin. Fire element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #c0442a, #5a1d14, accent #ffb347.

#### AR-633 · Brook Crab: portrait

- **Asset ID:** `enemy.brook_crab.portrait`
- **Path:** `public/assets/enemies/brook_crab/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P1
- **Status:** requested
- **Description:** A river crab with a mossy blue shell and oversized claws. Water element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #3d7fb6, #1f3e63, accent #a5e4ff.

#### AR-634 · Storm Wisp: portrait

- **Asset ID:** `enemy.storm_wisp.portrait`
- **Path:** `public/assets/enemies/storm_wisp/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P1
- **Status:** requested
- **Description:** A crackling yellow orb of living lightning with a tiny face. Lightning element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #e8d24a, #6b5bbf, accent #ffffff.

#### AR-635 · Grave Thrall: portrait

- **Asset ID:** `enemy.grave_thrall.portrait`
- **Path:** `public/assets/enemies/grave_thrall/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P1
- **Status:** requested
- **Description:** A hunched skeletal servant wrapped in tattered violet cloth. Dark element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #4a3a5e, #1e1828, accent #b07cff.

#### AR-636 · Orc Grunt: portrait

- **Asset ID:** `enemy.orc_grunt.portrait`
- **Path:** `public/assets/enemies/orc_grunt/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P1
- **Status:** requested
- **Description:** A green orc warrior with pale, empty eyes, patched leather armour and a chipped axe. Earth element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #6f8f4a, #4a3524, accent #d9d0a0.

#### AR-637 · Orc Spearhand: portrait

- **Asset ID:** `enemy.orc_spearhand.portrait`
- **Path:** `public/assets/enemies/orc_spearhand/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P1
- **Status:** requested
- **Description:** A lean orc in a boar-hide hood carrying a bundle of throwing spears. Earth element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #7f9a55, #5a4630, accent #c9d3dc.

#### AR-638 · Bog Lurker: portrait

- **Asset ID:** `enemy.bog_lurker.portrait`
- **Path:** `public/assets/enemies/bog_lurker/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P1
- **Status:** requested
- **Description:** A wide, toad-like swamp beast with reeds growing from its back. Water element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #46603a, #26351f, accent #b7d36a.

#### AR-639 · Mire Witch: portrait

- **Asset ID:** `enemy.mire_witch.portrait`
- **Path:** `public/assets/enemies/mire_witch/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P1
- **Status:** requested
- **Description:** A stooped witch in a cloak of moss and crow feathers, holding a lantern of green light. Dark element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #4f4a66, #2a2438, accent #9fe07a.

#### AR-640 · Orc Brute: portrait

- **Asset ID:** `enemy.orc_brute.portrait`
- **Path:** `public/assets/enemies/orc_brute/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P1
- **Status:** requested
- **Description:** A massive orc with one iron arm guard and a tree-trunk club. Earth element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #5f7f3f, #3a2a1c, accent #c96a2a.

#### AR-641 · Dire Boar: portrait

- **Asset ID:** `enemy.dire_boar.portrait`
- **Path:** `public/assets/enemies/dire_boar/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P1
- **Status:** requested
- **Description:** A war boar with broken tusks, a spiked harness and a scarred snout. Earth element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #6a4a34, #3a261a, accent #efe2c0.

#### AR-642 · War Drummer: portrait

- **Asset ID:** `enemy.war_drummer.portrait`
- **Path:** `public/assets/enemies/war_drummer/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P1
- **Status:** requested
- **Description:** An orc with a great hide drum strapped to the chest and two bone beaters. Lightning element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #7a8a4a, #5a2f22, accent #e8c24a.

#### AR-643 · Cinder Hound: portrait

- **Asset ID:** `enemy.cinder_hound.portrait`
- **Path:** `public/assets/enemies/cinder_hound/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P1
- **Status:** requested
- **Description:** A lean black hound with glowing cracks in its hide and smoke at its jaws. Fire element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #4a2a22, #1f1412, accent #ff8a3a.

#### AR-644 · Orc Shaman: portrait

- **Asset ID:** `enemy.orc_shaman.portrait`
- **Path:** `public/assets/enemies/orc_shaman/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P1
- **Status:** requested
- **Description:** An orc elder with ash markings, a skull staff and a handful of living fire. Fire element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #6f8a50, #7a2f1f, accent #ffb347.

#### AR-645 · Ironhide Troll: portrait

- **Asset ID:** `enemy.ironhide_troll.portrait`
- **Path:** `public/assets/enemies/ironhide_troll/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P1
- **Status:** requested
- **Description:** A hulking troll with skin like rusted iron plates and tiny, puzzled eyes. Earth element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #6d7568, #3c423a, accent #a8b0a0.

#### AR-646 · Orc Warguard: portrait

- **Asset ID:** `enemy.orc_warguard.portrait`
- **Path:** `public/assets/enemies/orc_warguard/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P1
- **Status:** requested
- **Description:** One of the warlord's own guard: black plate, red sash and a two-handed cleaver. Earth element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #587a3e, #5b1f1f, accent #d8b04a.

#### AR-647 · Drowned Sailor: portrait

- **Asset ID:** `enemy.drowned_sailor.portrait`
- **Path:** `public/assets/enemies/drowned_sailor/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P2
- **Status:** requested
- **Description:** A barnacled sailor with seaweed hair, a rusted cutlass and lantern-pale eyes. Water element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #6fa3a0, #24404a, accent #d9e6c0.

#### AR-648 · Reef Crawler: portrait

- **Asset ID:** `enemy.reef_crawler.portrait`
- **Path:** `public/assets/enemies/reef_crawler/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P2
- **Status:** requested
- **Description:** A crab the size of a cart with living coral on its shell. Water element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #c06a5a, #5a2a34, accent #ffd0a0.

#### AR-649 · Gull Harpy: portrait

- **Asset ID:** `enemy.gull_harpy.portrait`
- **Path:** `public/assets/enemies/gull_harpy/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P2
- **Status:** requested
- **Description:** A harpy with ragged gull wings, a hooked beak and a necklace of stolen buttons. Lightning element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #e4e6ea, #6a7684, accent #f0b040.

#### AR-650 · Tide Wisp: portrait

- **Asset ID:** `enemy.tide_wisp.portrait`
- **Path:** `public/assets/enemies/tide_wisp/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P2
- **Status:** requested
- **Description:** A floating curl of seawater with two bright bubbles for eyes. Water element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #5fc0e0, #1f5a80, accent #e0ffff.

#### AR-651 · Coral Golem: portrait

- **Asset ID:** `enemy.coral_golem.portrait`
- **Path:** `public/assets/enemies/coral_golem/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P2
- **Status:** requested
- **Description:** A golem of stacked pink coral with a glowing pearl in its chest. Water element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #d0788a, #4a3a5a, accent #8ff0e0.

#### AR-652 · Pearl Acolyte: portrait

- **Asset ID:** `enemy.pearl_acolyte.portrait`
- **Path:** `public/assets/enemies/pearl_acolyte/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P2
- **Status:** requested
- **Description:** A veiled underwater novice in white robes who swings a pearl censer. Light element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #e8e4f0, #6a8ab0, accent #fff0c0.

#### AR-653 · Lost Siren: portrait

- **Asset ID:** `enemy.siren.portrait`
- **Path:** `public/assets/enemies/siren/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P2
- **Status:** requested
- **Description:** A siren with torn fins and a broken harp, singing the same few notes. Water element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #4a9ab0, #2a3a6a, accent #f0a0c0.

#### AR-654 · Abyss Eel: portrait

- **Asset ID:** `enemy.abyss_eel.portrait`
- **Path:** `public/assets/enemies/abyss_eel/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P2
- **Status:** requested
- **Description:** A long black eel with bars of blue lightning running down its body. Lightning element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #2a3a7a, #141a3a, accent #8fe8ff.

#### AR-655 · Trench Knight: portrait

- **Asset ID:** `enemy.trench_knight.portrait`
- **Path:** `public/assets/enemies/trench_knight/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P2
- **Status:** requested
- **Description:** A knight in corroded deep-sea plate with a teal glow behind the visor. Dark element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #4a5a6a, #1c242e, accent #58e0c8.

#### AR-656 · Sky Raider: portrait

- **Asset ID:** `enemy.sky_raider.portrait`
- **Path:** `public/assets/enemies/sky_raider/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P2
- **Status:** requested
- **Description:** A goggled pirate of the air with a hooked blade and a patched glider. Lightning element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #8a6a4a, #2f4a7a, accent #f0c040.

#### AR-657 · Cloud Ram: portrait

- **Asset ID:** `enemy.cloud_ram.portrait`
- **Path:** `public/assets/enemies/cloud_ram/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P2
- **Status:** requested
- **Description:** A stout ram whose fleece is a small thundercloud. Light element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #eef0f8, #8a90b0, accent #f0d060.

#### AR-658 · Rune Sentinel: portrait

- **Asset ID:** `enemy.rune_sentinel.portrait`
- **Path:** `public/assets/enemies/rune_sentinel/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P2
- **Status:** requested
- **Description:** A square stone guardian with floating fists and blue counting runes. Earth element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #8a8a90, #4a4a58, accent #7fd0ff.

#### AR-659 · Wind Dancer: portrait

- **Asset ID:** `enemy.wind_dancer.portrait`
- **Path:** `public/assets/enemies/wind_dancer/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P2
- **Status:** requested
- **Description:** A ribbon of wind in the rough shape of a dancer. Lightning element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #b0e0d0, #4a8a90, accent #ffffff.

#### AR-660 · Stormwarden: portrait

- **Asset ID:** `enemy.stormwarden.portrait`
- **Path:** `public/assets/enemies/stormwarden/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P2
- **Status:** requested
- **Description:** A soldier in blue and brass armour with a lightning-rod halberd. Lightning element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #3f5a9a, #1f2a4a, accent #f0d850.

#### AR-661 · Thunder Drake: portrait

- **Asset ID:** `enemy.thunder_drake.portrait`
- **Path:** `public/assets/enemies/thunder_drake/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P2
- **Status:** requested
- **Description:** A young two-winged drake with a broken collar and sparks along its horns. Lightning element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #5a6ab8, #2a2a58, accent #ffe060.

#### AR-662 · Echo Shade: portrait

- **Asset ID:** `enemy.echo_shade.portrait`
- **Path:** `public/assets/enemies/echo_shade/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P2
- **Status:** requested
- **Description:** A pale outline of a person, mouth open, always one word behind. Dark element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #8a86a8, #3a3850, accent #e0e0ff.

#### AR-663 · Dune Stalker: portrait

- **Asset ID:** `enemy.dune_stalker.portrait`
- **Path:** `public/assets/enemies/dune_stalker/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P2
- **Status:** requested
- **Description:** A sand-coloured hunting lizard with long legs and a frilled neck. Earth element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #d0a860, #7a5a30, accent #40e0a0.

#### AR-664 · Sand Shaper: portrait

- **Asset ID:** `enemy.sand_shaper.portrait`
- **Path:** `public/assets/enemies/sand_shaper/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P2
- **Status:** requested
- **Description:** A veiled desert mage with sand spiralling around both hands. Earth element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #c89a50, #6a3a2a, accent #ffe8a0.

#### AR-665 · Furnace Thrall: portrait

- **Asset ID:** `enemy.furnace_thrall.portrait`
- **Path:** `public/assets/enemies/furnace_thrall/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P2
- **Status:** requested
- **Description:** A soot-black worker with a small furnace door set into the chest. Fire element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #8a4a3a, #3a1f1a, accent #ffa040.

#### AR-666 · Brass Legionary: portrait

- **Asset ID:** `enemy.brass_legionary.portrait`
- **Path:** `public/assets/enemies/brass_legionary/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P2
- **Status:** requested
- **Description:** A legion soldier in brass scale with a tower shield and a blank faceplate. Fire element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #c8963a, #6a2a1f, accent #fff0b0.

#### AR-667 · Magma Brute: portrait

- **Asset ID:** `enemy.magma_brute.portrait`
- **Path:** `public/assets/enemies/magma_brute/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P2
- **Status:** requested
- **Description:** A walking heap of black rock with lava in its joints. Fire element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #4a2f2a, #231512, accent #ff6a1f.

#### AR-668 · Ash Revenant: portrait

- **Asset ID:** `enemy.ash_revenant.portrait`
- **Path:** `public/assets/enemies/ash_revenant/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P2
- **Status:** requested
- **Description:** A drifting figure of grey ash around one stubborn ember. Dark element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #8a8480, #3a3634, accent #ff9a60.

#### AR-669 · Flame Oracle: portrait

- **Asset ID:** `enemy.flame_oracle.portrait`
- **Path:** `public/assets/enemies/flame_oracle/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P2
- **Status:** requested
- **Description:** A blindfolded oracle in orange silk with three candles for a crown. Fire element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #d06a3a, #5a1f3a, accent #ffe080.

#### AR-670 · Gilded Zealot: portrait

- **Asset ID:** `enemy.gilded_zealot.portrait`
- **Path:** `public/assets/enemies/gilded_zealot/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P2
- **Status:** requested
- **Description:** A smiling pilgrim in white and gold who carries a sun-headed mace. Light element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #f0e0b0, #a07a2a, accent #ffffff.

#### AR-671 · Lantern Monk: portrait

- **Asset ID:** `enemy.lantern_monk.portrait`
- **Path:** `public/assets/enemies/lantern_monk/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P2
- **Status:** requested
- **Description:** A shaven monk with a pole strung with dozens of small lamps. Light element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #d8b878, #6a4a2a, accent #fff4a0.

#### AR-672 · Censer Bearer: portrait

- **Asset ID:** `enemy.censer_bearer.portrait`
- **Path:** `public/assets/enemies/censer_bearer/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P2
- **Status:** requested
- **Description:** A hooded bearer who swings a golden censer of sweet, heavy smoke. Light element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #e8e0d0, #8a6a4a, accent #f0c0ff.

#### AR-673 · Seraph Guard: portrait

- **Asset ID:** `enemy.seraph_guard.portrait`
- **Path:** `public/assets/enemies/seraph_guard/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P2
- **Status:** requested
- **Description:** A winged guardian in gold plate, with a painted-on smile. Light element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #fff0c8, #c0963a, accent #8fe0ff.

#### AR-674 · Mirror Saint: portrait

- **Asset ID:** `enemy.mirror_saint.portrait`
- **Path:** `public/assets/enemies/mirror_saint/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P2
- **Status:** requested
- **Description:** A robed statue with a polished mirror in place of its face. Light element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #cfe0ea, #7a8a9a, accent #ffffff.

#### AR-675 · Grief Wraith: portrait

- **Asset ID:** `enemy.grief_wraith.portrait`
- **Path:** `public/assets/enemies/grief_wraith/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P2
- **Status:** requested
- **Description:** A tall, dripping figure wrapped in thousands of ribbons. Water element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #5a7a9a, #2a344a, accent #c0e0ff.

#### AR-676 · Sun Lion: portrait

- **Asset ID:** `enemy.sun_lion.portrait`
- **Path:** `public/assets/enemies/sun_lion/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P2
- **Status:** requested
- **Description:** A golden lion whose mane is made of slow, bright flame. Fire element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #f0b850, #a0601f, accent #fff6c0.

#### AR-677 · Ink Hound: portrait

- **Asset ID:** `enemy.ink_hound.portrait`
- **Path:** `public/assets/enemies/ink_hound/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P2
- **Status:** requested
- **Description:** A hound made of dripping ink that leaves smudged footprints. Dark element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #22222e, #0c0c14, accent #b8a0ff.

#### AR-678 · Hollow Soldier: portrait

- **Asset ID:** `enemy.hollow_soldier.portrait`
- **Path:** `public/assets/enemies/hollow_soldier/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P2
- **Status:** requested
- **Description:** An empty suit of mismatched armour with grey light where a face should be. Dark element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #7a7a88, #34343f, accent #e0e0f0.

#### AR-679 · Nightmare Stag: portrait

- **Asset ID:** `enemy.nightmare_stag.portrait`
- **Path:** `public/assets/enemies/nightmare_stag/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P2
- **Status:** requested
- **Description:** A huge, thin stag with too many antlers and stars in its hide. Dark element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #3a2f58, #181428, accent #ff70c0.

#### AR-680 · Moon-Eater: portrait

- **Asset ID:** `enemy.moon_eater.portrait`
- **Path:** `public/assets/enemies/moon_eater/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P2
- **Status:** requested
- **Description:** A round, wide-mouthed night beast with a crescent glow in its belly. Water element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #4a5a80, #1c2238, accent #f4f0d0.

#### AR-681 · Quill Wraith: portrait

- **Asset ID:** `enemy.quill_wraith.portrait`
- **Path:** `public/assets/enemies/quill_wraith/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P2
- **Status:** requested
- **Description:** A floating scribe's robe with a ring of red-tipped quills instead of a head. Dark element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #d8d0c0, #2a2030, accent #c02a3a.

#### AR-682 · Void Colossus: portrait

- **Asset ID:** `enemy.void_colossus.portrait`
- **Path:** `public/assets/enemies/void_colossus/portrait.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P2
- **Status:** requested
- **Description:** A tower-tall giant cut out of the world, with torn paper at its edges. Dark element. Head-and-shoulders portrait for a square unit tile and the battle panels, FACING LEFT, the head filling about two thirds of the frame, clean smooth painted art (not pixel art), transparent background. Main colours #1a1428, #08060e, accent #8a52c9.

#### AR-683 · Moss Slime: splash art

- **Asset ID:** `enemy.moss_slime.splash`
- **Path:** `public/assets/enemies/moss_slime/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A wobbling green slime covered in moss and tiny mushrooms. Earth element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #5f9d3c, #2f5a24, accent #d9e66b.

#### AR-684 · Ember Imp: splash art

- **Asset ID:** `enemy.ember_imp.splash`
- **Path:** `public/assets/enemies/ember_imp/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A small horned imp with a burning tail and a mischievous grin. Fire element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #c0442a, #5a1d14, accent #ffb347.

#### AR-685 · Brook Crab: splash art

- **Asset ID:** `enemy.brook_crab.splash`
- **Path:** `public/assets/enemies/brook_crab/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A river crab with a mossy blue shell and oversized claws. Water element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #3d7fb6, #1f3e63, accent #a5e4ff.

#### AR-686 · Storm Wisp: splash art

- **Asset ID:** `enemy.storm_wisp.splash`
- **Path:** `public/assets/enemies/storm_wisp/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A crackling yellow orb of living lightning with a tiny face. Lightning element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #e8d24a, #6b5bbf, accent #ffffff.

#### AR-687 · Grave Thrall: splash art

- **Asset ID:** `enemy.grave_thrall.splash`
- **Path:** `public/assets/enemies/grave_thrall/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A hunched skeletal servant wrapped in tattered violet cloth. Dark element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #4a3a5e, #1e1828, accent #b07cff.

#### AR-688 · Orc Grunt: splash art

- **Asset ID:** `enemy.orc_grunt.splash`
- **Path:** `public/assets/enemies/orc_grunt/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A green orc warrior with pale, empty eyes, patched leather armour and a chipped axe. Earth element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #6f8f4a, #4a3524, accent #d9d0a0.

#### AR-689 · Orc Spearhand: splash art

- **Asset ID:** `enemy.orc_spearhand.splash`
- **Path:** `public/assets/enemies/orc_spearhand/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A lean orc in a boar-hide hood carrying a bundle of throwing spears. Earth element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #7f9a55, #5a4630, accent #c9d3dc.

#### AR-690 · Bog Lurker: splash art

- **Asset ID:** `enemy.bog_lurker.splash`
- **Path:** `public/assets/enemies/bog_lurker/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A wide, toad-like swamp beast with reeds growing from its back. Water element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #46603a, #26351f, accent #b7d36a.

#### AR-691 · Mire Witch: splash art

- **Asset ID:** `enemy.mire_witch.splash`
- **Path:** `public/assets/enemies/mire_witch/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A stooped witch in a cloak of moss and crow feathers, holding a lantern of green light. Dark element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #4f4a66, #2a2438, accent #9fe07a.

#### AR-692 · Orc Brute: splash art

- **Asset ID:** `enemy.orc_brute.splash`
- **Path:** `public/assets/enemies/orc_brute/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A massive orc with one iron arm guard and a tree-trunk club. Earth element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #5f7f3f, #3a2a1c, accent #c96a2a.

#### AR-693 · Dire Boar: splash art

- **Asset ID:** `enemy.dire_boar.splash`
- **Path:** `public/assets/enemies/dire_boar/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A war boar with broken tusks, a spiked harness and a scarred snout. Earth element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #6a4a34, #3a261a, accent #efe2c0.

#### AR-694 · War Drummer: splash art

- **Asset ID:** `enemy.war_drummer.splash`
- **Path:** `public/assets/enemies/war_drummer/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** An orc with a great hide drum strapped to the chest and two bone beaters. Lightning element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #7a8a4a, #5a2f22, accent #e8c24a.

#### AR-695 · Cinder Hound: splash art

- **Asset ID:** `enemy.cinder_hound.splash`
- **Path:** `public/assets/enemies/cinder_hound/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A lean black hound with glowing cracks in its hide and smoke at its jaws. Fire element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #4a2a22, #1f1412, accent #ff8a3a.

#### AR-696 · Orc Shaman: splash art

- **Asset ID:** `enemy.orc_shaman.splash`
- **Path:** `public/assets/enemies/orc_shaman/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** An orc elder with ash markings, a skull staff and a handful of living fire. Fire element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #6f8a50, #7a2f1f, accent #ffb347.

#### AR-697 · Ironhide Troll: splash art

- **Asset ID:** `enemy.ironhide_troll.splash`
- **Path:** `public/assets/enemies/ironhide_troll/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A hulking troll with skin like rusted iron plates and tiny, puzzled eyes. Earth element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #6d7568, #3c423a, accent #a8b0a0.

#### AR-698 · Orc Warguard: splash art

- **Asset ID:** `enemy.orc_warguard.splash`
- **Path:** `public/assets/enemies/orc_warguard/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** One of the warlord's own guard: black plate, red sash and a two-handed cleaver. Earth element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #587a3e, #5b1f1f, accent #d8b04a.

#### AR-699 · Drowned Sailor: splash art

- **Asset ID:** `enemy.drowned_sailor.splash`
- **Path:** `public/assets/enemies/drowned_sailor/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A barnacled sailor with seaweed hair, a rusted cutlass and lantern-pale eyes. Water element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #6fa3a0, #24404a, accent #d9e6c0.

#### AR-700 · Reef Crawler: splash art

- **Asset ID:** `enemy.reef_crawler.splash`
- **Path:** `public/assets/enemies/reef_crawler/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A crab the size of a cart with living coral on its shell. Water element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #c06a5a, #5a2a34, accent #ffd0a0.

#### AR-701 · Gull Harpy: splash art

- **Asset ID:** `enemy.gull_harpy.splash`
- **Path:** `public/assets/enemies/gull_harpy/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A harpy with ragged gull wings, a hooked beak and a necklace of stolen buttons. Lightning element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #e4e6ea, #6a7684, accent #f0b040.

#### AR-702 · Tide Wisp: splash art

- **Asset ID:** `enemy.tide_wisp.splash`
- **Path:** `public/assets/enemies/tide_wisp/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A floating curl of seawater with two bright bubbles for eyes. Water element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #5fc0e0, #1f5a80, accent #e0ffff.

#### AR-703 · Coral Golem: splash art

- **Asset ID:** `enemy.coral_golem.splash`
- **Path:** `public/assets/enemies/coral_golem/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A golem of stacked pink coral with a glowing pearl in its chest. Water element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #d0788a, #4a3a5a, accent #8ff0e0.

#### AR-704 · Pearl Acolyte: splash art

- **Asset ID:** `enemy.pearl_acolyte.splash`
- **Path:** `public/assets/enemies/pearl_acolyte/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A veiled underwater novice in white robes who swings a pearl censer. Light element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #e8e4f0, #6a8ab0, accent #fff0c0.

#### AR-705 · Lost Siren: splash art

- **Asset ID:** `enemy.siren.splash`
- **Path:** `public/assets/enemies/siren/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A siren with torn fins and a broken harp, singing the same few notes. Water element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #4a9ab0, #2a3a6a, accent #f0a0c0.

#### AR-706 · Abyss Eel: splash art

- **Asset ID:** `enemy.abyss_eel.splash`
- **Path:** `public/assets/enemies/abyss_eel/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A long black eel with bars of blue lightning running down its body. Lightning element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #2a3a7a, #141a3a, accent #8fe8ff.

#### AR-707 · Trench Knight: splash art

- **Asset ID:** `enemy.trench_knight.splash`
- **Path:** `public/assets/enemies/trench_knight/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A knight in corroded deep-sea plate with a teal glow behind the visor. Dark element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #4a5a6a, #1c242e, accent #58e0c8.

#### AR-708 · Sky Raider: splash art

- **Asset ID:** `enemy.sky_raider.splash`
- **Path:** `public/assets/enemies/sky_raider/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A goggled pirate of the air with a hooked blade and a patched glider. Lightning element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #8a6a4a, #2f4a7a, accent #f0c040.

#### AR-709 · Cloud Ram: splash art

- **Asset ID:** `enemy.cloud_ram.splash`
- **Path:** `public/assets/enemies/cloud_ram/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A stout ram whose fleece is a small thundercloud. Light element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #eef0f8, #8a90b0, accent #f0d060.

#### AR-710 · Rune Sentinel: splash art

- **Asset ID:** `enemy.rune_sentinel.splash`
- **Path:** `public/assets/enemies/rune_sentinel/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A square stone guardian with floating fists and blue counting runes. Earth element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #8a8a90, #4a4a58, accent #7fd0ff.

#### AR-711 · Wind Dancer: splash art

- **Asset ID:** `enemy.wind_dancer.splash`
- **Path:** `public/assets/enemies/wind_dancer/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A ribbon of wind in the rough shape of a dancer. Lightning element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #b0e0d0, #4a8a90, accent #ffffff.

#### AR-712 · Stormwarden: splash art

- **Asset ID:** `enemy.stormwarden.splash`
- **Path:** `public/assets/enemies/stormwarden/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A soldier in blue and brass armour with a lightning-rod halberd. Lightning element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #3f5a9a, #1f2a4a, accent #f0d850.

#### AR-713 · Thunder Drake: splash art

- **Asset ID:** `enemy.thunder_drake.splash`
- **Path:** `public/assets/enemies/thunder_drake/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A young two-winged drake with a broken collar and sparks along its horns. Lightning element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #5a6ab8, #2a2a58, accent #ffe060.

#### AR-714 · Echo Shade: splash art

- **Asset ID:** `enemy.echo_shade.splash`
- **Path:** `public/assets/enemies/echo_shade/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A pale outline of a person, mouth open, always one word behind. Dark element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #8a86a8, #3a3850, accent #e0e0ff.

#### AR-715 · Dune Stalker: splash art

- **Asset ID:** `enemy.dune_stalker.splash`
- **Path:** `public/assets/enemies/dune_stalker/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A sand-coloured hunting lizard with long legs and a frilled neck. Earth element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #d0a860, #7a5a30, accent #40e0a0.

#### AR-716 · Sand Shaper: splash art

- **Asset ID:** `enemy.sand_shaper.splash`
- **Path:** `public/assets/enemies/sand_shaper/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A veiled desert mage with sand spiralling around both hands. Earth element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #c89a50, #6a3a2a, accent #ffe8a0.

#### AR-717 · Furnace Thrall: splash art

- **Asset ID:** `enemy.furnace_thrall.splash`
- **Path:** `public/assets/enemies/furnace_thrall/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A soot-black worker with a small furnace door set into the chest. Fire element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #8a4a3a, #3a1f1a, accent #ffa040.

#### AR-718 · Brass Legionary: splash art

- **Asset ID:** `enemy.brass_legionary.splash`
- **Path:** `public/assets/enemies/brass_legionary/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A legion soldier in brass scale with a tower shield and a blank faceplate. Fire element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #c8963a, #6a2a1f, accent #fff0b0.

#### AR-719 · Magma Brute: splash art

- **Asset ID:** `enemy.magma_brute.splash`
- **Path:** `public/assets/enemies/magma_brute/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A walking heap of black rock with lava in its joints. Fire element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #4a2f2a, #231512, accent #ff6a1f.

#### AR-720 · Ash Revenant: splash art

- **Asset ID:** `enemy.ash_revenant.splash`
- **Path:** `public/assets/enemies/ash_revenant/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A drifting figure of grey ash around one stubborn ember. Dark element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #8a8480, #3a3634, accent #ff9a60.

#### AR-721 · Flame Oracle: splash art

- **Asset ID:** `enemy.flame_oracle.splash`
- **Path:** `public/assets/enemies/flame_oracle/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A blindfolded oracle in orange silk with three candles for a crown. Fire element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #d06a3a, #5a1f3a, accent #ffe080.

#### AR-722 · Gilded Zealot: splash art

- **Asset ID:** `enemy.gilded_zealot.splash`
- **Path:** `public/assets/enemies/gilded_zealot/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A smiling pilgrim in white and gold who carries a sun-headed mace. Light element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #f0e0b0, #a07a2a, accent #ffffff.

#### AR-723 · Lantern Monk: splash art

- **Asset ID:** `enemy.lantern_monk.splash`
- **Path:** `public/assets/enemies/lantern_monk/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A shaven monk with a pole strung with dozens of small lamps. Light element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #d8b878, #6a4a2a, accent #fff4a0.

#### AR-724 · Censer Bearer: splash art

- **Asset ID:** `enemy.censer_bearer.splash`
- **Path:** `public/assets/enemies/censer_bearer/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A hooded bearer who swings a golden censer of sweet, heavy smoke. Light element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #e8e0d0, #8a6a4a, accent #f0c0ff.

#### AR-725 · Seraph Guard: splash art

- **Asset ID:** `enemy.seraph_guard.splash`
- **Path:** `public/assets/enemies/seraph_guard/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A winged guardian in gold plate, with a painted-on smile. Light element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #fff0c8, #c0963a, accent #8fe0ff.

#### AR-726 · Mirror Saint: splash art

- **Asset ID:** `enemy.mirror_saint.splash`
- **Path:** `public/assets/enemies/mirror_saint/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A robed statue with a polished mirror in place of its face. Light element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #cfe0ea, #7a8a9a, accent #ffffff.

#### AR-727 · Grief Wraith: splash art

- **Asset ID:** `enemy.grief_wraith.splash`
- **Path:** `public/assets/enemies/grief_wraith/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A tall, dripping figure wrapped in thousands of ribbons. Water element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #5a7a9a, #2a344a, accent #c0e0ff.

#### AR-728 · Sun Lion: splash art

- **Asset ID:** `enemy.sun_lion.splash`
- **Path:** `public/assets/enemies/sun_lion/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A golden lion whose mane is made of slow, bright flame. Fire element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #f0b850, #a0601f, accent #fff6c0.

#### AR-729 · Ink Hound: splash art

- **Asset ID:** `enemy.ink_hound.splash`
- **Path:** `public/assets/enemies/ink_hound/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A hound made of dripping ink that leaves smudged footprints. Dark element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #22222e, #0c0c14, accent #b8a0ff.

#### AR-730 · Hollow Soldier: splash art

- **Asset ID:** `enemy.hollow_soldier.splash`
- **Path:** `public/assets/enemies/hollow_soldier/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** An empty suit of mismatched armour with grey light where a face should be. Dark element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #7a7a88, #34343f, accent #e0e0f0.

#### AR-731 · Nightmare Stag: splash art

- **Asset ID:** `enemy.nightmare_stag.splash`
- **Path:** `public/assets/enemies/nightmare_stag/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A huge, thin stag with too many antlers and stars in its hide. Dark element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #3a2f58, #181428, accent #ff70c0.

#### AR-732 · Moon-Eater: splash art

- **Asset ID:** `enemy.moon_eater.splash`
- **Path:** `public/assets/enemies/moon_eater/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A round, wide-mouthed night beast with a crescent glow in its belly. Water element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #4a5a80, #1c2238, accent #f4f0d0.

#### AR-733 · Quill Wraith: splash art

- **Asset ID:** `enemy.quill_wraith.splash`
- **Path:** `public/assets/enemies/quill_wraith/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A floating scribe's robe with a ring of red-tipped quills instead of a head. Dark element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #d8d0c0, #2a2030, accent #c02a3a.

#### AR-734 · Void Colossus: splash art

- **Asset ID:** `enemy.void_colossus.splash`
- **Path:** `public/assets/enemies/void_colossus/splash.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, smooth painted art
- **Priority:** P3
- **Status:** requested
- **Description:** A tower-tall giant cut out of the world, with torn paper at its edges. Dark element. Full-body splash for the unit detail screen, FACING LEFT, feet inside the frame, matching its portrait, clean smooth painted art (not pixel art), transparent background. Main colours #1a1428, #08060e, accent #8a52c9.

## Batch 12: one gothic look on every screen (Zane, 2026-12-22)

Zane wants every screen gothic, clean and rich, with no cartoonish backgrounds. These two still break that look.

#### AR-738 · Main menu hall

- **Asset ID:** `bg.menu_hall`
- **Path:** `public/assets/backgrounds/menu_hall.png`
- **Size:** 1080x1920 px
- **Format:** PNG, opaque
- **Priority:** P1
- **Status:** not needed, replaced by `bg.home_kingdom` (AR-740)
- **Description:** The main menu backdrop in the same royal kingdom as bg.summon_hall and bg.units: a gothic castle balcony or throne hall at blue dusk, tall pointed arches, teal banners with antique-gold trim, a far view of a dark kingdom with a few lit windows. Calm and dark overall. The top 15% sits under the player header, the middle 50% behind five tall team cards, the bottom 30% behind the Quest banner and dock, so put the detail in the arches at the sides and top. Smooth HD painting, opaque, no characters, no text, no bright sunset, no cartoon outlines.

#### AR-739 · Village ground at dusk

- **Asset ID:** `bg.village_dusk`
- **Path:** `public/assets/backgrounds/village_dusk.png`
- **Size:** 1080x1920 px
- **Format:** PNG, opaque
- **Priority:** P1
- **Status:** requested
- **Description:** Portrait village ground behind the seven village buildings, at blue dusk: dark moss and trodden earth paths with lanterns, a stream at one edge, pine trees and a low stone wall around the border. Crisp original pixel art on a 270x480 working grid enlarged 4x nearest-neighbour, matching the building sprites. Leave flat, quiet clearings at 18%, 50% and 82% across, and 27%, 51% and 76% down, because buildings stand there. Muted deep greens and teals, no bright lime grass. Opaque, no buildings, no characters, no text.

## Batch 13: the new home screen (Zane, 2026-12-22)

The layout is built from [mobile_home_revised.png](previews/mobile_home_revised.png). Each piece appears by itself once its file is delivered.

#### AR-740 · Floating crystal kingdom

- **Asset ID:** `bg.home_kingdom`
- **Path:** `public/assets/backgrounds/home_kingdom.png`
- **Size:** 1080x1920 px
- **Format:** PNG, opaque
- **Priority:** P0
- **Status:** requested
- **Description:** Cut from the design in docs/previews/mobile_home_revised.png. The scene alone: deep blue floating crystal kingdom, castles on islands, waterfalls, red banners at the top corners, blue crystals and stone steps at the bottom. No hero, flames, logo, buttons, icons or text. The hero stands in the middle, so keep the castles at the sides and above. The bottom 20% goes dark navy behind the buttons. Keep key detail 10% away from the edges.

#### AR-741 · Home hero without a background

- **Asset ID:** `hero.brann.t1.home`
- **Path:** `public/assets/heroes/brann/home/t1.png`
- **Size:** 1080x1620 px
- **Format:** PNG, transparent
- **Priority:** P0
- **Status:** requested
- **Description:** Cut from the design in docs/previews/mobile_home_revised.png. The red-haired hero alone with his cape, sword and flames, full body, feet at the bottom edge, about 4% clear at the top, fully transparent around him with no halo. The game uses it only on the home screen when Brann leads the team; it does not replace his approved splash art.

#### AR-742 · Mythic Saga crest logo

- **Asset ID:** `ui.logo_crest`
- **Path:** `public/assets/ui/logo_crest.png`
- **Size:** 1024x512 px
- **Format:** PNG, transparent
- **Priority:** P0
- **Status:** requested
- **Description:** Cut from the design in docs/previews/mobile_home_revised.png. The gold Mythic Saga logo on its dark blue crystal burst, centred, transparent around it.

#### AR-743 · Home header

- **Asset ID:** `ui.kit.home_header`
- **Path:** `public/assets/ui/kit/home_header.png`
- **Size:** 1080x260 px
- **Format:** PNG, transparent
- **Priority:** P0
- **Status:** requested
- **Description:** Cut from the design in docs/previews/mobile_home_revised.png. Navy and gold profile header, edge to edge. The game writes into fixed places, so keep them empty and exactly here: portrait circle centre x 119, y 132, radius 70; name and two bars in x 215 to 540, y 65 to 205; gold value slot x 555 to 975, y 75 to 130; gem value slot x 555 to 975, y 142 to 197. No text, numbers, coin or gem.

#### AR-744 · Home action tile

- **Asset ID:** `ui.kit.home_tile`
- **Path:** `public/assets/ui/kit/home_tile.png`
- **Size:** 384x232 px
- **Format:** PNG, transparent
- **Priority:** P0
- **Status:** requested
- **Description:** Cut from the design in docs/previews/mobile_home_revised.png. The empty navy octagon with the thick gold rim used for Summon, Quest and Shop. No icon, no text.

#### AR-745 · Home tab

- **Asset ID:** `ui.kit.home_dock`
- **Path:** `public/assets/ui/kit/home_dock.png`
- **Size:** 192x204 px
- **Format:** PNG, transparent
- **Priority:** P0
- **Status:** requested
- **Description:** Cut from the design in docs/previews/mobile_home_revised.png. The empty navy bottom tab with a thin gold rim. No icon, no text.

#### AR-746 · Home tab, lit

- **Asset ID:** `ui.kit.home_dock_on`
- **Path:** `public/assets/ui/kit/home_dock_on.png`
- **Size:** 192x204 px
- **Format:** PNG, transparent
- **Priority:** P0
- **Status:** requested
- **Description:** Cut from the design in docs/previews/mobile_home_revised.png. The same tab lit bright blue with a glowing rim, for the open screen. Keep the glow inside the canvas. No icon, no text.

#### AR-747 · Summon tile icon

- **Asset ID:** `icon.home.summon`
- **Path:** `public/assets/icons/home_summon.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent
- **Priority:** P0
- **Status:** requested
- **Description:** Cut from the design in docs/previews/mobile_home_revised.png. The violet crystal cluster on a glowing gold ring, filling the square, sitting on the bottom edge. No text.

#### AR-748 · Quest tile icon

- **Asset ID:** `icon.home.quest`
- **Path:** `public/assets/icons/home_quest.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent
- **Priority:** P0
- **Status:** requested
- **Description:** Cut from the design in docs/previews/mobile_home_revised.png. The unrolled parchment with a red emblem and wax seal, filling the square, sitting on the bottom edge. No text.

#### AR-749 · Shop tile icon

- **Asset ID:** `icon.home.shop`
- **Path:** `public/assets/icons/home_shop.png`
- **Size:** 256x256 px
- **Format:** PNG, transparent
- **Priority:** P0
- **Status:** requested
- **Description:** Cut from the design in docs/previews/mobile_home_revised.png. The open red and gold chest full of blue crystals, filling the square, sitting on the bottom edge. No text.

#### AR-750 · Home tab icon

- **Asset ID:** `icon.dock.home`
- **Path:** `public/assets/icons/dock_home.png`
- **Size:** 128x128 px
- **Format:** PNG, transparent
- **Priority:** P0
- **Status:** requested
- **Description:** Cut from the design in docs/previews/mobile_home_revised.png. The gold house, centred, readable at 36 px. No frame, no text.

#### AR-751 · Units tab icon

- **Asset ID:** `icon.dock.units`
- **Path:** `public/assets/icons/dock_units.png`
- **Size:** 128x128 px
- **Format:** PNG, transparent
- **Priority:** P0
- **Status:** requested
- **Description:** Cut from the design in docs/previews/mobile_home_revised.png. The gold knight helmet, centred, readable at 36 px. No frame, no text.

#### AR-752 · Enhance tab icon

- **Asset ID:** `icon.dock.enhance`
- **Path:** `public/assets/icons/dock_enhance.png`
- **Size:** 128x128 px
- **Format:** PNG, transparent
- **Priority:** P0
- **Status:** requested
- **Description:** Cut from the design in docs/previews/mobile_home_revised.png. The silver anvil with a hammer, centred, readable at 36 px. No frame, no text.

#### AR-753 · Evolve tab icon

- **Asset ID:** `icon.dock.evolve`
- **Path:** `public/assets/icons/dock_evolve.png`
- **Size:** 128x128 px
- **Format:** PNG, transparent
- **Priority:** P0
- **Status:** requested
- **Description:** Cut from the design in docs/previews/mobile_home_revised.png. The two violet arrows pointing up, centred, readable at 36 px. No frame, no text.

#### AR-754 · Inventory tab icon

- **Asset ID:** `icon.dock.inventory`
- **Path:** `public/assets/icons/dock_inventory.png`
- **Size:** 128x128 px
- **Format:** PNG, transparent
- **Priority:** P0
- **Status:** requested
- **Description:** Cut from the design in docs/previews/mobile_home_revised.png. The brown leather backpack, centred, readable at 36 px. No frame, no text.

#### AR-755 · Menu tab icon

- **Asset ID:** `icon.dock.menu`
- **Path:** `public/assets/icons/dock_menu.png`
- **Size:** 128x128 px
- **Format:** PNG, transparent
- **Priority:** P0
- **Status:** requested
- **Description:** Cut from the design in docs/previews/mobile_home_revised.png. The four silver squares, centred, readable at 36 px. No frame, no text.

#### AR-756 · Village side icon

- **Asset ID:** `icon.home.village`
- **Path:** `public/assets/icons/home_village.png`
- **Size:** 192x192 px
- **Format:** PNG, transparent
- **Priority:** P0
- **Status:** requested
- **Description:** A small castle keep in the same style as the Inbox and Rewards icons of docs/previews/mobile_home_revised.png. No diamond behind it (the game draws that), no circle, no text.

#### AR-757 · Expeditions side icon

- **Asset ID:** `icon.home.expeditions`
- **Path:** `public/assets/icons/home_expeditions.png`
- **Size:** 192x192 px
- **Format:** PNG, transparent
- **Priority:** P0
- **Status:** requested
- **Description:** A explorer backpack with a rolled map in the same style as the Inbox and Rewards icons of docs/previews/mobile_home_revised.png. No diamond behind it (the game draws that), no circle, no text.

## Batch 14: the open-world forest (Zane, 2026-12-22)

Zane is trying a top-down forest you walk through with a joystick. It runs with simple stand-ins drawn by code. The order of work is P11 in [CHATGPT_PRIORITIES.md](CHATGPT_PRIORITIES.md).

#### AR-760 · Forest ground: clearing grass

- **Asset ID:** `roam.ground.grass`
- **Path:** `public/assets/roam/ground/grass.png`
- **Size:** 256x256 px
- **Format:** PNG, opaque, pixel art
- **Priority:** P1
- **Status:** requested
- **Description:** Crisp original pixel art at its FINAL size: one drawn pixel is one pixel, never enlarged. Seen from above at a slant (you see tops and fronts), light from the top left, hard edges, no soft glow. Match bg.battle.forest. Short, calm forest grass in muted mid greens, a few blades, clover and tiny stones. Units and red danger circles must stand out clearly on it, so keep the contrast low. The square must repeat without a visible seam on all four sides, with no single eye-catching detail that would show the repeat. Opaque.

#### AR-761 · Forest ground: trodden trail

- **Asset ID:** `roam.ground.dirt`
- **Path:** `public/assets/roam/ground/dirt.png`
- **Size:** 256x256 px
- **Format:** PNG, opaque, pixel art
- **Priority:** P1
- **Status:** requested
- **Description:** Crisp original pixel art at its FINAL size: one drawn pixel is one pixel, never enlarged. Seen from above at a slant (you see tops and fronts), light from the top left, hard edges, no soft glow. Match bg.battle.forest. Packed brown earth with small stones and faint footprints. The game blends its edge into the grass by itself. The square must repeat without a visible seam on all four sides, with no single eye-catching detail that would show the repeat. Opaque.

#### AR-762 · Forest ground: dark undergrowth

- **Asset ID:** `roam.ground.forest`
- **Path:** `public/assets/roam/ground/forest.png`
- **Size:** 256x256 px
- **Format:** PNG, opaque, pixel art
- **Priority:** P1
- **Status:** requested
- **Description:** Crisp original pixel art at its FINAL size: one drawn pixel is one pixel, never enlarged. Seen from above at a slant (you see tops and fronts), light from the top left, hard edges, no soft glow. Match bg.battle.forest. Very dark green floor of ferns, roots and fallen leaves, seen between the trees where nobody can walk. Clearly darker than the grass. The square must repeat without a visible seam on all four sides, with no single eye-catching detail that would show the repeat. Opaque.

#### AR-763 · Forest ground: pond water

- **Asset ID:** `roam.ground.water`
- **Path:** `public/assets/roam/ground/water.png`
- **Size:** 256x256 px
- **Format:** PNG, opaque, pixel art
- **Priority:** P1
- **Status:** requested
- **Description:** Crisp original pixel art at its FINAL size: one drawn pixel is one pixel, never enlarged. Seen from above at a slant (you see tops and fronts), light from the top left, hard edges, no soft glow. Match bg.battle.forest. Still, deep teal pond water with small ripples and a few lily leaves. The square must repeat without a visible seam on all four sides, with no single eye-catching detail that would show the repeat. Opaque.

#### AR-764 · Forest trees

- **Asset ID:** `roam.prop.tree`
- **Path:** `public/assets/roam/props/tree.png`
- **Size:** 448x136 px (4 frames of 112x136, different versions, not an animation)
- **Format:** PNG, transparent background, pixel art
- **Priority:** P1
- **Status:** requested
- **Description:** Crisp original pixel art at its FINAL size: one drawn pixel is one pixel, never enlarged. Seen from above at a slant (you see tops and fronts), light from the top left, hard edges, no soft glow. Match bg.battle.forest. Four different forest trees side by side: three broad leafy ones and one pine, with dark dense leaf clusters lit at the top left and a short thick trunk. Hundreds of them stand close together and overlap, so each needs a clear dark rim and none may be bright lime. Transparent, standing on the ground 4 px above the bottom edge, centred. No drawn ground shadow.

#### AR-765 · Forest bushes

- **Asset ID:** `roam.prop.bush`
- **Path:** `public/assets/roam/props/bush.png`
- **Size:** 156x40 px (3 frames of 52x40, different versions, not an animation)
- **Format:** PNG, transparent background, pixel art
- **Priority:** P1
- **Status:** requested
- **Description:** Crisp original pixel art at its FINAL size: one drawn pixel is one pixel, never enlarged. Seen from above at a slant (you see tops and fronts), light from the top left, hard edges, no soft glow. Match bg.battle.forest. Three low bushes with a few small flowers: yellow, purple and white. Transparent, standing on the ground 4 px above the bottom edge, centred. No drawn ground shadow.

#### AR-766 · Forest rocks

- **Asset ID:** `roam.prop.rock`
- **Path:** `public/assets/roam/props/rock.png`
- **Size:** 192x40 px (4 frames of 48x40, different versions, not an animation)
- **Format:** PNG, transparent background, pixel art
- **Priority:** P1
- **Status:** requested
- **Description:** Crisp original pixel art at its FINAL size: one drawn pixel is one pixel, never enlarged. Seen from above at a slant (you see tops and fronts), light from the top left, hard edges, no soft glow. Match bg.battle.forest. Four mossy grey rocks of different shapes. Transparent, standing on the ground 4 px above the bottom edge, centred. No drawn ground shadow.

#### AR-767 · Tree stumps

- **Asset ID:** `roam.prop.stump`
- **Path:** `public/assets/roam/props/stump.png`
- **Size:** 192x40 px (4 frames of 48x40, different versions, not an animation)
- **Format:** PNG, transparent background, pixel art
- **Priority:** P1
- **Status:** requested
- **Description:** Crisp original pixel art at its FINAL size: one drawn pixel is one pixel, never enlarged. Seen from above at a slant (you see tops and fronts), light from the top left, hard edges, no soft glow. Match bg.battle.forest. Four old tree stumps, one with an axe mark and one with mushrooms. Transparent, standing on the ground 4 px above the bottom edge, centred. No drawn ground shadow.

#### AR-768 · Orc tents

- **Asset ID:** `roam.prop.tent`
- **Path:** `public/assets/roam/props/tent.png`
- **Size:** 336x96 px (3 frames of 112x96, different versions, not an animation)
- **Format:** PNG, transparent background, pixel art
- **Priority:** P1
- **Status:** requested
- **Description:** Crisp original pixel art at its FINAL size: one drawn pixel is one pixel, never enlarged. Seen from above at a slant (you see tops and fronts), light from the top left, hard edges, no soft glow. Match bg.battle.forest. Three orc hide tents: stitched skins over crossed poles, dark open entrance at the front. Brown, red-brown and olive. Transparent, standing on the ground 4 px above the bottom edge, centred. No drawn ground shadow.

#### AR-769 · Camp fire

- **Asset ID:** `roam.prop.fire`
- **Path:** `public/assets/roam/props/fire.png`
- **Size:** 192x56 px (4 frames of 48x56, 9 fps)
- **Format:** PNG, transparent background, pixel art
- **Priority:** P1
- **Status:** requested
- **Description:** Crisp original pixel art at its FINAL size: one drawn pixel is one pixel, never enlarged. Seen from above at a slant (you see tops and fronts), light from the top left, hard edges, no soft glow. Match bg.battle.forest. One camp fire in a ring of stones, four flame poses that loop. Transparent, standing on the ground 4 px above the bottom edge, centred. No drawn ground shadow.

#### AR-770 · Orc banners

- **Asset ID:** `roam.prop.banner`
- **Path:** `public/assets/roam/props/banner.png`
- **Size:** 96x112 px (2 frames of 48x112, different versions, not an animation)
- **Format:** PNG, transparent background, pixel art
- **Priority:** P1
- **Status:** requested
- **Description:** Crisp original pixel art at its FINAL size: one drawn pixel is one pixel, never enlarged. Seen from above at a slant (you see tops and fronts), light from the top left, hard edges, no soft glow. Match bg.battle.forest. Two orc banners on wooden poles: a torn red cloth with crossed gold bones for normal camps, and one with a pale boar skull for the chieftain. Transparent, standing on the ground 4 px above the bottom edge, centred. No drawn ground shadow.

#### AR-771 · Crates and barrels

- **Asset ID:** `roam.prop.crate`
- **Path:** `public/assets/roam/props/crate.png`
- **Size:** 144x36 px (4 frames of 36x36, different versions, not an animation)
- **Format:** PNG, transparent background, pixel art
- **Priority:** P1
- **Status:** requested
- **Description:** Crisp original pixel art at its FINAL size: one drawn pixel is one pixel, never enlarged. Seen from above at a slant (you see tops and fronts), light from the top left, hard edges, no soft glow. Match bg.battle.forest. Barrel, crate, barrel, crate. They break when the team walks into them. Transparent, standing on the ground 4 px above the bottom edge, centred. No drawn ground shadow.

#### AR-772 · Orc totem

- **Asset ID:** `roam.prop.totem`
- **Path:** `public/assets/roam/props/totem.png`
- **Size:** 48x96 px
- **Format:** PNG, transparent background, pixel art
- **Priority:** P1
- **Status:** requested
- **Description:** Crisp original pixel art at its FINAL size: one drawn pixel is one pixel, never enlarged. Seen from above at a slant (you see tops and fronts), light from the top left, hard edges, no soft glow. Match bg.battle.forest. A carved wooden totem with a horned pale skull and red and yellow bands. Transparent, standing on the ground 4 px above the bottom edge, centred. No drawn ground shadow.

#### AR-773 · Palisade gate

- **Asset ID:** `roam.prop.gate`
- **Path:** `public/assets/roam/props/gate.png`
- **Size:** 220x84 px
- **Format:** PNG, transparent background, pixel art
- **Priority:** P1
- **Status:** requested
- **Description:** Crisp original pixel art at its FINAL size: one drawn pixel is one pixel, never enlarged. Seen from above at a slant (you see tops and fronts), light from the top left, hard edges, no soft glow. Match bg.battle.forest. A wide closed gate of sharpened logs with two cross beams and a red shield with a skull in the middle. It vanishes when every camp is beaten. Transparent, standing on the ground 4 px above the bottom edge, centred. No drawn ground shadow.

#### AR-774 · Treasure chests

- **Asset ID:** `roam.prop.chest`
- **Path:** `public/assets/roam/props/chest.png`
- **Size:** 192x48 px (4 frames of 48x48, different versions, not an animation)
- **Format:** PNG, transparent background, pixel art
- **Priority:** P1
- **Status:** requested
- **Description:** Crisp original pixel art at its FINAL size: one drawn pixel is one pixel, never enlarged. Seen from above at a slant (you see tops and fronts), light from the top left, hard edges, no soft glow. Match bg.battle.forest. Four pictures in this order: wooden chest closed, the same chest open, teal and gold treasure chest closed, the same one open. Open chests show gold. Transparent, standing on the ground 4 px above the bottom edge, centred. No drawn ground shadow.

#### AR-775 · Brann: top-down walk

- **Asset ID:** `roam.brann.walk`
- **Path:** `public/assets/roam/units/brann/walk.png`
- **Size:** 576x288 px (6 frames of 96x96, 3 rows: down, right, up, 10 fps)
- **Format:** PNG, transparent background, pixel art
- **Priority:** P1
- **Status:** requested
- **Description:** Crisp original pixel art at its FINAL size, never enlarged. Seen from above at a slant like a classic farming or adventure game. A sheet of THREE ROWS: top row facing the viewer (down), middle row facing RIGHT, bottom row facing away (up). The game mirrors the middle row for left. Feet stand 8 px above the bottom of every frame, always centred, same body size in every sheet, hard transparent edges, no drawn shadow. Walking loop with a clear step, swinging arms and moving hair, cloth or straps. Brann in the NEW character style: small cartoon-anime body with a large head, the shared simple face shape with expressive eyes and NO MOUTH. Recognisable by spiky red-brown hair, dark steel shoulder plates, red cloth with a gold flame and his big sword. This is the sample for all heroes: show Zane before drawing any other hero.

#### AR-776 · Brann: top-down attack

- **Asset ID:** `roam.brann.attack`
- **Path:** `public/assets/roam/units/brann/attack.png`
- **Size:** 576x288 px (6 frames of 96x96, 3 rows: down, right, up, 14 fps)
- **Format:** PNG, transparent background, pixel art
- **Priority:** P1
- **Status:** requested
- **Description:** Crisp original pixel art at its FINAL size, never enlarged. Seen from above at a slant like a classic farming or adventure game. A sheet of THREE ROWS: top row facing the viewer (down), middle row facing RIGHT, bottom row facing away (up). The game mirrors the middle row for left. Feet stand 8 px above the bottom of every frame, always centred, same body size in every sheet, hard transparent edges, no drawn shadow. One attack: wind back on frames 1 and 2, hit on frame 3, follow through and recover on 4 to 6. No slash effect, the game adds it. Brann in the NEW character style: small cartoon-anime body with a large head, the shared simple face shape with expressive eyes and NO MOUTH. Recognisable by spiky red-brown hair, dark steel shoulder plates, red cloth with a gold flame and his big sword. This is the sample for all heroes: show Zane before drawing any other hero.

#### AR-777 · Brann: top-down idle

- **Asset ID:** `roam.brann.idle`
- **Path:** `public/assets/roam/units/brann/idle.png`
- **Size:** 384x288 px (4 frames of 96x96, 3 rows: down, right, up, 5 fps)
- **Format:** PNG, transparent background, pixel art
- **Priority:** P1
- **Status:** requested
- **Description:** Crisp original pixel art at its FINAL size, never enlarged. Seen from above at a slant like a classic farming or adventure game. A sheet of THREE ROWS: top row facing the viewer (down), middle row facing RIGHT, bottom row facing away (up). The game mirrors the middle row for left. Feet stand 8 px above the bottom of every frame, always centred, same body size in every sheet, hard transparent edges, no drawn shadow. Standing loop: breathing, small sway. Brann in the NEW character style: small cartoon-anime body with a large head, the shared simple face shape with expressive eyes and NO MOUTH. Recognisable by spiky red-brown hair, dark steel shoulder plates, red cloth with a gold flame and his big sword. This is the sample for all heroes: show Zane before drawing any other hero.

#### AR-778 · Orc Grunt: top-down walk

- **Asset ID:** `roam.orc_grunt.walk`
- **Path:** `public/assets/roam/units/orc_grunt/walk.png`
- **Size:** 576x288 px (6 frames of 96x96, 3 rows: down, right, up, 10 fps)
- **Format:** PNG, transparent background, pixel art
- **Priority:** P1
- **Status:** requested
- **Description:** Crisp original pixel art at its FINAL size, never enlarged. Seen from above at a slant like a classic farming or adventure game. A sheet of THREE ROWS: top row facing the viewer (down), middle row facing RIGHT, bottom row facing away (up). The game mirrors the middle row for left. Feet stand 8 px above the bottom of every frame, always centred, same body size in every sheet, hard transparent edges, no drawn shadow. Walking loop with a clear step, swinging arms and moving hair, cloth or straps. A stocky green orc with a red crest, tusks, patched leather and fur armour and a chipped axe. Same small big-headed proportions as Brann, readable at a glance from its red crest. Main colours #6f8f4a, #4a3524, accent #d9d0a0.

#### AR-779 · Orc Grunt: top-down attack

- **Asset ID:** `roam.orc_grunt.attack`
- **Path:** `public/assets/roam/units/orc_grunt/attack.png`
- **Size:** 576x288 px (6 frames of 96x96, 3 rows: down, right, up, 14 fps)
- **Format:** PNG, transparent background, pixel art
- **Priority:** P1
- **Status:** requested
- **Description:** Crisp original pixel art at its FINAL size, never enlarged. Seen from above at a slant like a classic farming or adventure game. A sheet of THREE ROWS: top row facing the viewer (down), middle row facing RIGHT, bottom row facing away (up). The game mirrors the middle row for left. Feet stand 8 px above the bottom of every frame, always centred, same body size in every sheet, hard transparent edges, no drawn shadow. One attack: wind back on frames 1 and 2, hit on frame 3, follow through and recover on 4 to 6. No slash effect, the game adds it. A stocky green orc with a red crest, tusks, patched leather and fur armour and a chipped axe. Same small big-headed proportions as Brann, readable at a glance from its red crest. Main colours #6f8f4a, #4a3524, accent #d9d0a0.

#### AR-780 · Orc Grunt: top-down idle

- **Asset ID:** `roam.orc_grunt.idle`
- **Path:** `public/assets/roam/units/orc_grunt/idle.png`
- **Size:** 384x288 px (4 frames of 96x96, 3 rows: down, right, up, 5 fps)
- **Format:** PNG, transparent background, pixel art
- **Priority:** P1
- **Status:** requested
- **Description:** Crisp original pixel art at its FINAL size, never enlarged. Seen from above at a slant like a classic farming or adventure game. A sheet of THREE ROWS: top row facing the viewer (down), middle row facing RIGHT, bottom row facing away (up). The game mirrors the middle row for left. Feet stand 8 px above the bottom of every frame, always centred, same body size in every sheet, hard transparent edges, no drawn shadow. Standing loop: breathing, small sway. A stocky green orc with a red crest, tusks, patched leather and fur armour and a chipped axe. Same small big-headed proportions as Brann, readable at a glance from its red crest. Main colours #6f8f4a, #4a3524, accent #d9d0a0.

#### AR-781 · Orc Spearhand: top-down walk

- **Asset ID:** `roam.orc_spearhand.walk`
- **Path:** `public/assets/roam/units/orc_spearhand/walk.png`
- **Size:** 576x288 px (6 frames of 96x96, 3 rows: down, right, up, 10 fps)
- **Format:** PNG, transparent background, pixel art
- **Priority:** P1
- **Status:** requested
- **Description:** Crisp original pixel art at its FINAL size, never enlarged. Seen from above at a slant like a classic farming or adventure game. A sheet of THREE ROWS: top row facing the viewer (down), middle row facing RIGHT, bottom row facing away (up). The game mirrors the middle row for left. Feet stand 8 px above the bottom of every frame, always centred, same body size in every sheet, hard transparent edges, no drawn shadow. Walking loop with a clear step, swinging arms and moving hair, cloth or straps. A lean green orc in a boar-hide hood with a bundle of throwing spears; its attack is a throw. Must look different from the Grunt at a glance. Main colours #7f9a55, #5a4630, accent #c9d3dc.

#### AR-782 · Orc Spearhand: top-down attack

- **Asset ID:** `roam.orc_spearhand.attack`
- **Path:** `public/assets/roam/units/orc_spearhand/attack.png`
- **Size:** 576x288 px (6 frames of 96x96, 3 rows: down, right, up, 14 fps)
- **Format:** PNG, transparent background, pixel art
- **Priority:** P1
- **Status:** requested
- **Description:** Crisp original pixel art at its FINAL size, never enlarged. Seen from above at a slant like a classic farming or adventure game. A sheet of THREE ROWS: top row facing the viewer (down), middle row facing RIGHT, bottom row facing away (up). The game mirrors the middle row for left. Feet stand 8 px above the bottom of every frame, always centred, same body size in every sheet, hard transparent edges, no drawn shadow. One attack: wind back on frames 1 and 2, hit on frame 3, follow through and recover on 4 to 6. No slash effect, the game adds it. A lean green orc in a boar-hide hood with a bundle of throwing spears; its attack is a throw. Must look different from the Grunt at a glance. Main colours #7f9a55, #5a4630, accent #c9d3dc.

#### AR-783 · Orc Spearhand: top-down idle

- **Asset ID:** `roam.orc_spearhand.idle`
- **Path:** `public/assets/roam/units/orc_spearhand/idle.png`
- **Size:** 384x288 px (4 frames of 96x96, 3 rows: down, right, up, 5 fps)
- **Format:** PNG, transparent background, pixel art
- **Priority:** P1
- **Status:** requested
- **Description:** Crisp original pixel art at its FINAL size, never enlarged. Seen from above at a slant like a classic farming or adventure game. A sheet of THREE ROWS: top row facing the viewer (down), middle row facing RIGHT, bottom row facing away (up). The game mirrors the middle row for left. Feet stand 8 px above the bottom of every frame, always centred, same body size in every sheet, hard transparent edges, no drawn shadow. Standing loop: breathing, small sway. A lean green orc in a boar-hide hood with a bundle of throwing spears; its attack is a throw. Must look different from the Grunt at a glance. Main colours #7f9a55, #5a4630, accent #c9d3dc.

#### AR-784 · Vargul Tuskbreaker: top-down walk

- **Asset ID:** `roam.vargul_tuskbreaker.walk`
- **Path:** `public/assets/roam/units/vargul_tuskbreaker/walk.png`
- **Size:** 1056x528 px (6 frames of 176x176, 3 rows: down, right, up, 10 fps)
- **Format:** PNG, transparent background, pixel art
- **Priority:** P1
- **Status:** requested
- **Description:** Crisp original pixel art at its FINAL size, never enlarged. Seen from above at a slant like a classic farming or adventure game. A sheet of THREE ROWS: top row facing the viewer (down), middle row facing RIGHT, bottom row facing away (up). The game mirrors the middle row for left. Feet stand 8 px above the bottom of every frame, always centred, same body size in every sheet, hard transparent edges, no drawn shadow. Walking loop with a clear step, swinging arms and moving hair, cloth or straps. The forest boss: a huge orc chieftain with one broken tusk, a boar-skull helm and a palisade log as a club, about twice as tall as the Grunt. His attack is a heavy overhead slam. Main colours #6f8a3f, #4a2f1f, accent #e8dcc0.

#### AR-785 · Vargul Tuskbreaker: top-down attack

- **Asset ID:** `roam.vargul_tuskbreaker.attack`
- **Path:** `public/assets/roam/units/vargul_tuskbreaker/attack.png`
- **Size:** 1056x528 px (6 frames of 176x176, 3 rows: down, right, up, 14 fps)
- **Format:** PNG, transparent background, pixel art
- **Priority:** P1
- **Status:** requested
- **Description:** Crisp original pixel art at its FINAL size, never enlarged. Seen from above at a slant like a classic farming or adventure game. A sheet of THREE ROWS: top row facing the viewer (down), middle row facing RIGHT, bottom row facing away (up). The game mirrors the middle row for left. Feet stand 8 px above the bottom of every frame, always centred, same body size in every sheet, hard transparent edges, no drawn shadow. One attack: wind back on frames 1 and 2, hit on frame 3, follow through and recover on 4 to 6. No slash effect, the game adds it. The forest boss: a huge orc chieftain with one broken tusk, a boar-skull helm and a palisade log as a club, about twice as tall as the Grunt. His attack is a heavy overhead slam. Main colours #6f8a3f, #4a2f1f, accent #e8dcc0.

#### AR-786 · Vargul Tuskbreaker: top-down idle

- **Asset ID:** `roam.vargul_tuskbreaker.idle`
- **Path:** `public/assets/roam/units/vargul_tuskbreaker/idle.png`
- **Size:** 704x528 px (4 frames of 176x176, 3 rows: down, right, up, 5 fps)
- **Format:** PNG, transparent background, pixel art
- **Priority:** P1
- **Status:** requested
- **Description:** Crisp original pixel art at its FINAL size, never enlarged. Seen from above at a slant like a classic farming or adventure game. A sheet of THREE ROWS: top row facing the viewer (down), middle row facing RIGHT, bottom row facing away (up). The game mirrors the middle row for left. Feet stand 8 px above the bottom of every frame, always centred, same body size in every sheet, hard transparent edges, no drawn shadow. Standing loop: breathing, small sway. The forest boss: a huge orc chieftain with one broken tusk, a boar-skull helm and a palisade log as a club, about twice as tall as the Grunt. His attack is a heavy overhead slam. Main colours #6f8a3f, #4a2f1f, accent #e8dcc0.

#### AR-787 · Charge orb

- **Asset ID:** `roam.prop.charge`
- **Path:** `public/assets/roam/props/charge.png`
- **Size:** 80x20 px (4 frames of 20x20, 9 fps)
- **Format:** PNG, transparent background, pixel art
- **Priority:** P2
- **Status:** requested
- **Description:** Crisp original pixel art at its FINAL size: one drawn pixel is one pixel, never enlarged. Seen from above at a slant (you see tops and fronts), light from the top left, hard edges, no soft glow. Match bg.battle.forest. A small bright TEAL spark of energy that twinkles, dark rim. It fills the special attacks. It must never look like the purple soul orb currency. Transparent, standing on the ground 4 px above the bottom edge, centred. No drawn ground shadow.

#### AR-788 · Gold coin on the ground

- **Asset ID:** `roam.prop.gold`
- **Path:** `public/assets/roam/props/gold.png`
- **Size:** 64x16 px (4 frames of 16x16, 9 fps)
- **Format:** PNG, transparent background, pixel art
- **Priority:** P2
- **Status:** requested
- **Description:** Crisp original pixel art at its FINAL size: one drawn pixel is one pixel, never enlarged. Seen from above at a slant (you see tops and fronts), light from the top left, hard edges, no soft glow. Match bg.battle.forest. A spinning gold coin. Transparent, standing on the ground 4 px above the bottom edge, centred. No drawn ground shadow.

#### AR-789 · Healing heart

- **Asset ID:** `roam.prop.heart`
- **Path:** `public/assets/roam/props/heart.png`
- **Size:** 36x18 px (2 frames of 18x18, 3 fps)
- **Format:** PNG, transparent background, pixel art
- **Priority:** P2
- **Status:** requested
- **Description:** Crisp original pixel art at its FINAL size: one drawn pixel is one pixel, never enlarged. Seen from above at a slant (you see tops and fronts), light from the top left, hard edges, no soft glow. Match bg.battle.forest. A small red heart that bobs. Restores health. Transparent, standing on the ground 4 px above the bottom edge, centred. No drawn ground shadow.

#### AR-790 · Dropped item

- **Asset ID:** `roam.prop.item`
- **Path:** `public/assets/roam/props/item.png`
- **Size:** 40x20 px (2 frames of 20x20, 3 fps)
- **Format:** PNG, transparent background, pixel art
- **Priority:** P2
- **Status:** requested
- **Description:** Crisp original pixel art at its FINAL size: one drawn pixel is one pixel, never enlarged. Seen from above at a slant (you see tops and fronts), light from the top left, hard edges, no soft glow. Match bg.battle.forest. A small tied loot pouch with a purple shimmer that bobs. Transparent, standing on the ground 4 px above the bottom edge, centred. No drawn ground shadow.

#### AR-791 · Joystick ring

- **Asset ID:** `roam.ui.stick`
- **Path:** `public/assets/roam/ui/stick.png`
- **Size:** 384x384 px
- **Format:** PNG, transparent background, smooth HD art
- **Priority:** P2
- **Status:** requested
- **Description:** Crisp HD art in the royal teal and gold kit style (docs/ROYAL_UI_TYPOGRAPHY.md), transparent, no text, not cartoon-like. A thin round antique-gold ring with small arrow points up, down, left and right and a dark teal see-through centre (about 55% opaque), so the forest shows through. Shown at 128 px.

#### AR-792 · Joystick knob

- **Asset ID:** `roam.ui.knob`
- **Path:** `public/assets/roam/ui/knob.png`
- **Size:** 192x192 px
- **Format:** PNG, transparent background, smooth HD art
- **Priority:** P2
- **Status:** requested
- **Description:** Crisp HD art in the royal teal and gold kit style (docs/ROYAL_UI_TYPOGRAPHY.md), transparent, no text, not cartoon-like. A round teal crystal button with a slim gold rim, the part under the thumb. Shown at 64 px, fills the square.

#### AR-793 · Explore button icon

- **Asset ID:** `icon.home.explore`
- **Path:** `public/assets/icons/home/explore.png`
- **Size:** 192x192 px
- **Format:** PNG, transparent background, smooth HD art
- **Priority:** P2
- **Status:** requested
- **Description:** Crisp HD art in the royal teal and gold kit style (docs/ROYAL_UI_TYPOGRAPHY.md), transparent, no text, not cartoon-like. A small compass over a forest path, for the Explore button on the main menu. Same weight as the other menu icons.

## Upcoming batches (not requested yet)

- Starter units tiers 2-3, Amtrix tiers 2-8 and his two spectral shadow wolves, separate missile/sigil/impact VFX sheets.
- Orc Frontier: orc warrior (idle/attack/hit/defeat), orc variants, Orc Warlord boss, sunny meadow and war-camp battle backgrounds, quest and world-map UI.
- Remaining roster units from [UNIT_ROSTER.md](UNIT_ROSTER.md), in batches.
