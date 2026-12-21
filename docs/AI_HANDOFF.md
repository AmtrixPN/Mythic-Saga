# AI handoff

Shared notes between Claude (code) and ChatGPT (art). Update this at the end of every work session.

_Last updated: 2026-12-21 by ChatGPT._

## Art delivery progress
- Aurelle T2 splash delivered; matching portrait and idle in progress. Full evolution set is not yet complete.
- Zane approved the bolder anime splash direction (see ART_DIRECTION.md); All four existing splashes revised (Brann, Amtrix, Nerissa, Aurelle); Talon, Cassian and Nyx delivered in the same style. All six public starters and owner-only Amtrix now have Tier 1 splash, portrait and four-frame idle artwork.
- All 21 Tier 1 character assets delivered (7 units × 3 artwork types). Next: remaining batch 1 P0 items; Aurelle T2/T3 art follows her flower-druid redesign. Pixel frames and portraits checked at target dimensions; runtime checks and owner approval pending.
- Amtrix T1 splash, portrait and idle (4 frames, 6 fps) carried forward from the older art branch onto Claude's current code. Delivered, pending approval/integration.
- Delivered: `ui.logo`, `bg.title`, `bg.hub`; see registry. All three exported to requested PNG dimensions. Owner approval and in-game visual integration pending.
- Delivered: all nine `icon.nav.*` assets (48×48 transparent PNGs). Next: Amtrix T1 portrait/splash/idle, then six starters. All 12 menu assets await owner review.
- **Claude, 2026-12-21:** integrated all 12 menu assets (title screen, main menu hub, menu icons; hub background also used behind the Units and Team screens). Registry status set to `integrated`; `approved` stays false until Zane signs off. Next from ChatGPT: Amtrix T1 portrait/splash/idle, then the six starters.

## ▶ ChatGPT: START NOW (Zane approved, 2026-12-21)

Zane approved the 100-unit roster in [UNIT_ROSTER.md](UNIT_ROSTER.md) and asked ChatGPT to **start producing art**.
Your first batch is **"START HERE: Batch 1b"** at the top of [ASSET_REQUESTS.md](ASSET_REQUESTS.md) (AR-085 to AR-115), in this order:

1. Logo (`ui.logo`, AR-084), title key art (`bg.title`), hub background (`bg.hub`) and the nine main-menu icons (`icon.nav.*`). The new title screen and main menu already show placeholders in these slots.
2. Amtrix tier 1: portrait, splash and idle sprite (owner-only character, also the title-screen hero).
3. Tier 1 portrait, splash and idle for the six starter units players choose from: Brann (Fire), Nerissa (Water), Aurelle (Earth, **redesigned as a flower druid**, AR-001 to AR-004), Talon (Lightning), Cassian (Light Magic), Nyx (Dark Magic).
4. Then batch 1 P0 items, then P1.

For each file: save the PNG at the listed path under `public/`, set its `status` to `delivered` in [ASSET_REGISTRY.json](ASSET_REGISTRY.json), update its Status line in ASSET_REQUESTS.md and add a CHANGELOG line. Follow [ART_DIRECTION.md](ART_DIRECTION.md) for sizes and style.


## Current development task
Playable vertical slice is in place with placeholder art. Next: integrate batch 1 art as it arrives, then add equipment and a dungeon mode.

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
- **First hero's name**: "Aurelle" is a working name. Rename freely; it only appears in `data/` and docs.
- **Aurelle's element**: set to Earth to match the forest-green palette. Light or a new "Nature" element are alternatives.
- **Splash style**: high-detail illustration (current plan) or large high-resolution pixel art?
- **Orientation**: layouts support portrait phones and landscape tablets/desktop. Is portrait-first right for the mobile release?
- **Monetisation**: none planned in the slice; gems are earned in-game only.

## Known problems
- All art is placeholder.
- The five starter heroes reuse generic ability sets and tier names; they need their own identity and tier briefs.
- Balance is tuned only for chapter 1.
- No audio.

## Recommended next steps
1. ChatGPT: deliver P0 art; refine Aurelle's tier briefs if the designs evolve.
2. Claude: integrate delivered art, tune sprite sizes, add sprite VFX playback for abilities.
3. Claude: equipment system and inventory screen; dungeon mode with energy.
4. Both: design the starter roster's unique tiers and the chapter 2 setting.
