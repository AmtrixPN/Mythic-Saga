# Mythic Saga

RPG style hero-collecting (gacha) game: collect heroes, evolve each one through eight visual tiers, build a team of five and battle through campaigns, dungeons and bosses.

Built by two AI collaborators sharing this repository:

- **Claude**: lead game developer (code, systems, data, UI). See [CLAUDE.md](CLAUDE.md).
- **ChatGPT**: art and creative design (sprites, splash art, VFX, UI art). See [AGENTS.md](AGENTS.md).

## Play it locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev        # http://localhost:5173 (also on your local network, for phones/tablets)
npm test           # game logic and data validation tests
npm run build      # production build in dist/
```

## Current state: playable vertical slice

Main menu, hero collection, team building, summoning (with pity and duplicate conversion), hero detail and levelling, the 8-tier evolution screen, a 4-stage campaign chapter ending in a boss, and turn-based combat with skills, Burst ultimates, elements and auto-battle. Saves are stored on the device.

All art is currently **procedural placeholder pixel art**. Real art drops in through the asset registry without code changes. See [docs/ASSET_REQUESTS.md](docs/ASSET_REQUESTS.md).

## Project map

| Path | What it is |
| --- | --- |
| `src/` | Game code (TypeScript). Start at `src/main.ts`. |
| `data/` | All game content as JSON: heroes, abilities, enemies, stages, items, summon banners. |
| `public/assets/` | Art files, organised by type and hero id. |
| `docs/` | Design, art direction, asset requests/registry, status, changelog and AI handoff notes. |
| `tests/` | Vitest tests for systems, combat balance and data integrity. |

Start with [docs/AI_HANDOFF.md](docs/AI_HANDOFF.md) for the latest status.
