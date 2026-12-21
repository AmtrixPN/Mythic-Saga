# Asset requests

Requests from Claude (game development) to ChatGPT (art and creative design).
**ASSET_REGISTRY.json is the machine-readable twin of this file**: when an asset changes status, update both.

## How to deliver an asset

1. Read the request below and [ART_DIRECTION.md](ART_DIRECTION.md).
2. Export a PNG at exactly the listed size, to the listed path under `public/`.
   Lowercase filenames, no spaces. Keep transparency where requested. Never resize pixel art with smoothing: use nearest-neighbour only.
3. For animations, put frames left to right in one row, every frame the same size, character aligned on the same baseline in each frame.
   If you can only deliver fewer frames for now, deliver them and change `animation.frames` (and the PNG width) in the registry.
4. In `docs/ASSET_REGISTRY.json`, set the asset's `status` to `delivered`. The game starts using the file immediately; until then it draws a placeholder.
5. Update the **Status** line here and add a line to [CHANGELOG.md](CHANGELOG.md). Never replace an asset whose `approved` is true without Zane's permission.

Statuses: `requested` → `in_progress` → `delivered` → `approved` → `integrated` (or `rejected`, with a note).
Priority: **P0** = needed for the playable slice, **P1** = next, **P2** = nice to have.

## Batch 1: vertical slice (requested 2026-12-21)

Summary: 84 assets. P0: 25, P1: 55, P2: 4.

Suggested order: all P0 items, starting with Aurelle tier 1 (idle, portrait, splash), the logo, the forest battle background and the Moss Slime.

### Hero combat sprites

#### AR-001 · Aurelle T1 Apprentice Summoner: combat idle

- **Asset ID:** `hero.aurelle.t1.idle`
- **Path:** `public/assets/heroes/aurelle/sprites/t1_idle.png`
- **Size:** 384x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 4 frames of 96x96, 6 fps, looping
- **Priority:** P0
- **Status:** requested
- **Description:** Aurelle, tier 1 "Apprentice Summoner". Young apprentice. Messy shoulder-length blonde hair. Plain dark-teal hooded robe with simple forest-green trim, hood down. Holds a small worn brown leather summoning book against the chest. One thin, faintly glowing green chain loop around the left wrist. Simple boots. Curious, determined expression. No companions. Palette: blonde hair (#f2cf63), dark teal robe (#1d5552), forest green (#2f6b3a), antique gold accents (#c9a54a), glowing chain/magic green (#7dffb0). Full-body combat sprite, 3/4 view FACING RIGHT, feet on the bottom row, gentle breathing/robe-sway idle loop. Companions are NOT drawn in this sheet (they are separate sprites).

#### AR-002 · Aurelle T1 Apprentice Summoner: combat attack

- **Asset ID:** `hero.aurelle.t1.attack`
- **Path:** `public/assets/heroes/aurelle/sprites/t1_attack.png`
- **Size:** 576x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 6 frames of 96x96, 12 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 1 "Apprentice Summoner". Young apprentice. Messy shoulder-length blonde hair. Plain dark-teal hooded robe with simple forest-green trim, hood down. Holds a small worn brown leather summoning book against the chest. One thin, faintly glowing green chain loop around the left wrist. Simple boots. Curious, determined expression. No companions. Palette: blonde hair (#f2cf63), dark teal robe (#1d5552), forest green (#2f6b3a), antique gold accents (#c9a54a), glowing chain/magic green (#7dffb0). Same sprite as the idle sheet. Attack: wind-up, raise the book, chain lashes forward to the right, recover to idle pose on the final frame.

#### AR-005 · Aurelle T2 Chainbound Novice: combat idle

- **Asset ID:** `hero.aurelle.t2.idle`
- **Path:** `public/assets/heroes/aurelle/sprites/t2_idle.png`
- **Size:** 384x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 4 frames of 96x96, 6 fps, looping
- **Priority:** P0
- **Status:** requested
- **Description:** Aurelle, tier 2 "Chainbound Novice". Same apprentice, slightly more confident. Hood up with forest-green lining. Book now has brass corner clasps and a faint green rune on the cover. Two short spectral chains orbit the book. A leather satchel strap across the chest. Palette: blonde hair (#f2cf63), dark teal robe (#1d5552), forest green (#2f6b3a), antique gold accents (#c9a54a), glowing chain/magic green (#7dffb0). Full-body combat sprite, 3/4 view FACING RIGHT, feet on the bottom row, gentle breathing/robe-sway idle loop. Companions are NOT drawn in this sheet (they are separate sprites).

#### AR-006 · Aurelle T2 Chainbound Novice: combat attack

- **Asset ID:** `hero.aurelle.t2.attack`
- **Path:** `public/assets/heroes/aurelle/sprites/t2_attack.png`
- **Size:** 576x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 6 frames of 96x96, 12 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 2 "Chainbound Novice". Same apprentice, slightly more confident. Hood up with forest-green lining. Book now has brass corner clasps and a faint green rune on the cover. Two short spectral chains orbit the book. A leather satchel strap across the chest. Palette: blonde hair (#f2cf63), dark teal robe (#1d5552), forest green (#2f6b3a), antique gold accents (#c9a54a), glowing chain/magic green (#7dffb0). Same sprite as the idle sheet. Attack: wind-up, raise the book, chain lashes forward to the right, recover to idle pose on the final frame.

#### AR-009 · Aurelle T3 Grimoire Adept: combat idle

- **Asset ID:** `hero.aurelle.t3.idle`
- **Path:** `public/assets/heroes/aurelle/sprites/t3_idle.png`
- **Size:** 384x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 4 frames of 96x96, 6 fps, looping
- **Priority:** P0
- **Status:** requested
- **Description:** Aurelle, tier 3 "Grimoire Adept". Layered teal robe with a short forest-green mantle, rune-stitched hem glowing softly. Larger tome with a glowing green sigil, held open in one hand. Glowing chains wrap both forearms. Small gold clasp at the collar. Palette: blonde hair (#f2cf63), dark teal robe (#1d5552), forest green (#2f6b3a), antique gold accents (#c9a54a), glowing chain/magic green (#7dffb0). Full-body combat sprite, 3/4 view FACING RIGHT, feet on the bottom row, gentle breathing/robe-sway idle loop. Companions are NOT drawn in this sheet (they are separate sprites).

#### AR-010 · Aurelle T3 Grimoire Adept: combat attack

- **Asset ID:** `hero.aurelle.t3.attack`
- **Path:** `public/assets/heroes/aurelle/sprites/t3_attack.png`
- **Size:** 576x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 6 frames of 96x96, 12 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 3 "Grimoire Adept". Layered teal robe with a short forest-green mantle, rune-stitched hem glowing softly. Larger tome with a glowing green sigil, held open in one hand. Glowing chains wrap both forearms. Small gold clasp at the collar. Palette: blonde hair (#f2cf63), dark teal robe (#1d5552), forest green (#2f6b3a), antique gold accents (#c9a54a), glowing chain/magic green (#7dffb0). Same sprite as the idle sheet. Attack: wind-up, raise the book, chain lashes forward to the right, recover to idle pose on the final frame.

#### AR-013 · Aurelle T4 Verdant Binder: combat idle

- **Asset ID:** `hero.aurelle.t4.idle`
- **Path:** `public/assets/heroes/aurelle/sprites/t4_idle.png`
- **Size:** 384x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 4 frames of 96x96, 6 fps, looping
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 4 "Verdant Binder". Longer flowing robes with leather belts hung with chain links. The tome floats open beside the hand, pages fluttering. Two glowing chains extend from the sleeves like whips. Hair longer, tied back loosely. Leaf-shaped gold accents. Palette: blonde hair (#f2cf63), dark teal robe (#1d5552), forest green (#2f6b3a), antique gold accents (#c9a54a), glowing chain/magic green (#7dffb0). Full-body combat sprite, 3/4 view FACING RIGHT, feet on the bottom row, gentle breathing/robe-sway idle loop. Companions are NOT drawn in this sheet (they are separate sprites).

#### AR-014 · Aurelle T4 Verdant Binder: combat attack

- **Asset ID:** `hero.aurelle.t4.attack`
- **Path:** `public/assets/heroes/aurelle/sprites/t4_attack.png`
- **Size:** 576x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 6 frames of 96x96, 12 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 4 "Verdant Binder". Longer flowing robes with leather belts hung with chain links. The tome floats open beside the hand, pages fluttering. Two glowing chains extend from the sleeves like whips. Hair longer, tied back loosely. Leaf-shaped gold accents. Palette: blonde hair (#f2cf63), dark teal robe (#1d5552), forest green (#2f6b3a), antique gold accents (#c9a54a), glowing chain/magic green (#7dffb0). Same sprite as the idle sheet. Attack: wind-up, raise the book, chain lashes forward to the right, recover to idle pose on the final frame.

#### AR-017 · Aurelle T5 Warden of Chains: combat idle

- **Asset ID:** `hero.aurelle.t5.idle`
- **Path:** `public/assets/heroes/aurelle/sprites/t5_idle.png`
- **Size:** 384x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 4 frames of 96x96, 6 fps, looping
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 5 "Warden of Chains". Ornate dark-teal robe with gold filigree, forest-green shoulder mantle and high collar. Many glowing chains circle the body in rings. Ancient tome with metal-capped corners and a lock. Faint green spirit outlines of a wolf and a stag drift behind (ghostly, not solid). Palette: blonde hair (#f2cf63), dark teal robe (#1d5552), forest green (#2f6b3a), antique gold accents (#c9a54a), glowing chain/magic green (#7dffb0). Full-body combat sprite, 3/4 view FACING RIGHT, feet on the bottom row, gentle breathing/robe-sway idle loop. Companions are NOT drawn in this sheet (they are separate sprites).

#### AR-018 · Aurelle T5 Warden of Chains: combat attack

- **Asset ID:** `hero.aurelle.t5.attack`
- **Path:** `public/assets/heroes/aurelle/sprites/t5_attack.png`
- **Size:** 576x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 6 frames of 96x96, 12 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 5 "Warden of Chains". Ornate dark-teal robe with gold filigree, forest-green shoulder mantle and high collar. Many glowing chains circle the body in rings. Ancient tome with metal-capped corners and a lock. Faint green spirit outlines of a wolf and a stag drift behind (ghostly, not solid). Palette: blonde hair (#f2cf63), dark teal robe (#1d5552), forest green (#2f6b3a), antique gold accents (#c9a54a), glowing chain/magic green (#7dffb0). Same sprite as the idle sheet. Attack: wind-up, raise the book, chain lashes forward to the right, recover to idle pose on the final frame.

#### AR-021 · Aurelle T6 Twin-Pact Summoner: combat idle

- **Asset ID:** `hero.aurelle.t6.idle`
- **Path:** `public/assets/heroes/aurelle/sprites/t6_idle.png`
- **Size:** 512x128 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 4 frames of 128x128, 6 fps, looping
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 6 "Twin-Pact Summoner". Twin-Pact Summoner. Regal teal and forest-green robes with a long split tail, gold chain ornaments. Grimoire chained to the wrist. FIRST COMPANION Thornfang, a solid spirit wolf of moss and briar with a glowing chain collar, stands at the hero's side. The stag Bramblehorn appears only as a faint silhouette. Palette: blonde hair (#f2cf63), dark teal robe (#1d5552), forest green (#2f6b3a), antique gold accents (#c9a54a), glowing chain/magic green (#7dffb0). Full-body combat sprite, 3/4 view FACING RIGHT, feet on the bottom row, gentle breathing/robe-sway idle loop. Companions are NOT drawn in this sheet (they are separate sprites).

#### AR-022 · Aurelle T6 Twin-Pact Summoner: combat attack

- **Asset ID:** `hero.aurelle.t6.attack`
- **Path:** `public/assets/heroes/aurelle/sprites/t6_attack.png`
- **Size:** 768x128 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 6 frames of 128x128, 12 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 6 "Twin-Pact Summoner". Twin-Pact Summoner. Regal teal and forest-green robes with a long split tail, gold chain ornaments. Grimoire chained to the wrist. FIRST COMPANION Thornfang, a solid spirit wolf of moss and briar with a glowing chain collar, stands at the hero's side. The stag Bramblehorn appears only as a faint silhouette. Palette: blonde hair (#f2cf63), dark teal robe (#1d5552), forest green (#2f6b3a), antique gold accents (#c9a54a), glowing chain/magic green (#7dffb0). Same sprite as the idle sheet. Attack: wind-up, raise the book, chain lashes forward to the right, recover to idle pose on the final frame.

#### AR-025 · Aurelle T7 Archsummoner: combat idle

- **Asset ID:** `hero.aurelle.t7.idle`
- **Path:** `public/assets/heroes/aurelle/sprites/t7_idle.png`
- **Size:** 512x128 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 4 frames of 128x128, 6 fps, looping
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 7 "Archsummoner". Archsummoner. Grand robes with layered mantles, gold-trimmed hood with a leaf circlet. Floating grimoire larger than a shield, wrapped in radiant chains. BOTH COMPANIONS fully manifest: Thornfang the moss wolf and Bramblehorn the stone stag with vine-wreathed antlers. Palette: blonde hair (#f2cf63), dark teal robe (#1d5552), forest green (#2f6b3a), antique gold accents (#c9a54a), glowing chain/magic green (#7dffb0). Full-body combat sprite, 3/4 view FACING RIGHT, feet on the bottom row, gentle breathing/robe-sway idle loop. Companions are NOT drawn in this sheet (they are separate sprites).

#### AR-026 · Aurelle T7 Archsummoner: combat attack

- **Asset ID:** `hero.aurelle.t7.attack`
- **Path:** `public/assets/heroes/aurelle/sprites/t7_attack.png`
- **Size:** 768x128 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 6 frames of 128x128, 12 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 7 "Archsummoner". Archsummoner. Grand robes with layered mantles, gold-trimmed hood with a leaf circlet. Floating grimoire larger than a shield, wrapped in radiant chains. BOTH COMPANIONS fully manifest: Thornfang the moss wolf and Bramblehorn the stone stag with vine-wreathed antlers. Palette: blonde hair (#f2cf63), dark teal robe (#1d5552), forest green (#2f6b3a), antique gold accents (#c9a54a), glowing chain/magic green (#7dffb0). Same sprite as the idle sheet. Attack: wind-up, raise the book, chain lashes forward to the right, recover to idle pose on the final frame.

#### AR-029 · Aurelle T8 Sovereign of the Eternal Grimoire: combat idle

- **Asset ID:** `hero.aurelle.t8.idle`
- **Path:** `public/assets/heroes/aurelle/sprites/t8_idle.png`
- **Size:** 512x128 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 4 frames of 128x128, 6 fps, looping
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 8 "Sovereign of the Eternal Grimoire". Sovereign of the Eternal Grimoire. Ultimate form: flowing teal, emerald and gold robes that dissolve into leaves and light at the edges, hood crowned by a halo of floating gold chain links and runes. The ancient grimoire hovers open, pages radiating green light, bound by chains that spiral into the sky. Ascended Thornfang (larger, crystal-thorned) and ascended Bramblehorn (antlers of living gold-green crystal) flank the hero. Powerful, serene expression. Palette: blonde hair (#f2cf63), dark teal robe (#1d5552), forest green (#2f6b3a), antique gold accents (#c9a54a), glowing chain/magic green (#7dffb0). Full-body combat sprite, 3/4 view FACING RIGHT, feet on the bottom row, gentle breathing/robe-sway idle loop. Companions are NOT drawn in this sheet (they are separate sprites).

#### AR-030 · Aurelle T8 Sovereign of the Eternal Grimoire: combat attack

- **Asset ID:** `hero.aurelle.t8.attack`
- **Path:** `public/assets/heroes/aurelle/sprites/t8_attack.png`
- **Size:** 768x128 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 6 frames of 128x128, 12 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 8 "Sovereign of the Eternal Grimoire". Sovereign of the Eternal Grimoire. Ultimate form: flowing teal, emerald and gold robes that dissolve into leaves and light at the edges, hood crowned by a halo of floating gold chain links and runes. The ancient grimoire hovers open, pages radiating green light, bound by chains that spiral into the sky. Ascended Thornfang (larger, crystal-thorned) and ascended Bramblehorn (antlers of living gold-green crystal) flank the hero. Powerful, serene expression. Palette: blonde hair (#f2cf63), dark teal robe (#1d5552), forest green (#2f6b3a), antique gold accents (#c9a54a), glowing chain/magic green (#7dffb0). Same sprite as the idle sheet. Attack: wind-up, raise the book, chain lashes forward to the right, recover to idle pose on the final frame.

### Companion sprites

#### AR-033 · Thornfang (Aurelle companion): combat idle

- **Asset ID:** `hero.aurelle.companion.thornfang.idle`
- **Path:** `public/assets/heroes/aurelle/companions/thornfang_idle.png`
- **Size:** 384x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 4 frames of 96x64, 6 fps, looping
- **Priority:** P1
- **Status:** requested
- **Description:** A spirit wolf woven from moss, bark and briar, with glowing green eyes and a chain collar. Spirit wolf companion that stands in front of Aurelle in battle from tier 6. Side view FACING RIGHT, idle loop with flickering green spirit glow. Mossy green, bark brown, briar thorns, glowing #7dffb0 eyes and chain collar.

#### AR-034 · Bramblehorn (Aurelle companion): combat idle

- **Asset ID:** `hero.aurelle.companion.bramblehorn.idle`
- **Path:** `public/assets/heroes/aurelle/companions/bramblehorn_idle.png`
- **Size:** 448x112 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 4 frames of 112x112, 5 fps, looping
- **Priority:** P1
- **Status:** requested
- **Description:** A towering stag spirit of mossy stone and antlers wreathed in vines and floating chain links. Stag spirit companion that stands behind Aurelle in battle from tier 7. Side view FACING RIGHT, slow idle loop, floating chain links orbit the antlers.

### Hero portraits

#### AR-003 · Aurelle T1 Apprentice Summoner: portrait icon

- **Asset ID:** `hero.aurelle.t1.portrait`
- **Path:** `public/assets/heroes/aurelle/portraits/t1.png`
- **Size:** 96x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** requested
- **Description:** Aurelle, tier 1 "Apprentice Summoner". Young apprentice. Messy shoulder-length blonde hair. Plain dark-teal hooded robe with simple forest-green trim, hood down. Holds a small worn brown leather summoning book against the chest. One thin, faintly glowing green chain loop around the left wrist. Simple boots. Curious, determined expression. No companions. Palette: blonde hair (#f2cf63), dark teal robe (#1d5552), forest green (#2f6b3a), antique gold accents (#c9a54a), glowing chain/magic green (#7dffb0). Head-and-shoulders pixel-art portrait for hero lists and battle cards, facing slightly right. Transparent background, no frame (the UI draws the frame).

#### AR-007 · Aurelle T2 Chainbound Novice: portrait icon

- **Asset ID:** `hero.aurelle.t2.portrait`
- **Path:** `public/assets/heroes/aurelle/portraits/t2.png`
- **Size:** 96x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** requested
- **Description:** Aurelle, tier 2 "Chainbound Novice". Same apprentice, slightly more confident. Hood up with forest-green lining. Book now has brass corner clasps and a faint green rune on the cover. Two short spectral chains orbit the book. A leather satchel strap across the chest. Palette: blonde hair (#f2cf63), dark teal robe (#1d5552), forest green (#2f6b3a), antique gold accents (#c9a54a), glowing chain/magic green (#7dffb0). Head-and-shoulders pixel-art portrait for hero lists and battle cards, facing slightly right. Transparent background, no frame (the UI draws the frame).

#### AR-011 · Aurelle T3 Grimoire Adept: portrait icon

- **Asset ID:** `hero.aurelle.t3.portrait`
- **Path:** `public/assets/heroes/aurelle/portraits/t3.png`
- **Size:** 96x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** requested
- **Description:** Aurelle, tier 3 "Grimoire Adept". Layered teal robe with a short forest-green mantle, rune-stitched hem glowing softly. Larger tome with a glowing green sigil, held open in one hand. Glowing chains wrap both forearms. Small gold clasp at the collar. Palette: blonde hair (#f2cf63), dark teal robe (#1d5552), forest green (#2f6b3a), antique gold accents (#c9a54a), glowing chain/magic green (#7dffb0). Head-and-shoulders pixel-art portrait for hero lists and battle cards, facing slightly right. Transparent background, no frame (the UI draws the frame).

#### AR-015 · Aurelle T4 Verdant Binder: portrait icon

- **Asset ID:** `hero.aurelle.t4.portrait`
- **Path:** `public/assets/heroes/aurelle/portraits/t4.png`
- **Size:** 96x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 4 "Verdant Binder". Longer flowing robes with leather belts hung with chain links. The tome floats open beside the hand, pages fluttering. Two glowing chains extend from the sleeves like whips. Hair longer, tied back loosely. Leaf-shaped gold accents. Palette: blonde hair (#f2cf63), dark teal robe (#1d5552), forest green (#2f6b3a), antique gold accents (#c9a54a), glowing chain/magic green (#7dffb0). Head-and-shoulders pixel-art portrait for hero lists and battle cards, facing slightly right. Transparent background, no frame (the UI draws the frame).

#### AR-019 · Aurelle T5 Warden of Chains: portrait icon

- **Asset ID:** `hero.aurelle.t5.portrait`
- **Path:** `public/assets/heroes/aurelle/portraits/t5.png`
- **Size:** 96x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 5 "Warden of Chains". Ornate dark-teal robe with gold filigree, forest-green shoulder mantle and high collar. Many glowing chains circle the body in rings. Ancient tome with metal-capped corners and a lock. Faint green spirit outlines of a wolf and a stag drift behind (ghostly, not solid). Palette: blonde hair (#f2cf63), dark teal robe (#1d5552), forest green (#2f6b3a), antique gold accents (#c9a54a), glowing chain/magic green (#7dffb0). Head-and-shoulders pixel-art portrait for hero lists and battle cards, facing slightly right. Transparent background, no frame (the UI draws the frame).

#### AR-023 · Aurelle T6 Twin-Pact Summoner: portrait icon

- **Asset ID:** `hero.aurelle.t6.portrait`
- **Path:** `public/assets/heroes/aurelle/portraits/t6.png`
- **Size:** 96x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 6 "Twin-Pact Summoner". Twin-Pact Summoner. Regal teal and forest-green robes with a long split tail, gold chain ornaments. Grimoire chained to the wrist. FIRST COMPANION Thornfang, a solid spirit wolf of moss and briar with a glowing chain collar, stands at the hero's side. The stag Bramblehorn appears only as a faint silhouette. Palette: blonde hair (#f2cf63), dark teal robe (#1d5552), forest green (#2f6b3a), antique gold accents (#c9a54a), glowing chain/magic green (#7dffb0). Head-and-shoulders pixel-art portrait for hero lists and battle cards, facing slightly right. Transparent background, no frame (the UI draws the frame).

#### AR-027 · Aurelle T7 Archsummoner: portrait icon

- **Asset ID:** `hero.aurelle.t7.portrait`
- **Path:** `public/assets/heroes/aurelle/portraits/t7.png`
- **Size:** 96x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 7 "Archsummoner". Archsummoner. Grand robes with layered mantles, gold-trimmed hood with a leaf circlet. Floating grimoire larger than a shield, wrapped in radiant chains. BOTH COMPANIONS fully manifest: Thornfang the moss wolf and Bramblehorn the stone stag with vine-wreathed antlers. Palette: blonde hair (#f2cf63), dark teal robe (#1d5552), forest green (#2f6b3a), antique gold accents (#c9a54a), glowing chain/magic green (#7dffb0). Head-and-shoulders pixel-art portrait for hero lists and battle cards, facing slightly right. Transparent background, no frame (the UI draws the frame).

#### AR-031 · Aurelle T8 Sovereign of the Eternal Grimoire: portrait icon

- **Asset ID:** `hero.aurelle.t8.portrait`
- **Path:** `public/assets/heroes/aurelle/portraits/t8.png`
- **Size:** 96x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 8 "Sovereign of the Eternal Grimoire". Sovereign of the Eternal Grimoire. Ultimate form: flowing teal, emerald and gold robes that dissolve into leaves and light at the edges, hood crowned by a halo of floating gold chain links and runes. The ancient grimoire hovers open, pages radiating green light, bound by chains that spiral into the sky. Ascended Thornfang (larger, crystal-thorned) and ascended Bramblehorn (antlers of living gold-green crystal) flank the hero. Powerful, serene expression. Palette: blonde hair (#f2cf63), dark teal robe (#1d5552), forest green (#2f6b3a), antique gold accents (#c9a54a), glowing chain/magic green (#7dffb0). Head-and-shoulders pixel-art portrait for hero lists and battle cards, facing slightly right. Transparent background, no frame (the UI draws the frame).

### Hero splash art

#### AR-004 · Aurelle T1 Apprentice Summoner: splash art

- **Asset ID:** `hero.aurelle.t1.splash`
- **Path:** `public/assets/heroes/aurelle/splash/t1.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, high-detail illustration
- **Animation:** Static image
- **Priority:** P0
- **Status:** requested
- **Description:** Aurelle, tier 1 "Apprentice Summoner". Young apprentice. Messy shoulder-length blonde hair. Plain dark-teal hooded robe with simple forest-green trim, hood down. Holds a small worn brown leather summoning book against the chest. One thin, faintly glowing green chain loop around the left wrist. Simple boots. Curious, determined expression. No companions. Palette: blonde hair (#f2cf63), dark teal robe (#1d5552), forest green (#2f6b3a), antique gold accents (#c9a54a), glowing chain/magic green (#7dffb0). High-detail full-body splash illustration for the hero detail, summon reveal and evolution screens. Dynamic pose, magic effects allowed, transparent background. Tiers 6-8 include the active companion(s) in the splash.

#### AR-008 · Aurelle T2 Chainbound Novice: splash art

- **Asset ID:** `hero.aurelle.t2.splash`
- **Path:** `public/assets/heroes/aurelle/splash/t2.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, high-detail illustration
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 2 "Chainbound Novice". Same apprentice, slightly more confident. Hood up with forest-green lining. Book now has brass corner clasps and a faint green rune on the cover. Two short spectral chains orbit the book. A leather satchel strap across the chest. Palette: blonde hair (#f2cf63), dark teal robe (#1d5552), forest green (#2f6b3a), antique gold accents (#c9a54a), glowing chain/magic green (#7dffb0). High-detail full-body splash illustration for the hero detail, summon reveal and evolution screens. Dynamic pose, magic effects allowed, transparent background. Tiers 6-8 include the active companion(s) in the splash.

#### AR-012 · Aurelle T3 Grimoire Adept: splash art

- **Asset ID:** `hero.aurelle.t3.splash`
- **Path:** `public/assets/heroes/aurelle/splash/t3.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, high-detail illustration
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 3 "Grimoire Adept". Layered teal robe with a short forest-green mantle, rune-stitched hem glowing softly. Larger tome with a glowing green sigil, held open in one hand. Glowing chains wrap both forearms. Small gold clasp at the collar. Palette: blonde hair (#f2cf63), dark teal robe (#1d5552), forest green (#2f6b3a), antique gold accents (#c9a54a), glowing chain/magic green (#7dffb0). High-detail full-body splash illustration for the hero detail, summon reveal and evolution screens. Dynamic pose, magic effects allowed, transparent background. Tiers 6-8 include the active companion(s) in the splash.

#### AR-016 · Aurelle T4 Verdant Binder: splash art

- **Asset ID:** `hero.aurelle.t4.splash`
- **Path:** `public/assets/heroes/aurelle/splash/t4.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, high-detail illustration
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 4 "Verdant Binder". Longer flowing robes with leather belts hung with chain links. The tome floats open beside the hand, pages fluttering. Two glowing chains extend from the sleeves like whips. Hair longer, tied back loosely. Leaf-shaped gold accents. Palette: blonde hair (#f2cf63), dark teal robe (#1d5552), forest green (#2f6b3a), antique gold accents (#c9a54a), glowing chain/magic green (#7dffb0). High-detail full-body splash illustration for the hero detail, summon reveal and evolution screens. Dynamic pose, magic effects allowed, transparent background. Tiers 6-8 include the active companion(s) in the splash.

#### AR-020 · Aurelle T5 Warden of Chains: splash art

- **Asset ID:** `hero.aurelle.t5.splash`
- **Path:** `public/assets/heroes/aurelle/splash/t5.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, high-detail illustration
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 5 "Warden of Chains". Ornate dark-teal robe with gold filigree, forest-green shoulder mantle and high collar. Many glowing chains circle the body in rings. Ancient tome with metal-capped corners and a lock. Faint green spirit outlines of a wolf and a stag drift behind (ghostly, not solid). Palette: blonde hair (#f2cf63), dark teal robe (#1d5552), forest green (#2f6b3a), antique gold accents (#c9a54a), glowing chain/magic green (#7dffb0). High-detail full-body splash illustration for the hero detail, summon reveal and evolution screens. Dynamic pose, magic effects allowed, transparent background. Tiers 6-8 include the active companion(s) in the splash.

#### AR-024 · Aurelle T6 Twin-Pact Summoner: splash art

- **Asset ID:** `hero.aurelle.t6.splash`
- **Path:** `public/assets/heroes/aurelle/splash/t6.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, high-detail illustration
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 6 "Twin-Pact Summoner". Twin-Pact Summoner. Regal teal and forest-green robes with a long split tail, gold chain ornaments. Grimoire chained to the wrist. FIRST COMPANION Thornfang, a solid spirit wolf of moss and briar with a glowing chain collar, stands at the hero's side. The stag Bramblehorn appears only as a faint silhouette. Palette: blonde hair (#f2cf63), dark teal robe (#1d5552), forest green (#2f6b3a), antique gold accents (#c9a54a), glowing chain/magic green (#7dffb0). High-detail full-body splash illustration for the hero detail, summon reveal and evolution screens. Dynamic pose, magic effects allowed, transparent background. Tiers 6-8 include the active companion(s) in the splash.

#### AR-028 · Aurelle T7 Archsummoner: splash art

- **Asset ID:** `hero.aurelle.t7.splash`
- **Path:** `public/assets/heroes/aurelle/splash/t7.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, high-detail illustration
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 7 "Archsummoner". Archsummoner. Grand robes with layered mantles, gold-trimmed hood with a leaf circlet. Floating grimoire larger than a shield, wrapped in radiant chains. BOTH COMPANIONS fully manifest: Thornfang the moss wolf and Bramblehorn the stone stag with vine-wreathed antlers. Palette: blonde hair (#f2cf63), dark teal robe (#1d5552), forest green (#2f6b3a), antique gold accents (#c9a54a), glowing chain/magic green (#7dffb0). High-detail full-body splash illustration for the hero detail, summon reveal and evolution screens. Dynamic pose, magic effects allowed, transparent background. Tiers 6-8 include the active companion(s) in the splash.

#### AR-032 · Aurelle T8 Sovereign of the Eternal Grimoire: splash art

- **Asset ID:** `hero.aurelle.t8.splash`
- **Path:** `public/assets/heroes/aurelle/splash/t8.png`
- **Size:** 1024x1536 px
- **Format:** PNG, transparent background, high-detail illustration
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Aurelle, tier 8 "Sovereign of the Eternal Grimoire". Sovereign of the Eternal Grimoire. Ultimate form: flowing teal, emerald and gold robes that dissolve into leaves and light at the edges, hood crowned by a halo of floating gold chain links and runes. The ancient grimoire hovers open, pages radiating green light, bound by chains that spiral into the sky. Ascended Thornfang (larger, crystal-thorned) and ascended Bramblehorn (antlers of living gold-green crystal) flank the hero. Powerful, serene expression. Palette: blonde hair (#f2cf63), dark teal robe (#1d5552), forest green (#2f6b3a), antique gold accents (#c9a54a), glowing chain/magic green (#7dffb0). High-detail full-body splash illustration for the hero detail, summon reveal and evolution screens. Dynamic pose, magic effects allowed, transparent background. Tiers 6-8 include the active companion(s) in the splash.

### Enemy sprites

#### AR-035 · Moss Slime: combat idle

- **Asset ID:** `enemy.moss_slime.idle`
- **Path:** `public/assets/enemies/moss_slime/idle.png`
- **Size:** 384x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 4 frames of 96x96, 6 fps, looping
- **Priority:** P0
- **Status:** requested
- **Description:** A wobbling green slime covered in moss and tiny mushrooms. Earth element. Combat sprite FACING LEFT (enemies stand on the right of the battlefield). Idle loop. Main colours #5f9d3c, #2f5a24, accent #d9e66b.

#### AR-036 · Ember Imp: combat idle

- **Asset ID:** `enemy.ember_imp.idle`
- **Path:** `public/assets/enemies/ember_imp/idle.png`
- **Size:** 384x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 4 frames of 96x96, 6 fps, looping
- **Priority:** P0
- **Status:** requested
- **Description:** A small horned imp with a burning tail and a mischievous grin. Fire element. Combat sprite FACING LEFT (enemies stand on the right of the battlefield). Idle loop. Main colours #c0442a, #5a1d14, accent #ffb347.

#### AR-037 · Brook Crab: combat idle

- **Asset ID:** `enemy.brook_crab.idle`
- **Path:** `public/assets/enemies/brook_crab/idle.png`
- **Size:** 384x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 4 frames of 96x96, 6 fps, looping
- **Priority:** P0
- **Status:** requested
- **Description:** A river crab with a mossy blue shell and oversized claws. Water element. Combat sprite FACING LEFT (enemies stand on the right of the battlefield). Idle loop. Main colours #3d7fb6, #1f3e63, accent #a5e4ff.

#### AR-038 · Storm Wisp: combat idle

- **Asset ID:** `enemy.storm_wisp.idle`
- **Path:** `public/assets/enemies/storm_wisp/idle.png`
- **Size:** 384x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 4 frames of 96x96, 6 fps, looping
- **Priority:** P0
- **Status:** requested
- **Description:** A crackling yellow orb of living lightning with a tiny face. Thunder element. Combat sprite FACING LEFT (enemies stand on the right of the battlefield). Idle loop. Main colours #e8d24a, #6b5bbf, accent #ffffff.

#### AR-039 · Grave Thrall: combat idle

- **Asset ID:** `enemy.grave_thrall.idle`
- **Path:** `public/assets/enemies/grave_thrall/idle.png`
- **Size:** 384x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 4 frames of 96x96, 6 fps, looping
- **Priority:** P0
- **Status:** requested
- **Description:** A hunched skeletal servant wrapped in tattered violet cloth. Dark element. Combat sprite FACING LEFT (enemies stand on the right of the battlefield). Idle loop. Main colours #4a3a5e, #1e1828, accent #b07cff.

### Boss sprites

#### AR-040 · Cindermaw, the Ashen Drake: combat idle

- **Asset ID:** `enemy.cindermaw.idle`
- **Path:** `public/assets/bosses/cindermaw/idle.png`
- **Size:** 768x192 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 4 frames of 192x192, 6 fps, looping
- **Priority:** P0
- **Status:** requested
- **Description:** A hulking wingless drake of cracked obsidian scales with magma glowing between them, horns like a broken crown and a jaw full of embers. Fire element. Combat sprite FACING LEFT (enemies stand on the right of the battlefield). Idle loop. Main colours #3a2a2a, #1a1212, accent #ff6a1f. Chapter 1 boss: should feel big and threatening, fills most of the frame.

#### AR-041 · Cindermaw, the Ashen Drake: combat attack

- **Asset ID:** `enemy.cindermaw.attack`
- **Path:** `public/assets/bosses/cindermaw/attack.png`
- **Size:** 1152x192 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 6 frames of 192x192, 10 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Attack animation for Cindermaw, the Ashen Drake: rears back, lunges left with claws/jaws, embers fly. Same framing as the idle sheet.

### Backgrounds

#### AR-042 · Main menu background

- **Asset ID:** `bg.main_menu`
- **Path:** `public/assets/backgrounds/main_menu.png`
- **Size:** 640x360 px
- **Format:** PNG, opaque, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** requested
- **Description:** A vast ancient library overgrown by a forest at twilight: towering shelves, roots, floating glowing pages and chains, a distant tower. Calm, magical, premium fantasy mood. Space at the top for the logo. Pixel-art background, 640x360, opaque. Keep the important content inside the centre 360x360 so it can be cropped for portrait phones. Leave the lower third fairly flat and readable: units stand there.

#### AR-043 · Summon altar background

- **Asset ID:** `bg.summon_altar`
- **Path:** `public/assets/backgrounds/summon_altar.png`
- **Size:** 640x360 px
- **Format:** PNG, opaque, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** requested
- **Description:** A circular stone summoning altar inside a ruined temple, rune circle on the floor glowing teal-gold, pillars wrapped in chains, starry sky through a broken dome. Pixel-art background, 640x360, opaque. Keep the important content inside the centre 360x360 so it can be cropped for portrait phones. Leave the lower third fairly flat and readable: units stand there.

#### AR-044 · Battle background: Whispering Wilds forest

- **Asset ID:** `bg.battle.forest`
- **Path:** `public/assets/backgrounds/battle_forest.png`
- **Size:** 640x360 px
- **Format:** PNG, opaque, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** requested
- **Description:** Mossy forest trail with giant roots, mushrooms, soft god-rays, a ruined stone archway. Used by stages 1-1 and 1-3. Pixel-art background, 640x360, opaque. Keep the important content inside the centre 360x360 so it can be cropped for portrait phones. Leave the lower third fairly flat and readable: units stand there.

#### AR-045 · Battle background: Brookside Ruins

- **Asset ID:** `bg.battle.ruins`
- **Path:** `public/assets/backgrounds/battle_ruins.png`
- **Size:** 640x360 px
- **Format:** PNG, opaque, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** A shallow brook running through broken pillars and an old stone bridge, reeds, a waterfall in the distance. Used by stage 1-2. Pixel-art background, 640x360, opaque. Keep the important content inside the centre 360x360 so it can be cropped for portrait phones. Leave the lower third fairly flat and readable: units stand there.

#### AR-046 · Battle background: Ashen Hollow (boss)

- **Asset ID:** `bg.battle.boss`
- **Path:** `public/assets/backgrounds/battle_boss.png`
- **Size:** 640x360 px
- **Format:** PNG, opaque, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** A scorched hollow of black ash and cracked earth with glowing magma veins, burnt trees and a sealed library gate in the back. Used by the chapter 1 boss. Pixel-art background, 640x360, opaque. Keep the important content inside the centre 360x360 so it can be cropped for portrait phones. Leave the lower third fairly flat and readable: units stand there.

### UI

#### AR-047 · Mythic Saga logo

- **Asset ID:** `ui.logo`
- **Path:** `public/assets/ui/logo.png`
- **Size:** 1024x384 px
- **Format:** PNG, transparent background, high-detail illustration
- **Animation:** Static image
- **Priority:** P0
- **Status:** requested
- **Description:** Game logo "MYTHIC SAGA". Ornate gold-and-teal fantasy lettering with a subtle chain and open-book motif, slight emerald glow. Transparent background. Must read clearly at 320px wide.

#### AR-048 · Panel frame (9-slice)

- **Asset ID:** `ui.panel_frame`
- **Path:** `public/assets/ui/panel_frame.png`
- **Size:** 48x48 px (9-slice, 16 px corners)
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Pixel-art panel frame for menus: dark navy-teal fill (#101c2a) with an antique gold (#c9a54a) bevelled border and small corner ornaments. 9-slice: corners are exactly 16x16 px, edges must tile.

#### AR-049 · Primary button (9-slice)

- **Asset ID:** `ui.button_primary`
- **Path:** `public/assets/ui/button_primary.png`
- **Size:** 48x24 px (9-slice, 8 px corners)
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Pixel-art primary button: emerald-to-teal gradient fill with a gold border, slight top highlight. 9-slice with 8 px corners. Text is drawn by the game.

#### AR-050 · Secondary button (9-slice)

- **Asset ID:** `ui.button_secondary`
- **Path:** `public/assets/ui/button_secondary.png`
- **Size:** 48x24 px (9-slice, 8 px corners)
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P2
- **Status:** requested
- **Description:** Pixel-art secondary button: dark slate fill with a muted bronze border. 9-slice with 8 px corners.

#### AR-051 · Summon card back

- **Asset ID:** `ui.card_back`
- **Path:** `public/assets/ui/card_back.png`
- **Size:** 96x128 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Pixel-art back of a summon card before it flips: deep teal with a gold chain-and-book emblem in the centre and an ornate border.

### Icons

#### AR-052 · Mythic Gem (premium currency)

- **Asset ID:** `icon.currency.gems`
- **Path:** `public/assets/icons/currency_gems.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** requested
- **Description:** A faceted emerald-teal gem with a gold rune inside and a small sparkle. 32x32 pixel-art icon, transparent background, 1px dark outline so it reads on any panel.

#### AR-053 · Gold coin

- **Asset ID:** `icon.currency.gold`
- **Path:** `public/assets/icons/currency_gold.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** requested
- **Description:** A stack of two gold coins stamped with an open book. 32x32 pixel-art icon, transparent background, 1px dark outline so it reads on any panel.

#### AR-054 · Element icon: fire

- **Asset ID:** `icon.element.fire`
- **Path:** `public/assets/icons/element_fire.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** requested
- **Description:** Element badge: a red-orange flame inside a small round gem setting. 32x32 pixel-art icon, transparent background, 1px dark outline so it reads on any panel.

#### AR-055 · Element icon: water

- **Asset ID:** `icon.element.water`
- **Path:** `public/assets/icons/element_water.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** requested
- **Description:** Element badge: a blue water droplet with a wave curl inside a small round gem setting. 32x32 pixel-art icon, transparent background, 1px dark outline so it reads on any panel.

#### AR-056 · Element icon: earth

- **Asset ID:** `icon.element.earth`
- **Path:** `public/assets/icons/element_earth.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** requested
- **Description:** Element badge: a green leaf over a brown stone inside a small round gem setting. 32x32 pixel-art icon, transparent background, 1px dark outline so it reads on any panel.

#### AR-057 · Element icon: thunder

- **Asset ID:** `icon.element.thunder`
- **Path:** `public/assets/icons/element_thunder.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** requested
- **Description:** Element badge: a yellow lightning bolt inside a small round gem setting. 32x32 pixel-art icon, transparent background, 1px dark outline so it reads on any panel.

#### AR-058 · Element icon: light

- **Asset ID:** `icon.element.light`
- **Path:** `public/assets/icons/element_light.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** requested
- **Description:** Element badge: a white-gold radiant sun inside a small round gem setting. 32x32 pixel-art icon, transparent background, 1px dark outline so it reads on any panel.

#### AR-059 · Element icon: dark

- **Asset ID:** `icon.element.dark`
- **Path:** `public/assets/icons/element_dark.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P0
- **Status:** requested
- **Description:** Element badge: a violet crescent moon with a shadow wisp inside a small round gem setting. 32x32 pixel-art icon, transparent background, 1px dark outline so it reads on any panel.

#### AR-060 · Item icon: Ember Sigil

- **Asset ID:** `icon.item.sigil_fire`
- **Path:** `public/assets/icons/item_sigil_fire.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Ember Sigil. A carved fire rune stone used to evolve fire heroes. Coloured for the fire element. 32x32 pixel-art icon, transparent background, 1px dark outline so it reads on any panel.

#### AR-061 · Item icon: Tide Sigil

- **Asset ID:** `icon.item.sigil_water`
- **Path:** `public/assets/icons/item_sigil_water.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Tide Sigil. A carved water rune stone used to evolve water heroes. Coloured for the water element. 32x32 pixel-art icon, transparent background, 1px dark outline so it reads on any panel.

#### AR-062 · Item icon: Verdant Sigil

- **Asset ID:** `icon.item.sigil_earth`
- **Path:** `public/assets/icons/item_sigil_earth.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Verdant Sigil. A carved earth rune stone used to evolve earth heroes. Coloured for the earth element. 32x32 pixel-art icon, transparent background, 1px dark outline so it reads on any panel.

#### AR-063 · Item icon: Storm Sigil

- **Asset ID:** `icon.item.sigil_thunder`
- **Path:** `public/assets/icons/item_sigil_thunder.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Storm Sigil. A carved thunder rune stone used to evolve thunder heroes. Coloured for the thunder element. 32x32 pixel-art icon, transparent background, 1px dark outline so it reads on any panel.

#### AR-064 · Item icon: Dawn Sigil

- **Asset ID:** `icon.item.sigil_light`
- **Path:** `public/assets/icons/item_sigil_light.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Dawn Sigil. A carved light rune stone used to evolve light heroes. Coloured for the light element. 32x32 pixel-art icon, transparent background, 1px dark outline so it reads on any panel.

#### AR-065 · Item icon: Umbral Sigil

- **Asset ID:** `icon.item.sigil_dark`
- **Path:** `public/assets/icons/item_sigil_dark.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Umbral Sigil. A carved dark rune stone used to evolve dark heroes. Coloured for the dark element. 32x32 pixel-art icon, transparent background, 1px dark outline so it reads on any panel.

#### AR-066 · Item icon: Saga Crystal

- **Asset ID:** `icon.item.saga_crystal`
- **Path:** `public/assets/icons/item_saga_crystal.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Saga Crystal. A crystal holding a fragment of a hero's legend. Needed for higher evolutions. 32x32 pixel-art icon, transparent background, 1px dark outline so it reads on any panel.

#### AR-067 · Item icon: Mythic Core

- **Asset ID:** `icon.item.mythic_core`
- **Path:** `public/assets/icons/item_mythic_core.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Mythic Core. A pulsing core of pure mythic power. Needed for the final evolutions. 32x32 pixel-art icon, transparent background, 1px dark outline so it reads on any panel.

#### AR-068 · Item icon: Minor Tome of Insight

- **Asset ID:** `icon.item.tome_minor`
- **Path:** `public/assets/icons/item_tome_minor.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Minor Tome of Insight. Grants 150 XP to a hero. 32x32 pixel-art icon, transparent background, 1px dark outline so it reads on any panel.

#### AR-069 · Item icon: Greater Tome of Insight

- **Asset ID:** `icon.item.tome_greater`
- **Path:** `public/assets/icons/item_tome_greater.png`
- **Size:** 32x32 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** Static image
- **Priority:** P1
- **Status:** requested
- **Description:** Greater Tome of Insight. Grants 900 XP to a hero. 32x32 pixel-art icon, transparent background, 1px dark outline so it reads on any panel.

### Ability and visual effects

#### AR-070 · Chain Lash hit effect

- **Asset ID:** `vfx.aurelle.chain_lash`
- **Path:** `public/assets/abilities/aurelle/chain_lash.png`
- **Size:** 576x96 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 6 frames of 96x96, 14 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** A glowing green chain whips in from the left and cracks against the target with leaf-shaped sparks. Horizontal sprite sheet, 6 frames of 96x96, transparent, additive-looking glow. Played centred on the target(s).

#### AR-071 · Binding Verse effect

- **Asset ID:** `vfx.aurelle.binding_verse`
- **Path:** `public/assets/abilities/aurelle/binding_verse.png`
- **Size:** 1024x128 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 8 frames of 128x128, 14 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Green runic text circles the target and tightens into chains that snap shut. Horizontal sprite sheet, 8 frames of 128x128, transparent, additive-looking glow. Played centred on the target(s).

#### AR-072 · Grimoire of Chains effect

- **Asset ID:** `vfx.aurelle.grimoire_chains`
- **Path:** `public/assets/abilities/aurelle/grimoire_chains.png`
- **Size:** 1536x128 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 8 frames of 192x128, 14 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Many chains erupt from the ground in a sweeping line, binding everything in reach. Horizontal sprite sheet, 8 frames of 192x128, transparent, additive-looking glow. Played centred on the target(s).

#### AR-073 · Verdant Summons effect

- **Asset ID:** `vfx.aurelle.verdant_summons`
- **Path:** `public/assets/abilities/aurelle/verdant_summons.png`
- **Size:** 2560x256 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 10 frames of 256x256, 14 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** A large green summoning circle opens; spectral vines and leaf spirits burst out and slam down. Horizontal sprite sheet, 10 frames of 256x256, transparent, additive-looking glow. Played centred on the target(s).

#### AR-074 · Twin Pact: Thornfang Rush effect

- **Asset ID:** `vfx.aurelle.twin_pact`
- **Path:** `public/assets/abilities/aurelle/twin_pact.png`
- **Size:** 3072x256 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 12 frames of 256x256, 14 fps, plays once
- **Priority:** P2
- **Status:** requested
- **Description:** Thornfang charges through in a streak of green light leaving thorn trails, chains flash. Horizontal sprite sheet, 12 frames of 256x256, transparent, additive-looking glow. Played centred on the target(s).

#### AR-075 · Eternal Grimoire: Sovereign Call effect

- **Asset ID:** `vfx.aurelle.eternal_grimoire`
- **Path:** `public/assets/abilities/aurelle/eternal_grimoire.png`
- **Size:** 3840x320 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 12 frames of 320x320, 14 fps, plays once
- **Priority:** P2
- **Status:** requested
- **Description:** The giant grimoire opens in the sky; golden-green light, a ring of chains and both companions descend in a massive radiant blast. Horizontal sprite sheet, 12 frames of 320x320, transparent, additive-looking glow. Played centred on the target(s).

#### AR-076 · Generic fire hit spark

- **Asset ID:** `vfx.hit.fire`
- **Path:** `public/assets/abilities/hit/fire.png`
- **Size:** 320x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 5 frames of 64x64, 14 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Small impact spark in the fire element style (a red-orange flame motif). Horizontal sprite sheet, 5 frames of 64x64, transparent, additive-looking glow. Played centred on the target(s).

#### AR-077 · Generic water hit spark

- **Asset ID:** `vfx.hit.water`
- **Path:** `public/assets/abilities/hit/water.png`
- **Size:** 320x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 5 frames of 64x64, 14 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Small impact spark in the water element style (a blue water droplet with a wave curl motif). Horizontal sprite sheet, 5 frames of 64x64, transparent, additive-looking glow. Played centred on the target(s).

#### AR-078 · Generic earth hit spark

- **Asset ID:** `vfx.hit.earth`
- **Path:** `public/assets/abilities/hit/earth.png`
- **Size:** 320x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 5 frames of 64x64, 14 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Small impact spark in the earth element style (a green leaf over a brown stone motif). Horizontal sprite sheet, 5 frames of 64x64, transparent, additive-looking glow. Played centred on the target(s).

#### AR-079 · Generic thunder hit spark

- **Asset ID:** `vfx.hit.thunder`
- **Path:** `public/assets/abilities/hit/thunder.png`
- **Size:** 320x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 5 frames of 64x64, 14 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Small impact spark in the thunder element style (a yellow lightning bolt motif). Horizontal sprite sheet, 5 frames of 64x64, transparent, additive-looking glow. Played centred on the target(s).

#### AR-080 · Generic light hit spark

- **Asset ID:** `vfx.hit.light`
- **Path:** `public/assets/abilities/hit/light.png`
- **Size:** 320x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 5 frames of 64x64, 14 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Small impact spark in the light element style (a white-gold radiant sun motif). Horizontal sprite sheet, 5 frames of 64x64, transparent, additive-looking glow. Played centred on the target(s).

#### AR-081 · Generic dark hit spark

- **Asset ID:** `vfx.hit.dark`
- **Path:** `public/assets/abilities/hit/dark.png`
- **Size:** 320x64 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 5 frames of 64x64, 14 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Small impact spark in the dark element style (a violet crescent moon with a shadow wisp motif). Horizontal sprite sheet, 5 frames of 64x64, transparent, additive-looking glow. Played centred on the target(s).

#### AR-082 · Summon portal

- **Asset ID:** `vfx.summon_portal`
- **Path:** `public/assets/abilities/summon_portal.png`
- **Size:** 3072x256 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 12 frames of 256x256, 14 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Teal-gold rune circle spins open, light pillar rises and bursts. Used for summon reveals. Horizontal sprite sheet, 12 frames of 256x256, transparent, additive-looking glow. Played centred on the target(s).

#### AR-083 · Evolution burst

- **Asset ID:** `vfx.evolution_burst`
- **Path:** `public/assets/abilities/evolution_burst.png`
- **Size:** 3072x256 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 12 frames of 256x256, 14 fps, plays once
- **Priority:** P1
- **Status:** requested
- **Description:** Rising emerald-gold light spiral with chains shattering into sparkles. Used on the evolution screen. Horizontal sprite sheet, 12 frames of 256x256, transparent, additive-looking glow. Played centred on the target(s).

#### AR-084 · Cinder Breath (boss)

- **Asset ID:** `vfx.boss.cinder_breath`
- **Path:** `public/assets/abilities/boss/cinder_breath.png`
- **Size:** 2048x128 px
- **Format:** PNG, transparent background, pixel art (hard edges, no anti-aliasing blur)
- **Animation:** 8 frames of 256x128, 14 fps, plays once
- **Priority:** P2
- **Status:** requested
- **Description:** A wide cone of embers and ash rolling from right to left across the hero line. Horizontal sprite sheet, 8 frames of 256x128, transparent, additive-looking glow. Played centred on the target(s).

## Upcoming batches (not requested yet)

- **Batch 2:** the five starter heroes (Brann, Nerissa, Talon, Cassian, Nyx), tiers 1-3: idle and attack sprites, portraits and splash art. Their tier descriptions are in `data/heroes/<id>.json` under `tiers[].visual`.
- **Batch 3:** enemy attack animations, remaining hero tiers, equipment icons, chapter 2 enemies and backgrounds.
