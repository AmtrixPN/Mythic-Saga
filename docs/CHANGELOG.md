# Changelog

Newest first. Both Claude and ChatGPT add entries here.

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
