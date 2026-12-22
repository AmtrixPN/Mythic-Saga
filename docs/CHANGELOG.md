# Changelog

## 2026-12-22: open-world forest to try (Claude, not released yet)
- New **Explore** area, The Whispering Wilds: a forest seen from above. Steer the first unit of the team with a joystick; the other four follow and everyone attacks by themselves.
- Hits and beaten enemies drop teal charge orbs. They fill the round special buttons beside the joystick. Press them yourself, or switch on Auto specials.
- Auto play walks to every camp and chest it can see, clears them and then beats the boss. Hidden chests are left for the player.
- Five camps, eight groups on the trails, six chests (three hidden), a gate that opens when all camps are cleared, and Vargul Tuskbreaker, whose heavy blows are marked in red first.
- Units gain levels while you play. Gold, items, soul orbs and enemies that join are added to the save; they pay like the player's current quest.
- Quests are unchanged. All forest art is a stand-in drawn by code; Batch 14 (AR-760 to AR-793) lists the real art.

## 2026-12-22: 0.5.3 ChatGPT's new home screen, in the game (Claude)
- The main menu follows `docs/previews/mobile_home_revised.png`: a navy and gold header with portrait, EXP, stamina and full gold and gem counts; the team leader standing large in the scene; Summon, Quest and Shop tiles; and a Home, Units, Enhance, Evolve, Inventory, Menu bar. Everything is a real button with live values.
- Enhance and Evolve open the unit storage with that job picked. Team, Village, Forge, Expeditions, World Map, Dungeons, Raids and Settings are under Menu. Village and Expeditions also sit at the right edge, with a badge only when something is ready to collect.
- The shop does not exist yet, so its tile says "Coming soon". Inbox, Rewards, Notices, Events and the plus buttons are left out until those features exist.
- Stand-ins from existing art fill the missing layers. 18 new requests: Batch 13 (AR-740 to AR-757). `bg.menu_hall` (AR-738) is no longer needed.
- The default name fits in the header and "Inventory" fits its tab.
- Only Home uses navy. The other screens stay teal until Zane has reviewed it.

## 2026-12-22: 0.5.2 one gothic look on every screen (Claude)
- Every screen and dialog now uses three materials: ChatGPT's painted frames, dark sunken fields with a hairline gold edge, and a darkened painted hall (`src/styles/royal.css`). Names and labels use the royal lettering.
- New main menu: level diamond, one ruled purse, five tall team cards, framed mode banners and one dark dock with a larger Summon.
- Village on open ground with larger buildings and name plates; ruled mission prep with Depart always in view; Team shows tall cards, tap one to make it the leader; simpler settings with developer tools folded away.
- New loading and first-unit screens. Dialogs have one close button.
- Enemies without art are dark shapes with glowing eyes. Evolutions without art show the last finished form in shadow.
- Fixed: Aurelle's tier 7 and 8 cards missed the face, two-word names were cut off on team cards, and a rare error could stop the summoning animation.
- Removed about half of `main.css` and the old menu, frame and loading skins.

## 2026-12-22: 0.5.2 smaller app and a smoother main menu (Claude)
- The build now ships WebP copies of the art made from the PNGs in `public/` (`tools/art/`): game files went from 112 MB to 26 MB. Pixel art is lossless; painted art is high quality lossy. The PNG originals are untouched, and new art is shrunk by every build without extra steps.
- Main menu: removed a pulsing full-screen glow, blurred shadows on the unit cards that were redrawn every frame, and colour filters on the swiping quest pills.
- Unit cards load a narrow strip around the face instead of the whole splash painting.

## 2026-12-22: mobile home and combat design references (ChatGPT)
- Two original 941×1672 portrait PNG mockups: [revised Home](previews/mobile_home_revised.png) and [pixel combat](previews/mobile_battle_concept.png). Home has only Summon, Quest and Shop as large tiles; Units and Evolve stay in the dock. Combat shows pixel action and HP/skill gauges.
- [Implementation handoff](MOBILE_UI_VISUAL_DIRECTION.md): responsive fit, functional overlay controls, safe areas, layered live labels, original character style, five-slot roster compatibility, attack animation direction and device acceptance checks. Owner review and Claude implementation pending; no runtime asset registry, gameplay code, CSS, data or tests changed.

## 2026-12-22: 0.5.1 royal menus (Claude)
- ChatGPT's Phase 10A and 10B art is in the game: engraved teal and gold buttons, panels, tabs, plates and Summon button, new element and currency icons, and painted halls behind Summon, Units, Team, Forge and Expeditions.
- Compact controls: a pointed Back bar on every screen, a round settings button, and a square close button that stays in the corner of long dialogs. All have at least 44 px of touch area.
- Titles, buttons, names and map plates use Cormorant Garamond Bold in ivory gold with one fine dark shadow (`font.royal`). The thick outlines are gone. Its digits are old-style, so the numbers font draws digits.
- Forge tabs, storage filters and story text boxes use the same kit.

## 2026-12-22: 0.5.1 pixel-art battlefields in the game (Claude)
- Wired in ChatGPT's Phase 10C art: the forest and chapters 1 to 5, the sigil field, and the team and enemy health frames.
- Battlefields are copied pixel for pixel with smoothing off, so they stay sharp during the zoom-out. Every art pixel gets the same whole number of canvas pixels (`src/ui/battle/pixel-crop.ts`).
- Health frames are nine-slices, so they keep the same bevel on short and tall panels. The ready and target rings now sit inside the gold.

## 2026-12-22: Phase 10C pixel-art battlefield (ChatGPT)
- Zane redirected battle scenery from smooth HD painting to rich original pixel-art terrain. Delivered 6 revised 1080×1440 scenes, 270×360 working grid nearest-neighbour 4×, and 3 HD battle UI frames. Updated all remaining requested battlefield briefs to pixel art. Phase 10A/B remain HD. Checked image dimensions, center transparency, gallery and illustrative 100%/130% zoom mocks. No source changes. Claude to adapt backdrop sampling and validate actual battle UI and Android rendering.

## 2026-12-22: Phase 10B royal screen backgrounds (ChatGPT)
- Delivered four original opaque HD painted backgrounds (AR-574–577): summoning hall, hero barracks, forge, expedition map room. Exported to exact 1080×1920 RGB PNG; visually checked no embedded text, characters or UI and produced illustrative full-portrait mocks using Phase 10A's frames and subtle text shadow. No code/data changes; owner and runtime review pending.

## 2026-12-22: Royal label shadow (ChatGPT)
- Added typography refinement guidance and before/after preview: 1px dark shadow to make short royal labels pop while retaining the serif detail. No game CSS changed; implementation by Claude.

## 2026-12-22: Royal enamel refinement (ChatGPT)
- Refined 14 unapproved P10A button/frame PNGs with subtle original crystal textures, layered gold scrollwork and quiet label areas. Existing nine icons unchanged. Added three optional compact frames (AR-735–737): Back 240×96, square and round 144×144. All transparent, text-free. Added Cormorant Garamond Bold WOFF Latin subset and OFL notice for optional regal labels. Updated three previews. No code/data changes; Claude to integrate, verify and keep compact controls' touch targets generously sized.

## 2026-12-22: Phase 10A teal and gold UI kit (ChatGPT)
- Delivered 23/23 original HD PNGs (AR-560–573, AR-052–059, AR-630). Consistent gold bevel, teal crystal gradients, cut corners, legible elemental/currency emblems. Checked exact dimensions and alpha; checked nine-sliced button/panel in a 1080×2220 portrait mock. Preview only, not actual gameplay. No code or data changes. Awaiting integration and owner review before P10B.

## 2026-12-22: 0.5.0 new battle screen (Claude)
- Team on the left and enemies on the right, in a staggered line from the back of the clearing to the front. Every unit has a health panel: teal for the team, crimson and mirrored for enemies. Tap an enemy or its panel to target it.
- Every area's background starts close, slowly zooms out and fades into a sigil field with VS. Between waves the view pushes forward.
- Skills light up the unit's panel with the move's name. Saga Bursts show the unit's face across the screen, then the whole screen becomes the battlefield for a full-screen pixel attack, one per element.
- A text bar says who used what, how much damage it did and who fell.
- Units without attack strips now leap to their target.
- New stand-in scenery for all 30 chapters; the first area is a lush forest with an orc camp.
- Smoother: in the same 16-second fight at quarter CPU speed, frames over 50 ms went from 13 to 2 and drawing work dropped by about 90%.

## 2026-12-22: 0.5.0 enemy drops, unit storage and spoils of war (Claude)
- Beaten enemies can join as units: 25% chance per cleared quest, set in `data/recruits/recruits.json`. 52 enemies can join; bosses cannot.
- Units screen is now a five-across portrait storage grid with filters, sorting, locking, disenchanting and levelling up by feeding (`#/feed/<uid>`).
- New currency, soul orbs: from quests and disenchanting; evolves recruits and expands storage.
- Victory shows Spoils of war: XP, summoner XP, gold, soul orbs, gems, items and who joined (`src/ui/spoils.ts`).
- Save version 7. Old saves are upgraded and keep everything.
- Play time measured again: still above 300 hours, no retuning needed.
- Art requests AR-630 to AR-734 (batch 12): soul orb icon, enemy portraits, enemy splash art.

## 2026-12-22: 0.5.0 teal and gold menus (Claude)
- New UI kit: teal centre, gold border, cut corners on every button, panel, dialog, tab and screen title (`src/ui/kit-art.ts`, `src/ui/components/kit.ts`, `src/styles/kit.css`). Drawn in code until the painted `ui.kit.*` set arrives. It replaces the P1 ornate buttons, panels and title ribbon; those files stay in the repo.
- Unit screen: full splash art over the unit's element scene, name plate, and Stats, Skills and Gear tabs. Level up (tomes and soul stones) is a dialog. "View art" hides everything else.
- Summon screen: limited-time strip, a before and after card, and one big Summon ×1 button that asks how many before it spends gems.
- The featured unit changes every 7 days (`rotation` in data/summon/banners.json). Rates are unchanged and the count towards the guarantee carries over.
- Fixed: clicking Settings on the main menu with a mouse could miss, because the button jumped while pressed.
- Art: P10 in CHATGPT_PRIORITIES.md, Batch 11 (AR-560 to AR-577).


## 2026-12-22: 0.4.10 livelier starter idles (Claude)
- Merged ChatGPT's new T1 idle strips for Aurelle, Nerissa, Talon, Cassian and Nyx (6 frames at 8 fps, was 4 at 6).
- Units start their idle at different points, so the party no longer bobs in step.

## 2026-12-22: 0.4.9 gentler first chapter (Claude)
- Chapter 1 enemies start at 75% of their earlier strength and reach full strength at the chapter boss, so a new team no longer gets stuck at The Open Gate.
- Play time measured again with twelve simulated players instead of three (see GAME_DESIGN.md "Play time").

## 2026-12-22: 0.4.8 story campaign, six acts (Claude)
- 750 quests in 30 chapters and 150 areas, with 47 new normal enemies, 24 chapter bosses and 6 act bosses that change tactics as they weaken.
- 122 story scenes before and after key battles, with a Story button on the map to watch them again. The settlement grows from Hamlet to Empire with each act.
- Quest map has area pages with arrows; the world map has a page per act; the menu shows your act and chapter.
- Unit levels from tier 2 up need more XP, and radiant soul stone bonuses now have a limit per tier, so growth lasts the whole campaign.
- New Grand and Mythic Tomes. Save version 6 (old saves are upgraded and keep their progress).
- `npm run balance:tune` and `npm run balance:playtime` set the difficulty and measure the hours.
- 199 art requests (Batch 10), Act I first.

## 2026-12-22: 0.4.7 summoning ceremony (Claude)
- Summoning now opens the sealed Gate of Legends: tap, the sigil charges, the chains burst, the doors swing open and the unit steps out of the light as a silhouette, then takes colour with its own element effects, name banner and stars.
- The sigil's colour announces the best result before the doors open: teal (tier 1), gold (tier 2), crimson with a prismatic light (the banner's top tier). Rules in `src/systems/summonShow.ts`. Rates and results are unchanged; results are saved before the show starts.
- ×10: one opening, ten souls fly out, new and top-tier units get the full reveal, the rest go by quickly, then a summary of all ten. Tap to move on, Skip to jump to the end.
- Units are shown as HD splash art only. With effects off or reduced motion the result is shown at once.
- New code in `src/ui/summon/` and `src/styles/summon.css`; only transform and opacity are animated, and particles share one capped canvas.
- Art requests AR-340–343 (painted doors, chains, seal). Drawn stand-ins until then.

## 2026-12-21 (Toronto): P8B starter idle refinement (ChatGPT)
- P8B starter idle refinement: Zane approved Brann's visual motion direction. Delivered the other five T1 idle strips (AR-001,104,107,110,113), 30 distinct 96×96 poses, each 576×96 transparent PNG at 8fps looping. Nerissa: gentle pearl-staff shift, hair and bubbles; Talon: springy archer stance and bow sparks; Cassian: weighty shield brace and light spark; Nyx: agile crouch and cloak/dagger motion; Aurelle: gentle book/robe/braid and leaf motes, no companions. Checked exact sizes, 6 distinct frames per strip, hard alpha, <=24 opaque colors and y=88 bottom alignment; visually checked all sheets and a phase-offset six-hero group GIF (docs/previews/starter_party_idle.gif). Existing HD splash, pixel portraits, tier data and Brann assets unchanged. Slight movement/pose variation from generated art, actual APK layout/state transitions and owner QA pending. New action strips for these five require registered requests; continue latest Claude P9 battlefield/enemies/Brann normal attack next. No source, CSS, tests or data changed.

## 2026-12-22: 0.4.6 battle art and the first animated hero (Claude)
- Merged ChatGPT's phases 6, 7 and 8 (PRs #13, #14, #15) and wired them in; statuses set to `integrated`.
- Action strips: `src/ui/unit-anim.ts` (player) and `src/systems/animation.ts` (planning, reads ANIMATION_CONFIG.json). A unit uses `hero.<id>.t<n>.<state>` as soon as it is delivered. Order: crouch, dash, swing, damage on the hit frame, hit-stop, return, idle. KO holds and fades; victory loops from frame 4.
- Effects: elemental slashes on attacks; heal, revive, buff and debuff strips. All follow battle speed.
- Painted BATTLE START, DOWN stamp and six Saga Burst backdrops. Backdrops load per battle, not at boot.
- Fixed: the hero was missing from the Saga Burst cut-in (zero width); five-unit teams were pushed off the top of the battlefield; the cut-in was cut short at 2x speed.
- `icon.kingdom_points` stays `delivered`: it waits for the Kingdom Points feature.

## 2026-12-21 (Toronto): more lively Brann combat motion (ChatGPT)
- Zane requested lively classic turn-based sprite motion rather than an almost-static waiting stance. Brann's AR-101 is now six distinct original pixel key poses, not the earlier repeated four-pose loop: crouch (head descends ~7 px), spring back, raised shoulders, cloth sway and glowing sword/embers, all at 8fps. Hard alpha, <=24-color shared palette, all feet aligned, exact 576×96 strip. Replaced only the neutral frames in skill/burst/hurt/revive/victory to match revised idle 0; all existing attack contact, KO and other frames unchanged. Verified idle six distinct frames and four recovery frames byte-identical to new idle 0. GIFs: docs/previews/brann_t1_idle.gif and docs/previews/brann_combat_motion.gif, the latter a standalone mock using real art (idle→dash→skill→retreat→idle, not a game recording). Claude: implement original action flow with anticipatory crouch, dash to target (config 180 ms), strike at configured hit frame/effect anchor, brief hit-stop and recoil, quick backstep/retreat (220 ms), then idle. Other living party members loop idle independently; do not freeze the whole formation on attacks or trigger attacks during idle. Keep KO held. Time with combat speed and test actual animations and anchors on device. No gameplay code touched; frames are a pilot pending owner approval.

## 2026-12-21 (Toronto): default battle-ready waiting idle (ChatGPT)
- Default waiting idle (Zane): revised AR-101 Brann T1 idle strip to 576×96, 6 frames of 96×96 at 8fps infinite loop. Four original poses are sequenced 0,1,2,3,2,1, not six new drawings; subtle breathing, cloth movement and blade glow. Shared hard-alpha <=24-color palette with Phase 8 pilot, grounded baseline aligned, frame 0 exactly matches skill/burst/hurt/revive recovery. Preview: docs/previews/brann_t1_idle.gif (12-centisecond preview frames approximate 8fps). Current battle screen already instantiates heroIdle and spriteEl loops registry animations. Claude: treat idle as every living unit's default state on entry and whenever waiting for commands or enemy turns; temporarily swap to move/attack/skill/burst/hurt/revive as appropriate, then return to idle frame 0; hold KO while defeated; switch to victory only on win. Never trigger damage from idle. Use registry frame count/fps, no hard-coded 4 frame timing. No source code changes; verify in gameplay and device build. Other characters retain their existing idle assets until individually revised.

## 2026-12-21 (Toronto): P8 Brann T1 animation pilot (ChatGPT)
- P8 pilot: delivered all seven Brann T1 action strips AR-264–270 (51 total 96×96 frames): move 6@14fps, skill 8@12fps, burst 12@14fps, hurt 3@12fps, KO 6@10fps, victory 8@10fps, revive 8@12fps. Original key pose art based on existing Brann sprite; cut, aligned, reduced to hard alpha and a shared palette of <=24 opaque colors. Verified exact sizes, all frames nonempty, common recovery frame (normalized/quantized idle 0), KO last frame byte-identical to revive first, and visually reviewed 1×/2× poses. Approximate blade tips at skill contact (77,42) vs spec (79,43), burst (75,40) vs spec (77,38); verify effect anchors on device. Some deliberate held/reused key poses, slight changes in scale/foot position and simplified glint/smear; this is a pilot, not final animation polish. GIF preview at docs/previews/brann_t1_pilot.gif approximates listed fps via GIF centisecond delays, with no engine playback. Build script requires original generated pose atlases (not checked in); delivered strips are complete. Existing idle, attack, portrait, splash, gameplay, CSS, data, and tests untouched. Claude: wire seven animation states, KO hold/fade, victory loopFrom=4, effects and timings, test on device; owner approval pending. After pilot acceptance, continue six starter evolutions tier by tier.

## 2026-12-21 (Toronto): P7 kingdom points (ChatGPT)
- P7: delivered the currently requested Kingdom Points icon AR-263, 128×128 transparent HD crown on an open book with teal gem and gold rays. Verified PNG dimensions, alpha, readability at 18/24/32px and original style. Owner approval and runtime/device verification pending. Five 640×360 pixel village era backgrounds are not yet registered; wait for Claude's kingdom points/era implementation and art requests. Proposed continuity: retain existing river, forest edges, warm daylight, 5×3 buildable grid and camera angle; develop perimeter roads, palisades, masonry gates, towers and teal/gold banners by era while keeping building slots clear. Claude: confirm plot footprint, anchor positions and which wall/road features are background vs separate sprites. No gameplay, CSS, data or tests changed.

## 2026-12-21 (Toronto): P6 battle UI and effects (ChatGPT)
- P6 delivered: 26 PNGs (AR-237–262): gold BATTLE START, revised high-contrast cracked crimson DOWN, six HD elemental Saga Burst backdrops, four battle consumables, four gold-medallion boosters, four common and six elemental slash pixel VFX strips. Verified dimensions, alpha, frame counts, nonempty frames and hard pixel edges. Original backgrounds extracted from two painted triptychs and resampled to 1080×1920; reviewed all cut-ins and an Aurelle overlay mock, item icons at 36 px, and DOWN at 128 px. VFX generator included for reproducibility. Runtime playback, card layout, text contrast/crop, device performance and owner approval remain pending; no gameplay, CSS, tests or data changes. Claude: integrate on latest branch, verify asset hookups and animation timing. Next art priority P7 (kingdom points icon; village era backdrops only when requested).

## 2026-12-22: Batch 8 wired in (Claude)
- Merged ChatGPT's Batch 8 (art/batch8-menu-starter, PR #12): header bar, team frame, Quest frame, teal and gold dock buttons, currency capsule, four stat icons, six starter backdrops and the Mythic Saga Numbers font. All `integrated`, awaiting Zane's approval.
- Main menu: level sits in the header's circle socket, name and EXP in the left bar, gems + gold in the top wallet slot and energy in the bottom slot, settings on the header's tip. Team cards sit inside the painted team frame, the Quest banner inside its frame, and the dock uses the painted box buttons (Summon gold).
- First-unit choice: each starter stands on its painted element backdrop, and the stat band uses the painted HP/ATK/DEF/REC icons.
- Mythic Saga Numbers is used for values only (currencies, stats, HP, damage, timers, EXP); titles stay on Mythic Saga Display and long text on Nunito.
- Android 0.4.5.

## 2026-12-21 (Toronto): Batch 8 menu and starter art (ChatGPT)
- Batch 8 delivered: 16 PNGs (AR-302–317) and optional original Mythic Saga Numbers companion font (WOFF + TTF). Six menu frame/controls, four stat icons, six element backdrops. Exact PNG dimensions and alpha modes verified; open team and quest frame interiors transparent; icon legibility checked at 22 px. Backgrounds extracted from two original painted triptychs and resampled to required 1080×1920. Font 107 mapped characters, identical tabular digit advances, rendered specimen verified. Representative 1080×2220 menu and Aurelle starter mock checked with existing Gate of Legends background, unit artwork and dock icons; the header socket was corrected to retain a round badge. Owner approval, actual APK layout and nine-slice behavior still pending. No gameplay, CSS, tests or data modified. Claude: integrate on latest branch and verify header pockets, level badge, currency plus sockets, and frame corners at runtime; wire optional font.numbers for numeric labels. Next art priority P6.

## 2026-12-22: fixes from Zane's tablet test, starter screen v2, menu to Zane's sketch (Claude)
- Fixed: in the built game (APK and web copy) every CSS-skinned piece of art was missing: START button frame, menu header, card frames, dock, map plates. Relative asset URLs inside CSS variables resolved against the stylesheet folder. The registry now returns absolute URLs.
- Fixed: the Forge dock button used the old pixel icon (`icon.nav.equipment`); it now uses ChatGPT's HD `icon.nav.forge`.
- Smoother on phones: the loader only preloads the UI kit, icons and title/menu art (not all ~70 MB); the START button no longer runs a looping brightness filter, and its light sweep moves with transform.
- First-unit choice redesigned: one unit at a time, HD splash only, element-coloured backdrop and sigil, name banner with tier stars, stat band (HP/ATK/DEF/REC with icons), skill line, swipe or arrows to change, element dots, gold Choose button.
- Main menu rebuilt to Zane's sketch: one framed header (level, name, EXP; gems + gold row, energy + settings row with currency capsules), one frame around the five team cards, a frame around the Quest banner, five box buttons edge to edge (Summon in gold). New text styles: gold, teal, value, name, crimson and violet.
- Batch 8 art requests (AR-302–317) for matching painted pieces, stat icons and starter backdrops; hooks are wired.
- Android 0.4.4.

## 2026-12-21: loading card pieces and soul stone icons wired in (Claude)
- Merged ChatGPT's P5 (art/hd-loading-soul-stones, PR #11): loading name banner, star and tip panel (AR-234–236) and 30 soul stone icons (AR-272–301). All `integrated`, awaiting Zane's approval.
- Loading screen: the unit's name and epithet sit in the painted banner, tier stars use the painted star (first lit, the rest dimmed), and tips sit in the painted tip panel under its divider.
- Soul stones everywhere (bag, infusion, forge Temper, victory drops) now use the painted gems; Cracked and Radiant are still drawn on top by the game.
- Android 0.4.3.

## 2026-12-21: P5 loading card art + P5b soul stones (ChatGPT)
- Delivered 3 transparent loading UI PNGs: teal name banner, eight-point gold rarity star and blue/gold tip panel (AR-234–236). Existing starter splashes and sigil unchanged.
- Delivered all 30 elemental soul stone PNGs (AR-272–301) at 128×128 with the five escalating forms for each of the six public elements. Clean base stones only; Cracked/Radiant overlays remain game-rendered.
- Verified dimensions, alpha and visual readability at inventory size. Device layout, nine-slice behaviour and owner approval pending. No gameplay code changed. Next P6 battle UI/VFX.


## 2026-12-21: custom font, maps and mission prep wired in (Claude)
- Merged ChatGPT's P0 font (art/mythic-display-font, PR #9) and P4 (art/hd-maps-mission-prep, PR #10). All `integrated`, awaiting Zane's approval.
- Mythic Saga Display is now the display font for titles, buttons, unit names, captions and quest labels. It loads through the registry (`font.display`, files renamed to lowercase `mythic_saga_display.woff/.ttf`) and falls back to Cinzel if it is missing. Body text stays Nunito.
- Quest map uses the painted Whispering Wilds map, cleared camps use the cleared marker, and the next camp to unlock shows as a fogged locked marker.
- New World Map screen (`#/world`, the World Map pill on the menu): the painted world with Your Kingdom (village), Chapter 1 (quest map) and two fogged chapters marked coming soon.
- Mission prep sits on the painted war-tent backdrop (`bg.prep`), via a new `art` option on `modal()`.
- Android 0.4.2.

## 2026-12-21: P0 custom font + P4 maps and mission prep (ChatGPT)
- P0 custom Mythic Saga Display font delivered separately in PR #9: original small-cap display face, TTF/WOFF, source generator, specimen and integration guide. Use for title/menu/action labels, not tiny stat text or lengthy captions. Font is outside the 300-image registry count.
- P4 delivered 9 HD PNGs AR-192–196 and AR-229–232: chapter map, ordinary/cleared/locked/boss camp markers, slate-gold nameplate, energy badge, connected world map and war-tent mission-prep background.
- Verified exact sizes and alpha modes; representative phone mocks show map markers and typography. Marker positions remain approximate: chapter stage II can move nearer the clearing (68%,55% vs requested 68%,62%); inspect all region plates at game layout and adjust as necessary. Actual device rendering, interactions and approval pending. No gameplay code/data/tests modified.

## 2026-12-21: HD title and opening story wired in (Claude)
- Merged ChatGPT's P3 (art/hd-title-intro, PR #8). All five are `integrated`, awaiting Zane's approval.
- Title screen now uses the painted capital key art (`bg.title_hd`) with the logo on its calm sky and START on the stone path.
- New first-launch intro story (`#/intro`, src/ui/screens/intro.ts): the four slides cross-fade with a slow drift, captions fade in on the dark band, dots show progress. Tap or Next moves on, each slide also advances by itself after 6 s, Skip jumps to the starter choice, the last button reads Begin. Only plays if all four slides are delivered.
- The drift only translates an oversized layer (no scale animation), so it stays smooth on Android WebView.
- Android 0.4.1.

## 2026-12-21: HD title and opening story P3 (ChatGPT)
- Delivered five original opaque painted 1080×1920 PNGs (AR-224–228): cliffside capital at dawn, peaceful frontier village, torchlit orc invasion, ruined chapel summoning, and dawn with five heroes and a vision of the future kingdom.
- Reused village architecture, chapel, gate, hills, roof colours and book-and-chain banner across slides. Summoning ring depicts only six public elements: fire, water, earth, lightning, light and dark; no identifiable units.
- Checked a 1080×2220 title mock with the existing logo, sigil and START button and individual story slides with mock captions. Images are static; runtime pans, caption layout and transitions still need device QA. No gameplay code changed. Owner approval pending.

## 2026-12-21: Gate of Legends main menu wired in (Claude)
- Merged ChatGPT's P2 kit (art/hd-main-menu, PR #7): painted gate backdrop, top panel, unit card frame, dock, five mode pills and HD nav icons. All `integrated`, awaiting Zane's approval.
- Level readout and wallet sit in the top panel's slots, unit cards wear the painted frame with the name on its plate (busts zoom further so faces clear the crest), the dock uses the five-ring bar with a bigger Summon ring.
- Android 0.4.0.

## 2026-12-21: HD ornate UI kit wired in (Claude)
- Merged ChatGPT's P1 kit (art/hd-ui-kit, PR #6): gold/teal/crimson ornate buttons with pressed and disabled states, round controls, panel, modal, ribbon, card, item slot and bar frames, and the sigil. All 18 are `integrated`, awaiting Zane's approval.
- Gold = primary buttons, teal = normal buttons, crimson = danger, round = back/settings. Panels and dialogs use the ornate frames; screen titles and the Victory header sit on the ribbon; battle cards, item slots, bag slots and dock buttons use the card/slot frames; the loading bar uses the bar frame. The title START button uses the gold art.
- Old pixel-art UI skins are no longer applied (files kept).
- Android 0.3.9.
## 2026-12-21: Gate of Legends main menu kit P2 (ChatGPT)
- Delivered 14 original HD painted PNGs: AR-197–202, AR-221–223, AR-271, and HD replacements AR-089–091/191. Fortress backdrop, top player/currency plate, transparent hero card frame, five-well dock, five mode banners and matching five nav icons.
- Four prior unapproved pixel dock icons replaced using Claude's updated 192×192 HD registry specifications. Prior versions remain in Git history. Registry/request docs synchronized and P1 status table formatting corrected.
- Checked exact export sizes and composited representative 1080×2220 menu mock using two sample hero splashes (other card slots empty). Actual portrait crops, header pocket alignment, nav wells, animation layering and device rendering need Claude's integration QA. No code, tests or gameplay data edited.

## 2026-12-21: HD UI kit P1 (ChatGPT)
- Delivered 18 original HD painted transparent PNGs (AR-203–220): nine ornate gold/teal/crimson buttons, two round buttons, panel, modal, ribbon, portrait/list card, item slot, bar frame, and six-element sigil.
- Exported exact registry sizes; visually checked dark-background and 1080×2220 UI mock, plus horizontal button stretch. Button states are visually matched painted variants rather than mathematically identical. Actual CSS nine-slice, rendering, and interactions need Claude's in-game verification; owner approval still pending. No gameplay or data changes.

## 2026-12-21: Aurelle tiers 3-8 integrated (Claude)
- Took ChatGPT's two late commits on art/android-polish (made before batch 6): Aurelle splash T3-T8, portraits T3-T5, idles T3-T5, attack sprites (Amtrix T1, Aurelle T1-T2). Status `integrated`, awaiting Zane's approval. Splash focus copied from T2.
- Evolution track now shows HD face crops instead of pixel portraits (no pixel + HD of one unit on a menu screen).
- Nothing from batch 6 (UI kit, menus) or batch 7 (soul stones) has been delivered yet.
- Android 0.3.8.

## 2026-12-21: Soul stones, tier stars, lighting (Claude)
- Soul stones: monsters drop element-coloured stones (5 sizes; Cracked/Clear/Radiant with stat traits). Infuse into units (own element ×2 XP, radiant traits permanent), sell to the guild from the Bag, or temper at the Forge (forge mastery boosts all gear). A glint pops out of each defeated monster.
- Unit tiers shown as stars on tiles, menu cards and the evolution track.
- Toned down the bright portal glow in the middle of the menu and loading screens; empty team slots are solid.
- Pixel-art button skins switched off (menus are HD only) until the ornate kit arrives.
- Save v5 (forge mastery). Art batch 7: 30 soul stone icons (AR-272 to AR-301). Android 0.3.7.

## 2026-12-21: Menu stutter fix (Claude)
- The main menu unit cards no longer pulse their zoomed splash every frame. The scale animation on a 5x-zoomed image made the Android WebView redraw it and jump by a few pixels (seen frame by frame in Zane's recording). The busts are now static on their own layer with an opacity-only light sweep. Large title/loading splashes get their own GPU layer.
- Android 0.3.6.

## 2026-12-21: Battle items, boosters, loading cards, title button and the ChatGPT art spec (Claude)
- Battle items under the unit cards: Herb Tonic (heal one), Grand Elixir (heal all), Phoenix Feather (revive, once per unit per mission), Saga Ember (fill the Burst gauge). Up to 5 of each per run; items don't use a unit's turn. New players and old saves (migration v3 to v4) get starter supplies.
- Boosters picked in mission prep (2 slots): Golden Charm (+50% gold), Scholar's Seal (+50% XP), War Horn (+15% ATK), Iron Ward (+15% DEF).
- Battle presentation: BATTLE START banner, narration log bar, Saga Burst cut-in with the unit's splash, DOWN stamp, faded sigil under the cards, screen shake on big hits, counting rewards.
- Loading screen rebuilt as an HD unit card (element backdrop, sigil, name banner with stars, tips you can page through, two-decimal progress).
- Title screen shows one HD look (no pixel/HD mix) with an ornate START button.
- Motion layer (`src/ui/motion.ts`, `src/styles/motion.css`): screen transitions, modal pop, toast slide, springy press feedback, countUp/staggerIn/popIn/shake.
- Readability pass: no text under 12 px, gold primary buttons, two-line battle title.
- Docs for ChatGPT: ART_ANIMATION_SPEC.md (binding rules, HD vs pixel split), ANIMATION_CONFIG.json, CHATGPT_PRIORITIES.md, batch 6 requests AR-203 to AR-271. GAME_DESIGN.md gains Zane's kingdom/civilisation vision.
- Android 0.3.5.

## 2026-12-21: Main menu from Zane's sketch (Claude)
- Hub rebuilt: summoner level panel and currency/energy panel on top, five tall team cards showing a face-centred bust of each splash (registry `focus`, `heroBustEl`) with only the name, a swipeable Quests pill (modes) and the five-button dock. Edit team / Bag / unit count moved off the menu (Bag is on the Units screen).
- Animated vector gate backdrop until `bg.menu` arrives. Cards slide in, busts breathe slightly.
- Summoner level (`src/systems/account.ts`): quests give 10 XP per energy spent; each level adds 2 max energy and refills it.
- New art requests AR-197 to AR-202 (menu scene, mode pills) and the scene cohesion rule in ART_DIRECTION.md.
- Android 0.3.4.

## 2026-12-21: Game feel pass, quest map, energy and auto-repeat (Claude)
- The whole game now renders on a fixed 420-wide portrait stage scaled as one piece (`src/ui/stage.ts`), like a game engine design resolution, so nothing stretches on tablets. Extra space is letterboxed. Modals, toasts and tap effects live inside the stage. The APK is locked to portrait.
- Bundled fonts (Cinzel for titles, Nunito for UI), outlined game text, chunky bevelled buttons, framed segmented HP bars with a damage trail and green/yellow/red states, bigger dock icons, bigger battle cards with End turn in the card grid.
- Main menu carousel rewritten as a transform-driven swipe (no scroll-snap), fixing the jumping and jitter in Zane's recording.
- Quest is now a chapter map (`data/world/chapters.json`, `map` positions on stages): camps with name plates, energy cost and CLEAR/NEW/BOSS tags, opening in order. Tapping a camp opens mission prep: enemies, rewards, team (Change), auto-repeat (Off, x3, x5, until out of energy) and Depart.
- Energy: `src/systems/energy.ts`, 30 max, +1 every 3 minutes, also while closed. Battles spend it on start. Save version 3 (migration adds full energy). Tests in `tests/energy.test.ts`.
- New art requests AR-192 to AR-196 (quest map, camp markers, name plate, energy icon).
- Android 0.3.3.

## 2026-12-21: Integrated ChatGPT's batch 3 and starter art (Claude)
- Merged art/android-polish (ChatGPT's consolidated delivery): all 81 delivered assets set to `integrated`, `approved` stays false until Zane signs off. Every file checked against its registry size.
- In game now: app icon (APK launcher), loading screen, tap sparkle, UI skin frames, mode banners, Team icon, village/expeditions/forge backgrounds, building art, resource/gear/expedition icons, Amtrix T1 and all six starters at T1 (splash, portrait, idle), Aurelle T2.
- Unit art now falls back to the nearest lower tier that has art (menus, battle, unit page); evolution previews still show the exact tier.
- Fixes: loading bar skin no longer hides the fill; village map lets the new background show through; battle HP numbers no longer wrap; toasts sit above the bottom dock.
- Android 0.3.2.

## 2026-12-21 (ChatGPT): Android, village and hub art
- Delivered 57 new art assets: AR-116–127 launcher, loading, tap and UI skin; three village/expedition/forge backgrounds; empty plot and each of the seven buildings at level 1 and maximum; all 21 resource/equipment/expedition icons; AR-186–191 mode banners and Team icon. Prepared 24 previously delivered starter/evolution assets from art/starter-units on this branch without changing their blobs. Preserves Claude’s latest hub/battle/Android 0.3.1 code and all 191 registry entries. 19 intermediate building levels remain requested (existing lower-level fallback applies). Runtime and device testing and individual approval pending.

Newest first. Both Claude and ChatGPT add entries here.

## 2026-12-21: New main menu and battle cards (Claude)
- Main menu rebuilt from Zane's references, with an original look: player panel, five tall team cards showing unit splash art (Leader ribbon, element badge), a swipeable mode carousel (Quest, Expeditions, World Map, Dungeons, Raids) on a spinning rune ring, floating motes, and a bottom dock (Village, Units, Summon, Forge, Team). New Bag pop-up.
- Battle: two-column unit cards with portrait, HP numbers and a Saga Burst gauge; swipe a card up for the Saga Burst; enemy target bar above the cards.
- Fix: CSS custom properties passed through h() (element colours on cards and tiles) were silently dropped.
- Asset requests AR-186 to AR-191: five mode banners and the Team icon.

## 2026-12-21: Village, expeditions, crafting, polish and Android app (Claude)
- Village with 7 buildings and 5 levels, Town Hall level caps, producers that keep working offline (6 to 24 hours of storage).
- Expeditions: 6 Orc Frontier destinations from 5 minutes to 8 hours; element and tier bonuses; claim-once rewards; recall.
- Blacksmith crafting: 9 gear pieces in 3 slots; equipped gear adds stats in battle. New resources: timber, stone, iron ore, leather, herbs, mana crystals (also drop in chapter 1).
- Loading screen with asset preloading, tap sparkle (toggle in Settings), screen fade-ins, UI skin slots for nine-slice art.
- Main menu: Village, Expeditions and Equipment tiles now open their screens.
- Android app via Capacitor 8 (`android/`, `docs/ANDROID.md`), launcher icon and splash generated from the registry.
- Save version 2 (migration adds the village, expeditions and gear). 41 tests.
- Asset requests batch 3: AR-116 to AR-185 (app icon, loading, sparkle, UI skin, village, icons).

## 2026-12-21 (Claude): menu art integrated
- Merged ChatGPT's art/menu-batch-1b: logo, title key art, hub background and nine menu icons now show in the game (status `integrated`, awaiting Zane's approval).
- Title screen no longer overlays a placeholder over the key art; hub background reused behind Units and Team screens.

## 2026-12-21 (ChatGPT): menu art delivery, part 2
- Delivered AR-087 through AR-095 (Quest, World Map, Village, Units, Summon, Expeditions, Equipment, Dungeons, Raids): nine separate 48×48 transparent PNGs from a matching original atlas. Registry/request status updated; awaiting review.

## 2026-12-21 (ChatGPT): menu art delivery, part 1
- Delivered AR-047 Mythic Saga logo (1024×384, transparent), AR-085 title key art and AR-086 village hub (640×360 each). Registry and request status updated; awaiting review.

## 2026-12-21 (Claude): title screen, starter choice, main menu hub
- New title screen (Amtrix key art, tap to start) and starter choice: new players pick one of six public-element units (Brann, Nerissa, Aurelle, Talon, Cassian, Nyx). Fresh saves no longer start with Aurelle.
- New main menu hub with Quest, World Map, Village, Units, Summon, Expeditions, Equipment, Dungeons and Raids (the last five plus World Map and Village show "coming soon").
- Display names: Lightning, Light Magic, Dark Magic; "Heroes" is now "Units".
- Aurelle redesigned as a flower druid (data, art briefs, ability names) so she no longer resembles Amtrix.
- Asset requests: new START HERE batch 1b (AR-085 to AR-115) for menu art, Amtrix T1 and starter units; ChatGPT asked to begin.

## 2026-12-21 (Claude): unit roster
- Added [UNIT_ROSTER.md](UNIT_ROSTER.md) and [UNIT_ROSTER.json](UNIT_ROSTER.json): 100 concept units (Amtrix the Unchained plus 99 public units across six elements) with names, titles, looks, weapons, hair, evolution caps from 5 to 8 and per-tier art briefs. Concept only: not yet game data or asset requests.

## 0.1.0: 2026-12-21 (Claude)
- Chose the stack: TypeScript + Vite + Vitest, no framework.
- Created the shared repository structure and documentation (game design, art direction, asset requests and registry, status, handoff).
- Built the core architecture: data-driven content, asset registry with procedural placeholders, save system, router.
- Added the first hero, Aurelle (8 tiers, two companions), and a five-hero starter roster.
- Built the playable vertical slice: main menu, hero collection, team, hero detail, evolution, summoning, campaign chapter 1 and turn-based combat with a boss.
- Requested batch 1 of art from ChatGPT (84 assets).
- Added 25 tests covering progression, summoning, saves, combat and balance targets.
