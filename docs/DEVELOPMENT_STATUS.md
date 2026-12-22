# Development status

Legend: [x] done · [~] partial / placeholder · [ ] not started

## Foundation
- [x] Tech stack: TypeScript + Vite, Vitest
- [x] Data-driven content in `/data` with schema types and validation
- [x] Central asset registry with placeholder fallback (missing art never crashes)
- [x] Hash router and screen framework (mobile, tablet and desktop layouts)
- [x] Local save system with versioning, migration hook, corruption backup, export/import
- [ ] Player accounts and cloud saves
- [x] Android app (Capacitor 8, signed release APK, see docs/ANDROID.md)
- [ ] iOS app
- [ ] Audio (music and SFX)

## Menus
- Fixed portrait game stage (420 wide, scaled to fit), bundled fonts, game-style buttons and HP bars (0.3.3).
- Quest map with camps, energy cost, mission prep (team, auto-repeat) (0.3.3). Energy system with timed refill.
- [x] Title screen (HD key art, 0.4.1)
- [x] First-launch intro story: four HD slides with captions, drift, Skip (0.4.1)
- [x] Custom display font (Mythic Saga Display) (0.4.2)
- [x] Painted loading card pieces and soul stone icons (0.4.3)
- [x] Starter choice v2 (swipe, stat band, element backdrop) and main menu to Zane's sketch (0.4.4)
- [x] Batch 8 painted menu pieces, starter backdrops, stat icons, number font (0.4.5)
- [x] Two-sided battle screen: health panels, zoom-out backdrops, VS sigil, burst cut-in, text bar (2026-12-22)
- [~] Battle backgrounds: pixel art in for the forest and chapters 1 to 5; drawn stand-ins for chapters 6 to 30
- [x] Battle art, elemental effects and hero action strips, Brann T1 pilot (0.4.6)
- [x] World map screen with kingdom, Chapter 1 and fogged future chapters (0.4.2)
- [x] Painted quest map with cleared and locked camp markers, painted mission prep backdrop (0.4.2)
- [x] One gothic look on every screen and dialog: painted kit, dark fields, royal lettering (2026-12-22)
- [x] Teal and gold menus, unit storage with enemy drops, spoils of war and two-sided battle screen (0.5.0)
- [x] Painted royal menu kit and halls, pixel-art battlefields and health frames (0.5.1)
- [x] One gothic look on every screen, WebP build at 30 MB (0.5.2); ChatGPT's home screen design with stand-in art (0.5.3); open-world forest to try (0.5.4)
- [x] Royal enamel kit, painted halls, compact controls and Cormorant Garamond titles (2026-12-22)
- [x] Starter choice (six public elements)
- [x] Home screen to ChatGPT's design: leader, three tiles, six-tab bar (stand-in art until Batch 13; no shop yet)
- [x] Loading screen with asset preloading, tap sparkle, screen transitions
- [~] UI skin slots (`ui.skin.*` nine-slice frames) wired; CSS frames until art lands

## Open world (trial)
- [x] One top-down forest: joystick, team of five, charge orbs, specials, auto play, camps, chests, boss, saving
- [~] Forest art: stand-ins drawn by code, real art requested in Batch 14
- [ ] Zane's verdict on the feel, checked on the Pixel 8 Pro and the tablet
- [ ] More areas, and what happens to the current quests

## Heroes and progression
- [x] Hero schema with 8 evolution tiers, stats, abilities, companions, art briefs
- [x] Aurelle, full 8 tiers with companions Thornfang and Bramblehorn
- [x] Starter roster: Brann, Nerissa, Talon, Cassian, Nyx (8 tiers each, generic tier names)
- [x] Levelling (battle XP, XP tomes)
- [x] Evolution with gold and materials, evolution screen with animated sequence
- [~] Hero collection screen (filters, sort, codex of unowned heroes)
- [x] Team building (5 slots, leader skill)
- [x] Equipment: 3 gear slots, Blacksmith crafting, stats apply in battle

- Recruits (beaten enemies as units), storage grid, feeding, disenchanting, soul orbs: done, on placeholder enemy art.

## Village and gathering
- [x] Village with 7 buildings, levels 1-5, Town Hall caps, offline producers with storage cap
- [x] Expeditions: timed gathering with element/tier bonuses, claim once, recall
- [~] Building art (`building.<id>.l<n>`), blocky placeholders until delivered
- [ ] More buildings (Summoning Shrine, Training Grounds, Alchemy Lab, ...)
- [ ] Build timers (upgrades are instant in the prototype)
- [ ] Hero skill upgrades / bond system

## Summoning
- [x] Banner with tier rates, featured rate-up, pity, duplicate conversion
- [x] Summon screen with published rates
- [x] Summoning ceremony: gate opening, rarity colours, unit reveals, ×10 summary, skip
- [ ] Painted gate doors and chains (AR-340–343)
- [ ] Multiple and time-limited banners

## Combat
- [x] Turn-based engine: attack, skill (cooldown), Burst ultimate (gauge), buffs, debuffs, heals
- [x] Elements (6) with advantage wheel
- [x] Leader skills and passives, companion bonus hits
- [x] Waves, boss pattern AI, victory/defeat, rewards
- [x] Auto-battle and 2x speed
- [~] Battle VFX (CSS flashes now; sprite VFX plug in through the registry)
- [x] Battle items (heal, revive once per unit per mission, gauge) and run boosters (0.3.5)
- [x] BATTLE START banner, log bar, Saga Burst cut-in, DOWN stamp, shake on big hits (0.3.5)
- [x] Soul stones: element drops, infusion, guild selling, forge mastery (0.3.7)
- [ ] Status effects (poison, stun), crit and accuracy stats

## Menus
- [x] Teal and gold UI kit, unit screen (Stats, Skills, Gear), summon screen, weekly featured unit
- [~] Painted kit and backdrops (Batch 11, drawn stand-ins until then)

## Content
- [x] Chapter 1: 4 stages including a boss (Cindermaw)
- [x] Story campaign: 6 acts, 30 chapters, 150 areas, 750 quests, 24 chapter bosses, 6 act bosses with phases, 122 story scenes
- [x] Simulated play time over 300 hours (`npm run balance:playtime`)
- [ ] Campaign art, Batch 10 (placeholders until then)
- [ ] Dungeons (energy, material farming)
- [ ] Daily quests and login rewards

## Art (see ASSET_REQUESTS.md)
- [x] Batch 1 requested: 84 assets
- [x] Batch 1b requested: 31 assets (menu, Amtrix T1, starters)
- [x] 100-unit concept roster (UNIT_ROSTER.md)
- [x] Batch 6 requested (AR-203 to AR-271): UI/button kit, menu, title/intro, maps, loading, battle UI; spec in ART_ANIMATION_SPEC.md, order in CHATGPT_PRIORITIES.md
- [ ] Kingdom points and civilisation eras (planned, GAME_DESIGN.md)
- [ ] Batch 1 delivered: 0 / 84
