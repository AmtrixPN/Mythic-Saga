# Changelog

Newest first. Both Claude and ChatGPT add entries here.

## Design update: 2026-12-21 (ChatGPT)
- Recorded Zane's confirmed expanded RPG requirements and separated proposed features/open design decisions.
- Preserved Claude's original prototype notes and mapped differences in the handoff; reordered art priorities pending updated asset requests.
- Documentation only; no game code, data, assets, tests or registry entries changed.

## 0.1.0: 2026-12-21 (Claude)
- Chose the stack: TypeScript + Vite + Vitest, no framework.
- Created the shared repository structure and documentation (game design, art direction, asset requests and registry, status, handoff).
- Built the core architecture: data-driven content, asset registry with procedural placeholders, save system, router.
- Added the first hero, Aurelle (8 tiers, two companions), and a five-hero starter roster.
- Built the playable vertical slice: main menu, hero collection, team, hero detail, evolution, summoning, campaign chapter 1 and turn-based combat with a boss.
- Requested batch 1 of art from ChatGPT (84 assets).
- Added 25 tests covering progression, summoning, saves, combat and balance targets.
