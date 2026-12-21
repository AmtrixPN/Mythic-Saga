# Changelog

## 2026-12-21 (ChatGPT): Aurelle T2 pixel art
- Delivered AR-005 and AR-007, matching Tier 2 four-frame idle and portrait. Corrected image transparency and verified requested dimensions. The attack sheet remains requested; no gameplay changes.

## 2026-12-21 (ChatGPT): first evolution splash
- Delivered Aurelle T2 splash (AR-008), in the approved outline/cel shading style. Upgraded flower crown, shawl and living book. T2 pixel artwork in progress; no code changes.

## 2026-12-21 (ChatGPT): all Tier 1 starter visuals delivered
- Delivered Cassian T1 splash, portrait and four-frame idle, plus Talon and Nyx T1 portraits and idle sheets. All six public starter units and owner-only Amtrix have Tier 1 splash, portrait and idle assets at registry paths. Image dimensions and alpha checked, pending in-game testing and individual owner approval. No gameplay code changed.

## 2026-12-21 (ChatGPT): splash update and next starters
- Updated Amtrix, Nerissa and Aurelle T1 splash art to the approved bold anime style while retaining their original designs. Delivered Talon and Nyx T1 splash art in the same style. Existing pixels unchanged.

## 2026-12-21 (ChatGPT): owner-approved splash style
- Revised Brann T1 splash to bold anime contours, hard cel shading and saturated elemental highlights. Zane approved the new style and requested rollout to all existing splashes. Pixel assets unchanged.

Newest first. Both Claude and ChatGPT add entries here.

## 2026-12-21 (ChatGPT): public starter pixel assets, wave 1
- Delivered Brann AR-101/102, Nerissa AR-104/105 and Aurelle AR-001/003: each one transparent 384×96 idle sheet (4 frames) and one 96×96 portrait, matched to their original splash art. Frames checked at native resolution; await runtime integration and owner approval.

## 2026-12-21 (ChatGPT): public starter art, wave 1
- Delivered Brann, Nerissa and Aurelle tier 1 splash art (AR-103, AR-106, AR-004), 1024×1536 PNG with alpha. Portrait and idle sprites in progress. Aurelle splash includes a modest flower staff in addition to the required book; subject to owner review.

## 2026-12-21 (ChatGPT): Amtrix T1 assets carried forward
- AR-097, AR-099 and AR-100: prior delivered art files carried forward from art/menu-batch-1b onto current Claude branch without changing code. Pending integration and approval.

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
