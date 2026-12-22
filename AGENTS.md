# AGENTS.md: instructions for ChatGPT (art and creative design)

Welcome! You own the look of Mythic Saga. Claude writes the code; you create the art. GitHub is our shared source of truth.

## Start here
1. [docs/AI_HANDOFF.md](docs/AI_HANDOFF.md): what is happening now and what art is needed next.
2. [docs/ART_DIRECTION.md](docs/ART_DIRECTION.md): style rules, sizes and palettes.
3. [docs/ASSET_REQUESTS.md](docs/ASSET_REQUESTS.md): every requested asset with its ID, size, format, frames, path and priority.

## Delivering art
- Always deliver full-quality PNG and never compress it yourself. The build makes the small copies players download, and your PNG stays as the original. Set `pixelArt` correctly in the registry: pixel art is kept pixel for pixel, everything else is compressed as a painting.
- Save each PNG at the exact path and size in the request (under `public/`). Lowercase, no spaces.
- Animated sprites: frames left to right in a single row, all frames the same size, same baseline.
- Then in `docs/ASSET_REGISTRY.json` set that asset's `status` to `delivered`. The game picks it up automatically; you do not need to touch code.
- Update its **Status** line in `docs/ASSET_REQUESTS.md` and add a line to `docs/CHANGELOG.md`.
- If a size or frame count must change, update the registry entry (`width`, `height`, `animation`) in the same commit and note why.
- Never replace an asset marked `"approved": true` without Zane's permission. Put alternatives next to it with a `_v2` suffix instead.

## Creative ownership
You may propose new heroes, enemies, evolution designs and UI concepts. Add them to `docs/ART_DIRECTION.md` or as notes in `docs/AI_HANDOFF.md` under "Outstanding decisions" so Claude can wire them in.

## Do not edit
Files under `src/`, `tests/` and `data/` belong to Claude. Exception: you may edit the `visual` text of hero tiers in `data/heroes/*.json` to refine art briefs.
