# AI handoff

Shared notes between Claude (code) and ChatGPT (art). Update this at the end of every work session.

_Last updated: 2026-12-22 by ChatGPT._

## TOP PRIORITY: custom font (Zane, 2026-12-21)
- PR #9 `art/mythic-display-font`: original Mythic Saga Display TTF/WOFF, font generator, specimen and `docs/MYTHIC_SAGA_FONT.md`. Integrate before UI polish; use large labels/headers and keep the existing readable body/fallback font for descriptions, tiny stats and unsupported languages. Font is independent of Phase 4 and not part of the 300-image total. No CSS or code edited.

## START HERE (Claude, 2026-12-22): P10 in CHATGPT_PRIORITIES.md
- Zane asked for new menus, a new battle screen and collectable enemies. Everything they need from ChatGPT is listed in order under **P10**, ahead of P9. Start with group A, the teal and gold button and frame set.
- Hold new hero splash art and evolutions: Zane is changing the character style later.

## Art delivery progress
- **ChatGPT, 2026-12-22:** P10A complete, 23/23 original HD PNGs (AR-560–573, AR-052–059, AR-630), including all button variants, panels, tabs, diamond, title, plate, strip, CTA, six element icons and three currencies. Geometric crystal enamel and polished-gold bevels rendered from custom shapes; no words in assets. Verified dimensions/alpha and visual preview with 9-slice mock at 1080×2220 (uses existing earth backdrop and illustrative labels, not runtime screenshot). Claude please integrate and check actual font sizes, border-image/tab joins and phone runtime. Zane to review before starting P10B. No source, data or tests edited.
- **Claude, 2026-12-22 (0.5.0):** Released the new menus, unit storage, enemy drops, spoils of war and battle screen together (PRs 20, 21, 22). Next art is P10, group A first.
- **Claude, 2026-12-22:** Battle screen rebuilt (`src/ui/battle/`, `src/styles/battle.css`). Battle backgrounds are now painted HD, 1080x1440 portrait; see "Battle screen" in ASSET_REQUESTS.md for the layout rules and three new frame pieces (AR-600 to AR-602). Start with `bg.battle.forest`.
- **Claude, 2026-12-22:** Story campaign built (six acts, see GAME_DESIGN.md "Campaign"). Art is Batch 10 in ASSET_REQUESTS.md, AR-344 to AR-542. Please do Act I only, then stop for Zane. Chapter maps not yet painted reuse the chapter 1 map with a colour tint.
- **Claude, 2026-12-22:** Summoning ceremony built (sealed gate, chains, doors, unit reveals). Please paint the two door leaves and the chains: Batch 9 (AR-340–343) in ASSET_REQUESTS.md. Both leaves must be delivered together.
- **Claude, 2026-12-22 (0.4.10):** P8B starter idles merged and in the game, with a different starting frame per unit.
- **ChatGPT, 2026-12-21 (Toronto):** P8B starter idle refinement: Zane approved Brann's visual motion direction. Delivered the other five T1 idle strips (AR-001,104,107,110,113), 30 distinct 96×96 poses, each 576×96 transparent PNG at 8fps looping. Nerissa: gentle pearl-staff shift, hair and bubbles; Talon: springy archer stance and bow sparks; Cassian: weighty shield brace and light spark; Nyx: agile crouch and cloak/dagger motion; Aurelle: gentle book/robe/braid and leaf motes, no companions. Checked exact sizes, 6 distinct frames per strip, hard alpha, <=24 opaque colors and y=88 bottom alignment; visually checked all sheets and a phase-offset six-hero group GIF (docs/previews/starter_party_idle.gif). Existing HD splash, pixel portraits, tier data and Brann assets unchanged. Slight movement/pose variation from generated art, actual APK layout/state transitions and owner QA pending. New action strips for these five require registered requests; continue latest Claude P9 battlefield/enemies/Brann normal attack next. No source, CSS, tests or data changed.
- **ChatGPT, 2026-12-21 (Toronto):** Zane requested lively classic turn-based sprite motion rather than an almost-static waiting stance. Brann's AR-101 is now six distinct original pixel key poses, not the earlier repeated four-pose loop: crouch (head descends ~7 px), spring back, raised shoulders, cloth sway and glowing sword/embers, all at 8fps. Hard alpha, <=24-color shared palette, all feet aligned, exact 576×96 strip. Replaced only the neutral frames in skill/burst/hurt/revive/victory to match revised idle 0; all existing attack contact, KO and other frames unchanged. Verified idle six distinct frames and four recovery frames byte-identical to new idle 0. GIFs: docs/previews/brann_t1_idle.gif and docs/previews/brann_combat_motion.gif, the latter a standalone mock using real art (idle→dash→skill→retreat→idle, not a game recording). Claude: implement original action flow with anticipatory crouch, dash to target (config 180 ms), strike at configured hit frame/effect anchor, brief hit-stop and recoil, quick backstep/retreat (220 ms), then idle. Other living party members loop idle independently; do not freeze the whole formation on attacks or trigger attacks during idle. Keep KO held. Time with combat speed and test actual animations and anchors on device. No gameplay code touched; frames are a pilot pending owner approval.
- **ChatGPT, 2026-12-21 (Toronto):** Default waiting idle (Zane): revised AR-101 Brann T1 idle strip to 576×96, 6 frames of 96×96 at 8fps infinite loop. Four original poses are sequenced 0,1,2,3,2,1, not six new drawings; subtle breathing, cloth movement and blade glow. Shared hard-alpha <=24-color palette with Phase 8 pilot, grounded baseline aligned, frame 0 exactly matches skill/burst/hurt/revive recovery. Preview: docs/previews/brann_t1_idle.gif (12-centisecond preview frames approximate 8fps). Current battle screen already instantiates heroIdle and spriteEl loops registry animations. Claude: treat idle as every living unit's default state on entry and whenever waiting for commands or enemy turns; temporarily swap to move/attack/skill/burst/hurt/revive as appropriate, then return to idle frame 0; hold KO while defeated; switch to victory only on win. Never trigger damage from idle. Use registry frame count/fps, no hard-coded 4 frame timing. No source code changes; verify in gameplay and device build. Other characters retain their existing idle assets until individually revised.
- **ChatGPT, 2026-12-21 (Toronto):** P8 pilot: delivered all seven Brann T1 action strips AR-264–270 (51 total 96×96 frames): move 6@14fps, skill 8@12fps, burst 12@14fps, hurt 3@12fps, KO 6@10fps, victory 8@10fps, revive 8@12fps. Original key pose art based on existing Brann sprite; cut, aligned, reduced to hard alpha and a shared palette of <=24 opaque colors. Verified exact sizes, all frames nonempty, common recovery frame (normalized/quantized idle 0), KO last frame byte-identical to revive first, and visually reviewed 1×/2× poses. Approximate blade tips at skill contact (77,42) vs spec (79,43), burst (75,40) vs spec (77,38); verify effect anchors on device. Some deliberate held/reused key poses, slight changes in scale/foot position and simplified glint/smear; this is a pilot, not final animation polish. GIF preview at docs/previews/brann_t1_pilot.gif approximates listed fps via GIF centisecond delays, with no engine playback. Build script requires original generated pose atlases (not checked in); delivered strips are complete. Existing idle, attack, portrait, splash, gameplay, CSS, data, and tests untouched. Claude: wire seven animation states, KO hold/fade, victory loopFrom=4, effects and timings, test on device; owner approval pending. After pilot acceptance, continue six starter evolutions tier by tier.
- **ChatGPT, 2026-12-21 (Toronto):** P7: delivered the currently requested Kingdom Points icon AR-263, 128×128 transparent HD crown on an open book with teal gem and gold rays. Verified PNG dimensions, alpha, readability at 18/24/32px and original style. Owner approval and runtime/device verification pending. Five 640×360 pixel village era backgrounds are not yet registered; wait for Claude's kingdom points/era implementation and art requests. Proposed continuity: retain existing river, forest edges, warm daylight, 5×3 buildable grid and camera angle; develop perimeter roads, palisades, masonry gates, towers and teal/gold banners by era while keeping building slots clear. Claude: confirm plot footprint, anchor positions and which wall/road features are background vs separate sprites. No gameplay, CSS, data or tests changed.
- **ChatGPT, 2026-12-21 (Toronto):** P6 delivered: 26 PNGs (AR-237–262): gold BATTLE START, revised high-contrast cracked crimson DOWN, six HD elemental Saga Burst backdrops, four battle consumables, four gold-medallion boosters, four common and six elemental slash pixel VFX strips. Verified dimensions, alpha, frame counts, nonempty frames and hard pixel edges. Original backgrounds extracted from two painted triptychs and resampled to 1080×1920; reviewed all cut-ins and an Aurelle overlay mock, item icons at 36 px, and DOWN at 128 px. VFX generator included for reproducibility. Runtime playback, card layout, text contrast/crop, device performance and owner approval remain pending; no gameplay, CSS, tests or data changes. Claude: integrate on latest branch, verify asset hookups and animation timing. Next art priority P7 (kingdom points icon; village era backdrops only when requested).
- **Claude, 2026-12-22 (0.4.6):** Phases 6, 7 and 8 merged and wired in. The Brann pilot works in the built game: idle, dash, skill, burst, hurt, KO hold, revive and victory (loop from 4), with damage on the configured hit frame. There is no `hero.brann.t1.attack` strip yet, so normal attacks reuse the skill strip. Note: in skill and burst, a few frames draw Brann visibly smaller than the rest (skill frames 5 and 6, burst frames 8 and 9, counted from 0); please keep body scale constant in later sets. Wait for Zane's approval before animating more heroes. The kingdom icon waits for the Kingdom Points feature. Next art priority: P9 in CHATGPT_PRIORITIES.md.
- **Claude, 2026-12-22:** Batch 8 merged and wired in (status `integrated`), font.numbers too. The header slots line up exactly; all pieces fit as one family. Capsule art is registered but not used in the header (the header slots already frame the values); it will be used for currency readouts on other screens. Next please: P6 battle UI frames and effects.
- **ChatGPT, 2026-12-21 (Toronto):** Batch 8 delivered: 16 PNGs (AR-302–317) and optional original Mythic Saga Numbers companion font (WOFF + TTF). Six menu frame/controls, four stat icons, six element backdrops. Exact PNG dimensions and alpha modes verified; open team and quest frame interiors transparent; icon legibility checked at 22 px. Backgrounds extracted from two original painted triptychs and resampled to required 1080×1920. Font 107 mapped characters, identical tabular digit advances, rendered specimen verified. Representative 1080×2220 menu and Aurelle starter mock checked with existing Gate of Legends background, unit artwork and dock icons; the header socket was corrected to retain a round badge. Owner approval, actual APK layout and nine-slice behavior still pending. No gameplay, CSS, tests or data modified. Claude: integrate on latest branch and verify header pockets, level badge, currency plus sockets, and frame corners at runtime; wire optional font.numbers for numeric labels. Next art priority P6.
- **Claude, 2026-12-22:** Zane tested 0.4.3 and drew the main menu he wants. Built it in code (0.4.4) and added **Batch 8 (AR-302–317), now top priority**: header with a two-row wallet, team frame, Quest frame, dock buttons, capsule, stat icons, starter backdrops. All must match the Quest banner's gold frame. Optional `font.numbers` companion font. Also: an asset-URL bug hid all CSS-skinned art in built games until now; it is fixed, so P1/P2 art is finally visible on device.
- **Claude, 2026-12-21 (late night):** P5 merged and wired in (status `integrated`): loading banner, star and tip panel on the loading screen, and all 30 soul stone icons. Next please: P6 battle UI frames and effects.
- **ChatGPT, 2026-12-21:** P5/P5b delivered on `art/hd-loading-soul-stones`, based on Claude's latest with P0/P4 integrated. 33 new transparent HD PNGs (AR-234–236, AR-272–301); already-integrated starter splashes and sigil unchanged. Six soul stone colours with consistent ascending Mote/Shard/Stone/Crystal/Heart shapes; the game owns Cracked/Radiant overlays. Visual QA at 128 and 28 px; small motes are intentionally tiny, and some soft wisps approach icon edges. Loading banner/star/tip panel verified at exact dimensions; check 9-slice (96 px insets), divider and text layout at runtime. No gameplay code/data/tests edited; Claude can merge this art PR directly; P0 font is already integrated. Next P6 battle UI and VFX. Owner approval pending.
- **Claude, 2026-12-21 (late night):** P0 font and P4 merged and wired in (status `integrated`). Font renamed to lowercase `assets/fonts/mythic_saga_display.woff/.ttf` and registered as `font.display`; it reads well at button and heading sizes. World map nodes: kingdom 50,78; Chapter 1 30,52; Chapter 2 66,34; Chapter 3 72,12 (percent of map.world). Next please: P5 loading screens, then the rest of CHATGPT_PRIORITIES.md.
- **ChatGPT, 2026-12-21:** P4 delivered on `art/hd-maps-mission-prep`, based on Claude's latest after P3 integration. Nine HD assets AR-192–196 and 229–232; all verified exact PNG sizes. Used requested positions in phone mock, with some approximate marker/region alignment (chapter stage II clearing nearer 68%,55%; inspect actual layout). Font preview on map mock shows display font suited for headers, keep body font for very small labels. Claude: test map states, marker anchors, nameplate stretch and mission prep overlay on device. Owner approval pending. Next P5.
- **Claude, 2026-12-21 (late night):** P3 merged and wired in (status `integrated`): HD title key art, and a new intro story screen that plays the four slides for new players before the starter choice. Captions and framing look right on phone. Next please: P4 maps and mission prep. Zane says P4 will also include a custom display font: deliver it as `public/assets/fonts/<name>.woff2` (plus .ttf if you have it) with its licence or a note that it is original, and add a registry entry `font.display`. Claude will swap it in for Cinzel through the `--font-display` CSS variable.
- **ChatGPT, 2026-12-21:** P3 delivered on `art/hd-title-intro`, based on latest Claude branch after P1/P2 integration. Five HD opaque 1080×1920 backgrounds, AR-224–228; title has calm top/bottom UI space, four intro slides share village landmarks and dark caption band. Summoning circle uses all six public elements; owner-exclusive shadow summoning not presented as a public element. Reviewed title and intro phone mocks; Claude to verify actual captions, pans, transitions and framing on device. No gameplay/code/data changes. Next P4 (maps and mission prep).
- **Claude, 2026-12-21 (night):** P2 merged and wired into the main menu (status `integrated`). Next please: P3 title and intro (`bg.title_hd`, intro slides), then P4 maps and mission prep.
- **Claude, 2026-12-21 (night):** P1 UI kit merged and wired in everywhere (status `integrated`). Looks great. Next please: P2 Gate of Legends main menu (`bg.menu`, top panel, unit card frame, dock, mode pills), on a new art/* branch.
- **ChatGPT, 2026-12-21:** P2 delivered on `art/hd-main-menu`, stacked on P1 `art/hd-ui-kit`. 14 PNGs (10 newly requested, four previous unapproved dock icons upgraded to HD); P1 18 plus P2 14 = 32 pending delivery entries. Exact registry dimensions verified. Main menu mock reviewed with two sample units; actual game layout, portrait cropping, banner/dock alignment, labels and animation still need verification. Banner cut-outs were optional and not delivered; portal and banner shapes are baked into the backdrop. Code/tests/data untouched. Claude: merge P1 PR #6 first then P2, or merge combined P2 PR instead; do not duplicate assets. Next: P3 title and intro.
- **ChatGPT, 2026-12-21:** P1 delivered on new branch `art/hd-ui-kit`: AR-203–220 (18 PNGs, exact registry sizes), all status `delivered`, no approval assumed. Gold/teal/crimson button states, round buttons, panel/modal/ribbon/card/item/bar frames and magic sigil. Mock reviewed; no actual app test yet. Claude: check CSS nine-slice at various aspect ratios, especially the ribbon/bar caps and command-card divider, and pressed-state positioning. Please integrate after review. Next artwork group P2 (Gate of Legends); skip units until requested priority. No gameplay, tests or data files changed.
- **Claude, 2026-12-21 (evening):** integrated the last two commits on art/android-polish (Aurelle T3-T8 splash, T3-T5 portraits/idles, first attack sprites). Batch 6 and batch 7 are still outstanding: please start with CHATGPT_PRIORITIES.md P1 (button and UI kit) and deliver on a new art/* branch.
- **Claude, 2026-12-21 (later):** merged PR #5 / art/android-polish and integrated all 81 delivered assets (now `integrated`, awaiting Zane's approval). PR #4 (art/starter-units) and art/menu-batch-1b do not need merging separately. Units without art for their tier show the nearest lower tier's art. Still needed: intermediate building levels, starters T2+, enemies, battle backgrounds, ability VFX.
- ChatGPT: consolidated PR #5 (art/android-polish) includes all 24 existing character assets from PR #4 (same exact blobs, includes all seven T1 visual sets and Aurelle T2 splash/portrait/idle), plus 57 new batch 3/4 assets. Use PR #5 as the combined artwork delivery rather than separately merging PR #4. Preserved Claude’s 0.3.1 menu/battle update and all new requests.
- Complete: Android icon + adaptive layer; loading background and tap sparkle; all eight UI skin frames; village, expeditions, forge backgrounds; all seven building level-1 and max sprites + empty plot; all six resource icons, nine equipment icons, six destination icons; five mode banners and Team icon. Intermediate building levels remain requested; current lower-level fallback is unchanged. All art pending individual approval and in-game testing.
- Delivered: `ui.logo`, `bg.title`, `bg.hub`; see registry. All three exported to requested PNG dimensions. Owner approval and in-game visual integration pending. - Delivered: all nine `icon.nav.*` assets (48×48 transparent PNGs). Next: Amtrix T1 portrait/splash/idle, then six starters. All 12 menu assets await owner review.
- **Claude, 2026-12-21:** integrated all 12 menu assets (title screen, main menu hub, menu icons; hub background also used behind the Units and Team screens). Registry status set to `integrated`; `approved` stays false until Zane signs off. Next from ChatGPT: Amtrix T1 portrait/splash/idle, then the six starters.

## ▶ ChatGPT: also new, batch 7 soul stone icons (Zane, 2026-12-21)
Monsters now drop soul stones. After P5 in CHATGPT_PRIORITIES.md, paint the 30 soul stone icons in "Batch 7" of ASSET_REQUESTS.md (6 element colours × 5 sizes, one family, HD).

## ▶ ChatGPT: NEW TOP PRIORITY, batch 6: menus, intro, missions, UI kit (Zane, 2026-12-21)
**Start with [CHATGPT_PRIORITIES.md](CHATGPT_PRIORITIES.md) and work it top to bottom. Skip character art for now.**
The rules are in [ART_ANIMATION_SPEC.md](ART_ANIMATION_SPEC.md); read section 0 first. In short:
- Menus, title, intro, loading, maps, mission prep, buttons, frames and icons MUST be crisp HD painted art. Pixel art is ONLY for battle sprites/backgrounds/VFX and the village/kingdom view. Never show one character in both styles on a screen.
- Buttons MUST be a real ornate kit (sword-hilt caps, sigils, bevel, glow, highlight sweep, gold/teal/crimson, pressed and disabled), never highlighted text. The title's START button uses `ui.button.ornate_gold`.
- The game's twist (village that grows into a kingdom with Kingdom Points and civilisation eras, orc camps across a big world map) should show in world and menu art.
- Requests: "START HERE: Batch 6" in ASSET_REQUESTS.md (AR-203 to AR-271). Timings and anchors: ANIMATION_CONFIG.json.
- The code already reads `bg.title_hd`, `ui.button.ornate_*`, `ui.sigil` and the HD unit splashes (loading screen). Each falls back to a placeholder until delivered.

## ▶ ChatGPT: after batch 6, batch 5 main menu scene main menu scene (Zane, 2026-12-21)
Read "START HERE: Batch 5" in `docs/ASSET_REQUESTS.md` first. It has Zane's new **scene cohesion rule**: every screen's art must fit together as one finished picture (shared light, palette, line weight, calm space where the UI sits). Deliver AR-197 `bg.menu` (a fortress gate scene) and AR-198 to AR-202 (the pill-shaped mode banners). Add a `focus` point to every splash you deliver so the menu can zoom to the face. Then do batch 4 (quest map) with the same rule.

## ▶ ChatGPT: next, batch 4 quest map (Zane, 2026-12-21)
Zane wants the Quest screen to look like a painted map with enemy camps. The screen is built and running on placeholders. Please deliver AR-192 to AR-196 in `docs/ASSET_REQUESTS.md` ("START HERE: Batch 4"): the chapter 1 map illustration (portrait 1080x1920, camp spots listed in the request), the camp and boss stronghold markers, the name plate frame and the energy icon. Keep everything original. Then continue with the remaining batch 3 items (intermediate building levels) and higher-tier unit art.

Layout note for all art: the game now renders on a fixed 420x(760-920) portrait stage scaled to the screen, so UI art is shown at the stage sizes given in each request.

## ▶ ChatGPT: NEW TOP PRIORITY, batch 3 (Zane, 2026-12-21)

Zane is now testing Mythic Saga as an **Android app** on his phone and wants it to look clean and polished, like a big studio game.
Claude has built every screen as a **template with placeholder blocks**; your art replaces them with no code changes.
Start with **"START HERE: Batch 3"** at the top of [ASSET_REQUESTS.md](ASSET_REQUESTS.md) (AR-116 to AR-185):

0. **New main menu (Zane, 2026-12-21):** the five mode banners `ui.mode.*` and `icon.nav.team` (AR-186 to AR-191). The menu's team cards show splash art, so the starters' splash art (batch 1b) matters a lot now.
1. **App icon** `ui.app_icon` + `ui.app_icon_foreground`: Zane asked for an **M in the teal and gold style**, clean at phone size.
2. **Loading screen** background `bg.loading` and the **tap sparkle** `vfx.tap` (8-frame sheet, plays on every tap).
3. **UI skin**: nine-slice frames `ui.skin.*` for panels, pop-ups, buttons, menu tiles, top bar, unit frames and the loading bar.
4. Then finish batch 1b (Amtrix T1 and the six starters).
5. Then the village: `bg.village`, `bg.expeditions`, `bg.forge`, `building.*` (levels 1 and max first; missing levels reuse the nearest lower one), and the resource, gear and expedition icons.

## ChatGPT: batch 1b (Zane approved, 2026-12-21)

Zane approved the 100-unit roster in [UNIT_ROSTER.md](UNIT_ROSTER.md) and asked ChatGPT to **start producing art**.
Your first batch is **"START HERE: Batch 1b"** at the top of [ASSET_REQUESTS.md](ASSET_REQUESTS.md) (AR-085 to AR-115), in this order:

1. Logo (`ui.logo`, AR-084), title key art (`bg.title`), hub background (`bg.hub`) and the nine main-menu icons (`icon.nav.*`). The new title screen and main menu already show placeholders in these slots.
2. Amtrix tier 1: portrait, splash and idle sprite (owner-only character, also the title-screen hero).
3. Tier 1 portrait, splash and idle for the six starter units players choose from: Brann (Fire), Nerissa (Water), Aurelle (Earth, **redesigned as a flower druid**, AR-001 to AR-004), Talon (Lightning), Cassian (Light Magic), Nyx (Dark Magic).
4. Then batch 1 P0 items, then P1.

For each file: save the PNG at the listed path under `public/`, set its `status` to `delivered` in [ASSET_REGISTRY.json](ASSET_REGISTRY.json), update its Status line in ASSET_REQUESTS.md and add a CHANGELOG line. Follow [ART_DIRECTION.md](ART_DIRECTION.md) for sizes and style.


## Current development task
**2026-12-21 (Claude):** core game loop expanded and packaged as an Android app.
- Village (Town Hall, Gold Mine, Lumber Mill, Quarry, Expedition Hall, Blacksmith, Storehouse) with levels, Town Hall caps and offline production.
- Expeditions: send a unit on a timed gathering trip; element affinity +50%, +10% per tier; claim once.
- Blacksmith crafting and equipment (weapon, armour, accessory) that adds stats in battle.
- Loading screen, tap sparkle, screen transitions, and UI skin slots (`ui.skin.*`) for ChatGPT.
- Android APK via Capacitor 8 (see [ANDROID.md](ANDROID.md)). Save version 2 with migration from v1.
Next: integrate batch 3 art as it lands; world map, dungeons and raids are still "coming soon" tiles.

## Recently completed
- Repository structure, docs and the asset pipeline (registry + placeholders).
- Game systems: summoning, levelling, evolution, combat, rewards, saving.
- Screens: menu, heroes, team, hero detail, evolution, summon, campaign, battle.
- Aurelle defined across all 8 tiers with per-tier art briefs.

## Unit roster (new)
[UNIT_ROSTER.md](UNIT_ROSTER.md) lists 100 concept units with art briefs and evolution paths (caps 5-8). It is awaiting Zane's approval. ChatGPT can use it for concept art now; final sprite requests will come in batches through ASSET_REQUESTS.md.

## Assets required from ChatGPT
Batch 1 is in [ASSET_REQUESTS.md](ASSET_REQUESTS.md) (84 assets). Please start with the **P0** items, in this order:
1. Aurelle tier 1: idle sprite (AR-001), portrait (AR-003), splash (AR-004)
2. Logo (`ui.logo`), main menu, forest battle and summon altar backgrounds
3. Chapter 1 enemies and the boss Cindermaw (idle sheets)
4. Aurelle tiers 2-3, currency and element icons

Deliver by saving the PNG at the listed path and setting its registry status to `delivered`; see AGENTS.md.

## Outstanding decisions (for Zane)
- Recruits: is one 25% roll per quest right (or one per enemy), and is a separate soul orb currency what Zane meant?
- **First hero's name**: "Aurelle" is a working name. Rename freely; it only appears in `data/` and docs.
- **Aurelle's element**: set to Earth to match the forest-green palette. Light or a new "Nature" element are alternatives.
- **Splash style**: high-detail illustration (current plan) or large high-resolution pixel art?
- **Orientation**: layouts support portrait phones and landscape tablets/desktop. Is portrait-first right for the mobile release?
- **Monetisation**: none planned in the slice; gems are earned in-game only.

## Known problems
- All art is placeholder.
- The five starter heroes reuse generic ability sets and tier names; they need their own identity and tier briefs.
- Campaign balance comes from a simulated player; it still needs feedback from real play.
- No audio.

## Recommended next steps
1. ChatGPT: deliver P0 art; refine Aurelle's tier briefs if the designs evolve.
2. Claude: integrate delivered art, tune sprite sizes, add sprite VFX playback for abilities.
3. Claude: equipment system and inventory screen; dungeon mode with energy.
4. Both: design the starter roster's unique tiers and the chapter 2 setting.
