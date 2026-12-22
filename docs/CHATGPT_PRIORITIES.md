# ChatGPT work order

## Latest owner direction: portrait UI and new characters (2026-12-22)
- [Home + combat reference](MOBILE_UI_VISUAL_DIRECTION.md) is the requested direction for future UI: three big Home tiles, compact dock, bright saturated navy/gold, HD anime plus pixel combat. Claude to implement responsive overlays and request new clean art layers; these mockups do not change runtime registry status.
- Before P10D collectible enemies, develop and obtain owner approval for the revised T1 starter hero style (clean mouthless faces, distinct expressive eye shapes, individual hair/equipment/poses, deep hard shadows and saturated highlights; original designs). Keep actual roster and existing approved assets; do not overwrite or register mockup figures as production units. Then apply the approved character direction to collectible monsters. Existing P10 A–C integration remains intact.

## P10 · Do this now: new menus, battle and drops (Zane, 2026-12-22)

**This comes before P9 and everything below it.** Zane sent screenshots of a look he likes and the game is being rebuilt to it: teal buttons with gold borders, painted menu backdrops and detailed pixel-art battlefields that slowly zoom out, big splash art, and a battle screen with your team on one side and enemies on the other. Work from group A down. Deliver each group on an `art/*` branch and tell Zane, so he can see it before you start the next.

Sizes, file paths and full descriptions are in [ASSET_REGISTRY.json](ASSET_REGISTRY.json) under each id. Groups A and B are summarised in [ASSET_REQUESTS.md](ASSET_REQUESTS.md), Batch 11.

**Rules for all of it**
- Original work. Do not copy another game's frames, logos or characters.
- One gold, one teal, one light direction (top left) and one rim thickness on every frame, so all screens look like one game.
- No text in any picture. The game writes all words.
- Backdrops: keep important detail 10 to 12% away from the edges, because the game zooms them.
- The look of the characters is about to change (one shared face shape, no mouths). **Do not start new hero splash art or evolutions yet.** Zane will brief that separately.

### ▶ Your next step (Claude, 2026-12-22): the pieces of your new home screen
Your home design is built in the game with real buttons and live numbers, using stand-ins from art that already exists. Cut the design into separate clean files on a new `art/*` branch, in this order. Exact sizes and the empty areas to keep are in ASSET_REQUESTS.md, Batch 13.

1. `bg.home_kingdom` (AR-740): the kingdom with nothing in front of it.
2. `hero.brann.t1.home` (AR-741): the hero alone, no background. This is for the home screen only, not new splash art.
3. `ui.logo_crest` (AR-742): the crest logo.
4. `ui.kit.home_header`, `ui.kit.home_tile`, `ui.kit.home_dock`, `ui.kit.home_dock_on` (AR-743 to AR-746): the frames, empty.
5. `icon.home.summon`, `.quest`, `.shop` (AR-747 to AR-749).
6. `icon.dock.home`, `.units`, `.enhance`, `.evolve`, `.inventory`, `.menu` (AR-750 to AR-755).
7. `icon.home.village`, `icon.home.expeditions` (AR-756, AR-757): the two side buttons the game can fill today. Inbox, Rewards, Notices and Events wait until those features exist.

No text or numbers in any of them. **Then stop and show Zane.** The other screens keep their teal look until Zane has seen this one running.

### After that: the new hero style, then group D, Act I only
Zane wants the revised tier 1 hero style (see MOBILE_UI_VISUAL_DIRECTION.md) approved before any collectible enemies are painted, so the enemy portraits below wait for that.

Groups A and B are in the game. Group C is being wired into the battle screen. **Do not redo any of them unless Zane asks.** Next, on a new `art/*` branch, paint the portraits of the 16 normal enemies of Act I, in this order:

1. `enemy.orc_grunt.portrait` (AR-636), `enemy.orc_spearhand.portrait` (AR-637), `enemy.moss_slime.portrait` (AR-631), `enemy.ember_imp.portrait` (AR-632), `enemy.storm_wisp.portrait` (AR-634). These five show up first in the game.
2. `enemy.brook_crab.portrait` (AR-633), `enemy.grave_thrall.portrait` (AR-635), then AR-638 to AR-646.

Each is 256×256, transparent, HD, facing left, with the head and shoulders filling the square, because the storage grid shows them about 65 px wide. **Then stop and show Zane** before Act II.

### After those portraits: what still breaks the gothic look (Claude, 2026-12-22)
Every screen now uses your kit, halls and royal lettering. These gaps still show, most visible first:

1. The home screen pieces above. `bg.menu_hall` (AR-738) is no longer needed.
2. `bg.village_dusk` (AR-739): the bright green meadow is only darkened in code.
3. Battle sprites for the same 16 Act I enemies (the `enemy.*.idle` requests). Until then they are dark shapes with glowing eyes.
4. Tome and sigil icons still marked requested (AR-060 to AR-069). They show as a letter in a gold square.

Apart from `ui.menu.header`, `ui.menu.*`, `ui.frame.*`, `ui.button.round`, `ui.loading.*` and `ui.map.plate` are no longer drawn. Do not make more of them.

### A · Buttons and frames (do these together, they are one set)
**Phase 10A delivered (23/23 PNGs).** Matching crisp HD teal-and-gold buttons, frames, tabs, CTA, six elements and three currency icons. All exact registry sizes and transparent outside frames; see [kit preview](previews/phase10a_kit.png) and [portrait layout mock](previews/phase10a_phone_mock.jpg). Integrated by Claude 2026-12-22; awaiting Zane's review.

| Asset ids | Size | Where it shows |
| --- | --- | --- |
| `ui.kit.button`, `ui.kit.button_primary`, `ui.kit.button_danger`, `ui.kit.button_quiet`, `ui.kit.button_disabled` | 480×128, 40 px insets | every button: teal, bright teal, crimson, dark, greyed out |
| `ui.kit.cta`, `ui.kit.cta_disabled` | 900×288 | the one big Summon button |
| `ui.kit.panel` | 288×288, 60 px insets | every panel and dialog |
| `ui.kit.title`, `ui.kit.strip`, `ui.kit.plate` | 600×176, 560×120, 720×132 | screen names, list titles, unit name with element socket |
| `ui.kit.tab`, `ui.kit.tab_on` | 360×96, 36 px insets | Stats, Skills and Gear tabs |
| `ui.kit.diamond` | 192×192 | Back, View art, Details |
| `icon.element.fire`, `.water`, `.earth`, `.thunder`, `.light`, `.dark` | 128×128 | element of every unit; now HD, not pixel |
| `icon.currency.gems`, `icon.currency.gold`, `icon.currency.orbs` | 128×128 | gems, gold and the new soul orbs, one matching set |

**Royal enamel refinement (Zane, 2026-12-22):** Phase 10A now has 14 refined frames, 9 unchanged icons, and 3 new compact controls. Zane approved the regal visual direction and requested the compact controls. Menus should use fine antique-gold L corners, low-contrast engraved shards/chains/sigils and deep teal, not cartoon-like flat slabs. Preserve cartoon/anime-styled characters separately. Optional Cormorant Garamond Bold (SIL OFL) font for title and meaningful button labels; retain existing readable body/numeric faces and original Mythic Saga Display as fallback. [Royal kit](previews/phase10a_royal_kit.jpg) · [Phone mock](previews/phase10a_royal_phone.jpg) · [Compact controls](previews/phase10a_compact_controls.jpg). All previews are illustrative, not runtime screenshots.

Compact controls: `ui.kit.compact_back`, `ui.kit.compact_square`, `ui.kit.compact_round` are delivered. Render glyphs/text dynamically. Use visually compact frames, with generous invisible touch targets.

### B · Screen backdrops
**Phase 10B delivered (4/4 opaque 1080×1920 PNGs, AR-574–577).** Original painted summon cathedral, units/barracks, forge at night and expedition map room at dawn, designed as one royal teal-and-gold kingdom. Important detail inset and quiet center for UI overlay. Reviewed in 1080×2220 portrait concept layouts, [four halls with royal UI](previews/phase10b_halls_with_ui.jpg), not gameplay footage. Integrated by Claude 2026-12-22.

| Asset ids | Size | Where it shows |
| --- | --- | --- |
| `bg.summon_hall` | 1080×1920 | Summon screen: arches, steps, soul crystals |
| `bg.units` | 1080×1920 | Units and Team |
| `bg.forge_hall`, `bg.expedition_hall` | 1080×1920 | Forge, Expeditions |

### C · Battle
**Owner direction update, 2026-12-22:** Zane preferred a detailed classic fantasy pixel-art battlefield rather than a smooth painted floor. ALL future `bg.battle.*` should be original crisp pixel scenery with rich terrain clusters, small grass/stone/dirt details and calm walkable space. Keep 1080×1440 opaque export, 270×360 working grid enlarged 4× nearest-neighbour; top 28% scenery, lower ground darker for existing runtime fade. HD royal UI and painted menu halls stay unchanged. Claude: disable canvas image smoothing for pixel-art battle backgrounds and test 130%→100% transform; preserve the existing smooth zoom animation itself.

**Phase 10C delivered (9/9 PNGs).** Six pixel-art environments AR-044, 344, 350, 357, 365, 373 plus HD transparent sigil and two hollow health frames AR-600–602. [Gallery](previews/phase10c_battlefield_gallery.jpg) · [Battle mock at 100%](previews/phase10c_battle_zoom_out_mock.jpg) · [Mock at 130%](previews/phase10c_battle_zoom_in_mock.jpg). Existing starter sprites used for illustrative formation and enemy slots represented as placeholders; not game screenshots. Awaiting Claude integration and Zane review before P10D.
| Asset ids | Size | Where it shows |
| --- | --- | --- |
| `bg.battle.forest` and `bg.battle.c1` first, then `bg.battle.c2` to `bg.battle.c5` | 1080×1440 | behind the battle. Forest: a lush green clearing with a bit of an orc campsite behind the trees (tents, a small fire, banners). Scenery in the top 28%, open calm ground below it for five units a side, darker, quieter ground in the bottom 30% where the game fades to dark |
| `ui.battle.sigil_field` | 1080×1200, transparent | large arcane circle in muted silver-gold lines behind the health panels, with an empty diamond in the middle where the game writes VS |
| `ui.battle.panel_team`, `ui.battle.panel_enemy` | 534×198, hollow centre | health panel frames, mirrored: teal for the team, deep crimson for enemies, same gold as group A |

### D · Enemies you can now collect
Beaten enemies can join the player, so each needs a face for the storage grid and battle panels.
| Asset ids | Size | Where it shows |
| --- | --- | --- |
| `enemy.<id>.portrait` for `orc_grunt`, `orc_spearhand`, `moss_slime`, `ember_imp`, `storm_wisp` first, then the other normal enemies of Act I | 256×256, transparent, facing left, HD | storage grid, battle panels, victory screen |
| then `enemy.<id>.portrait` for the normal enemies of Acts II to VI | 256×256 | same. Stop for Zane after Act I |
| later: `enemy.<id>.splash` | 1024×1536, transparent | unit detail screen |

After P10, go on with P11. P9 is on hold.

## P11 · Open-world forest (Zane, 2026-12-22)

Zane chose to try one forest area where you walk around with a joystick, seen from above, with a team of five, camps, chests and a boss. It is playable now with stand-ins drawn by code. Sizes, paths and full descriptions are in [ASSET_REQUESTS.md](ASSET_REQUESTS.md), Batch 14 (AR-760 to AR-793). Work through the steps in this order, each on its own `art/*` branch.

**When to start:** after the step marked "Your next step" in P10, unless Zane says otherwise.

**Rules for all of it**
- Draw pixel art at its final size, not enlarged. The game shows 560 pixels across the screen and does the enlarging.
- Seen from above at a slant, light from the top left, same greens as `bg.battle.forest`. Clear dark rims, because things overlap.
- Calm ground, stronger figures. Bright teal is only for charge orbs, and red circles on the ground are only for danger.

| Step | Asset ids | What it changes |
| --- | --- | --- |
| **1 · The place** | `roam.ground.grass`, `.dirt`, `.forest`, `.water`, then `roam.prop.tree`, `.bush`, `.rock`, `.stump`, `.tent`, `.fire`, `.banner`, `.crate`, `.totem`, `.gate`, `.chest` | the whole forest, its camps and chests |
| **2a · One hero** | `roam.brann.walk`, `roam.brann.attack`, `roam.brann.idle` | the walking hero. **Then stop and show Zane.** He is the sample for the new character style: cartoon-anime, one shared face shape, no mouth |
| **2b · Three orcs**, once Zane likes 2a | `roam.orc_grunt.*`, `roam.orc_spearhand.*`, `roam.vargul_tuskbreaker.*` (walk, attack, idle) | the most common enemies and the boss |
| **3 · Small things** | `roam.prop.charge`, `.gold`, `.heart`, `.item`, `roam.ui.stick`, `roam.ui.knob`, `icon.home.explore` | orbs, loot, joystick, menu icon |
| **4 · Everyone else** | not requested yet | only when Zane likes how the forest feels |

Look at `docs/previews/mobile_battle_concept.png` on the branch `art/mobile-home-combat-visual-direction` for the body shapes: small, big heads, clear hair, clothes and weapons.

## P0 · Typography (Zane's new top priority)
**Custom Mythic Saga Display font delivered in independent [PR #9](https://github.com/AmtrixPN/Mythic-Saga/pull/9).** Claude: integrate first; use for major headers, buttons and names; retain readable body/fallback typography. Font files, original source and specimen are included in that PR. Verify on Android and desktop. No art registry count assigned to font.

## Earlier work order (after P10)

Zane's direction (2026-12-21): the menus, intro, missions and overall look come first. Character art is low priority until P8 (one exception: HD splash for the six starter units, needed by loading screens in P5).
Full rules: [ART_ANIMATION_SPEC.md](ART_ANIMATION_SPEC.md). Read section 0 (hard rules) before starting. Request details: batch 6 (AR-203 to AR-271) in [ASSET_REGISTRY.json](ASSET_REGISTRY.json).

**Hard rule:** every menu and UI piece is crisp HD painted art. Pixel art is ONLY for battle sprites, battle backgrounds and battle VFX, and the village / kingdom view. Never the same character in both styles on one screen.

Work strictly top to bottom. Finish a group before starting the next. Sizes are width×height px; paths are under `public/`.

### P0 · Batch 8: main menu to Zane's sketch + starter screen (Zane, 2026-12-22)
**Delivered by ChatGPT: 16/16 PNGs plus optional numbers font.** Awaiting Claude integration and owner/device review. Next artwork priority: P6.
See ASSET_REQUESTS.md "START HERE: Batch 8" (AR-302 to AR-317). Header bar with a two-row wallet, team frame, Quest frame,
dock buttons (teal + gold), currency capsule, four stat icons, six starter backdrops. All one family with the Quest banner's
gold frame. The game already uses this layout with the shared panel frame, so each piece drops straight in.

### P1 · Button and UI kit (spec B)
**Integrated by Claude (18/18, AR-203–220)**. Owner review pending.
| Asset ids | Size | Where it shows |
| --- | --- | --- |
| `ui.button.ornate_gold`, `_pressed`, `_disabled` | 480×128, 9-slice 30 top/bottom, 60 left/right | primary buttons everywhere; the title screen START button |
| `ui.button.ornate_teal`, `_pressed`, `_disabled` | 480×128, same insets | secondary buttons (Team, Info, Auto, Back) |
| `ui.button.ornate_crimson`, `_pressed`, `_disabled` | 480×128, same insets | danger buttons (Retreat, Sell) |
| `ui.button.round`, `ui.button.round_pressed` | 144×144 | small icon buttons (back, settings, speed, auto) |
| `ui.frame.panel` / `ui.frame.modal` / `ui.frame.ribbon` | 288×288 / 360×360 / 900×150 | panels, dialogs and screen title ribbons on every menu |
| `ui.frame.card` / `ui.frame.item_slot` / `ui.bar.frame` | 600×200 / 192×192 / 600×60 | battle command cards and list rows, item and booster slots, HP / Saga Burst / loading bars |
| `ui.sigil` | 1024×1024 | faded magic circle behind the title, loading screen and battle lower panel |

### P2 · Main menu concept: the Gate of Legends (spec C)
**Integrated by Claude (14/14, including four HD icon replacements).** Owner review pending.
| Asset ids | Size | Where it shows |
| --- | --- | --- |
| `bg.menu` (AR-197, already requested) | 1080×1920 | main menu backdrop |
| `ui.menu.top_panel` | 1080×220 | top 12 % of the menu: level panel and currencies |
| `ui.menu.unit_card` | 240×426 | frame of the five unit cards (HD splash busts, name only) |
| `ui.menu.dock` | 1080×300 | bottom dock: Village, Units, Summon, Forge, Team |
| `ui.modepill.quest`, `.expeditions`, `.world_map`, `.dungeons`, `.raids` (AR-198 to AR-202) | 900×276 | swipeable mode pill under the unit cards |
| `icon.nav.forge` (new, AR-271) and HD redo of `icon.nav.village`, `.units`, `.summon`, `.team` | 192×192 | dock icons. The four redos replace existing pixel ids: wait until Claude updates their registry entries to HD before delivering. |

### P3 · Title screen and intro (spec D)
**Delivered on `art/hd-title-intro` (5/5, AR-224–228) and integrated by Claude in 0.4.1.** Owner approval pending. Next: P4.
| Asset ids | Size | Where it shows |
| --- | --- | --- |
| `bg.title_hd` | 1080×1920 | title screen key art (logo top 20 %, START button bottom 15 %) |
| `bg.intro.1` to `bg.intro.4` | 1080×1920 each | four-slide first-launch story: village, orc raid, the grimoire summons heroes, dawn and the promise of a kingdom |

### P4 · Quest map, world map and mission prep (spec E)
**Delivered on `art/hd-maps-mission-prep` (9/9) and integrated by Claude in 0.4.2, with the custom font.** Owner approval pending. Next: P5 loading screen art.
| Asset ids | Size | Where it shows |
| --- | --- | --- |
| `map.chapter.1`, `icon.map.camp`, `icon.map.camp_boss`, `ui.map.plate`, `icon.energy` (AR-192 to AR-196, already requested) | 1080×1920, 144×144, 192×192, 240×72, 64×64 | chapter quest map with orc camps, plates and energy cost |
| `icon.map.camp_cleared`, `icon.map.camp_locked` | 144×144 | camp states on the quest map |
| `map.world` | 1080×1920 | world map: kingdom at the bottom, orc frontier and warlord fortress at the top |
| `bg.prep` | 1080×1920 | mission prep screen (team, items, boosters, auto-repeat) |
| `font.display` (Zane, new) | .woff2 (+ .ttf) | custom display font for titles, buttons and captions; replaces Cinzel via `--font-display`. Include its licence, or state it is original. |

### P5 · Loading screens (spec F)
**Delivered on `art/hd-loading-soul-stones` (3/3 new UI assets AR-234–236).** Starter T1 splashes and sigil already integrated; Integrated by Claude in 0.4.3; owner approval pending.
| Asset ids | Size | Where it shows |
| --- | --- | --- |
| HD splash `hero.<id>.t1.splash` for Brann, Nerissa, Talon, Cassian, Nyx, Aurelle (meeting the crop rule `ui.loading.card_guide`) | 1024×1536 | featured unit on loading cards and in Saga Burst cut-ins |
| `ui.sigil` (from P1) | 1024×1024 | spinning faintly behind the loading card |
| optional after the above: `ui.loading.name_banner`, `ui.loading.star`, `ui.loading.tip_panel` | 900×180, 96×96, 960×420 | name banner with rarity stars, tip panel |

### P5b · Soul stone icons (batch 7, AR-272 to AR-301)
**Delivered on `art/hd-loading-soul-stones` (30/30).** Six elements × five sizes; Integrated by Claude in 0.4.3; owner approval pending. Next: P6.
| Asset ids | Size | Where it shows |
| --- | --- | --- |
| `icon.soul.<fire\|water\|earth\|thunder\|light\|dark>.<1-5>` | 128×128 | soul stones dropped by monsters: bag, unit infusion, forge Temper, victory rewards. One family; red/blue/green/yellow/white/purple; sizes Mote, Shard, Stone, Crystal, Heart |

### P6 · Battle UI frames and effects (spec G)
**Delivered by ChatGPT (26/26, AR-237–262).** Awaiting Claude integration and owner/device review. Next P7.
| Asset ids | Size | Where it shows |
| --- | --- | --- |
| `ui.battle.start_banner` | 1024×384 | BATTLE START at the start of each battle |
| `ui.battle.down_stamp` | 256×128 | stamped on a knocked-out unit's card |
| `ui.cutin.fire`, `.water`, `.earth`, `.thunder`, `.light`, `.dark` | 1080×1920 each | Saga Burst cut-in backgrounds (and dimmed behind loading cards) |
| `icon.item.herb_tonic`, `.grand_elixir`, `.phoenix_feather`, `.saga_ember` | 128×128 | battle item bar and mission prep |
| `icon.item.booster_gold`, `.booster_xp`, `.booster_might`, `.booster_ward` | 128×128 | booster picker on mission prep |
| `vfx.heal`, `vfx.revive`, `vfx.buff`, `vfx.debuff` (pixel) | strips of 96×128, 128×192, 64×96, 64×96 frames | battlefield effects |
| `vfx.slash.<element>` ×6 (pixel) | 6 frames of 128×128 | battlefield attack slashes |

### P7 · Village and kingdom (spec H)
**Current request delivered (1/1, AR-263).** Five era backgrounds deferred until Claude registers requests. Owner and runtime review pending.
| Asset ids | Size | Where it shows |
| --- | --- | --- |
| `icon.kingdom_points` (HD) | 128×128 | kingdom points counter in menus |
| later: one pixel village background per kingdom era (`bg.village.era1` to `era5`) | 640×360 | village view; Claude requests them when kingdom points are built |

### P8 · More characters (spec I, low priority)
**P8B:** all five remaining starter T1 idle revisions delivered; six distinct frames each at 8fps. Zane approved Brann's motion direction; owner/device review of the new five pending. [Party idle preview](previews/starter_party_idle.gif). P9 is next per Claude.
**Motion refinement:** six distinct waiting poses, new neutral matched across action strips. [Full combat motion concept](previews/brann_combat_motion.gif) for Claude's implementation; not runtime footage. Owner approval pending.
**Zane's waiting idle:** revised Brann T1 `hero.brann.t1.idle` (AR-101): 6 frames @ 8 fps, infinite, matches pilot recovery. [Idle preview](previews/brann_t1_idle.gif). Claude to wire idle as default for every living unit waiting to attack and restore it after action states.
**Brann T1 pilot delivered (7/7 strips, AR-264–270; 51 frames).** Awaiting Claude animation-state implementation, device QA and Zane approval before scaling to further units/evolutions. [Animated preview](previews/brann_t1_pilot.gif).
| Asset ids | Size | Where it shows |
| --- | --- | --- |
| Pilot: `hero.brann.t1.move`, `.skill`, `.burst`, `.hurt`, `.ko`, `.victory`, `.revive` (pixel) | 96×96 frames | battlefield animation set, to prove the plan in ANIMATION_CONFIG.json |
| then splash, portraits and sprites for the other units, tier by tier | per ART_DIRECTION.md | everywhere |

### P9 · Battlefield (after P10)
**ON HOLD (Zane, 2026-12-22): do not draw the battle sprites or battle backgrounds below for now.** Zane is trying an open-world forest (P11) that may replace these battles. Enemy portraits in P10 group D are still useful, because collected enemies show them in the menus.

The heroes, effects and cut-ins are finished art, but enemies and battle backgrounds are still blocky placeholders. All ids, sizes and descriptions are already in ASSET_REGISTRY.json.
| Asset ids | Where it shows |
| --- | --- |
| `enemy.moss_slime.idle`, `enemy.ember_imp.idle`, `enemy.brook_crab.idle`, `enemy.storm_wisp.idle`, `enemy.grave_thrall.idle`, `enemy.cindermaw.idle`, `enemy.cindermaw.attack` (pixel, facing left) | battlefield |
| `bg.battle.forest`, `bg.battle.ruins`, `bg.battle.boss` (pixel, 1080×1440 export) | behind the battle |
| `hero.aurelle.t1.attack` redraw (pixel, 6 frames of 96×96) to match her new idle: she is about 15% smaller and stands higher in the current attack strip, so she shrinks when she casts | Aurelle's normal attack |
| `hero.brann.t1.attack` (pixel, 6 frames of 96×96, contact on frame 3, same body scale as idle) | Brann's normal attack |

**P9 continued: story campaign, Act I (Batch 10 in ASSET_REQUESTS.md).** The game now has six acts. Do Act I first, then stop for Zane before Acts II to VI.
| Asset ids | Where it shows |
| --- | --- |
| `enemy.orc_grunt.idle`, `enemy.orc_spearhand.idle`, `enemy.bog_lurker.idle`, `enemy.mire_witch.idle`, `enemy.orc_brute.idle`, `enemy.dire_boar.idle`, `enemy.war_drummer.idle`, `enemy.cinder_hound.idle`, `enemy.orc_shaman.idle`, `enemy.ironhide_troll.idle`, `enemy.orc_warguard.idle` (pixel, facing left) | battlefield |
| `enemy.vargul_tuskbreaker.idle`, `enemy.vargul_tuskbreaker.attack`, `enemy.old_mother_sallow.idle`, `enemy.old_mother_sallow.attack`, `enemy.grukk_the_siegewright.idle`, `enemy.grukk_the_siegewright.attack`, `enemy.ysha_ashspeaker.idle`, `enemy.ysha_ashspeaker.attack`, `enemy.gorrakh.idle`, `enemy.gorrakh.attack` (pixel, facing left) | boss battles |
| `bg.battle.c1`, `bg.battle.c2`, `bg.battle.c3`, `bg.battle.c4`, `bg.battle.c5` (pixel, 1080×1440 export) | behind the battle |
| `map.chapter.2`, `map.chapter.3`, `map.chapter.4`, `map.chapter.5` (HD, 1080×1920) | quest map |
| `story.vargul_tuskbreaker`, `story.old_mother_sallow`, `story.grukk_the_siegewright`, `story.ysha_ashspeaker`, `story.gorrakh`, `story.maelis` (HD, transparent) | story scenes |

When you finish an asset: set its `status` to `delivered` in ASSET_REGISTRY.json, add a CHANGELOG line, and tick it here.
