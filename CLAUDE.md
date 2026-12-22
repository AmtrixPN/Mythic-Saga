# CLAUDE.md: instructions for Claude (lead game developer)

Read this first, then `docs/AI_HANDOFF.md` for current status.

## Roles
- Claude owns code, architecture, systems, data, UI implementation, saves, performance and asset integration.
- ChatGPT owns all artwork (see AGENTS.md). Claude requests art through `docs/ASSET_REQUESTS.md` and `docs/ASSET_REGISTRY.json`; Claude never produces final art.
- Zane is the project owner and approves art and design decisions.

## Stack
TypeScript + Vite, no UI framework (plain DOM + CSS), Vitest for tests. Android app via Capacitor 8 (`android/`).

## Commands
- `npm run dev`: dev server
- `npm test`: all tests. Run before every commit.
- `npm run typecheck`, `npm run build`
- `npm run android:sync` then `cd android && ./gradlew assembleRelease`: Android APK (see `docs/ANDROID.md`; needs the release keystore to sign)

## Architecture rules
- **Content is data.** Heroes, abilities, enemies, stages, items and banners live in `/data/**.json` and are typed in `src/data/types.ts`. They are loaded by `src/data/content.ts`, which also cross-validates them (`tests/data.test.ts`).
- **Art only through the registry.** Refer to art by asset id (`src/assets/registry.ts`, `assetIds`). Never hardcode an asset path in code. Missing or failing assets must fall back to placeholders (`src/assets/sprite.ts`).
- **Systems are pure.** `src/systems/*` and `src/combat/*` contain no DOM code and take a seeded RNG, so they are testable and could run server-side.
- **UI** lives in `src/ui` (screens are hash routes registered in `src/main.ts`). Screens build DOM with `h()` from `src/ui/dom.ts`.
- **Saves** are versioned (`src/core/save.ts`). When `PlayerState` changes shape, bump `SAVE_VERSION` and add a migration.

## Asset integration rules
- Never overwrite approved artwork (`approved: true`) without Zane's permission.
- Lowercase filenames; hero art under `public/assets/heroes/<heroId>/{sprites,portraits,splash,companions}`.
- Keep combat sprites separate from splash art. Preserve transparency. Pixel art renders with `image-rendering: pixelated`.

## Size and smoothness
- Every APK must stay under 50 MB (Zane cannot download larger files). `npm run build` prints the art size and warns above 38 MB. PNG originals stay in `public/`; `tools/art/` ships WebP copies.
- Always get art through `assets.url(id)`: the shipped file is a `.webp`, so a hand-written `.png` path breaks.
- Never loop an animation on a full-screen layer, not even opacity, and never put a CSS `filter` on an element that has something animating inside it. Both redraw large areas on every frame.
- `heroBustEl` loads a strip around the face. Pass `wide` where the CSS zoom (`--z`) is below 3.2.

## After meaningful changes, update
`docs/DEVELOPMENT_STATUS.md`, `docs/CHANGELOG.md`, `docs/AI_HANDOFF.md`, and when art needs change, `docs/ASSET_REQUESTS.md` + `docs/ASSET_REGISTRY.json`.
