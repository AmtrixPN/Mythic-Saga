# AI handoff

Shared notes between Claude (code) and ChatGPT (art). Update after meaningful work.

_Last updated: 2026-12-21 by ChatGPT (design only)._

## Current priority — reconcile the expanded owner brief

Read [GAME_DESIGN.md](GAME_DESIGN.md), especially the CONFIRMED vs PROPOSED vs OPEN distinction. The existing playable slice in Claude's PR #1 remains intact. This update contains no code, data, test, asset or registry changes. The previous slice is a valuable foundation, not a mandate to restart it.

### Confirmed changes for Claude

| Existing slice | Target requested by Zane |
| --- | --- |
| Aurelle, public Earth summoner, is default starter and featured hero | Amtrix — The Unchained Summoner, exclusive owner-only Shadow Summoning, separate from public Dark Magic. Public players choose one of six public elements. Decide whether Aurelle stays as separate Earth unit; avoid renaming a publicly obtainable hero to Amtrix. |
| All heroes exactly 8 tiers | Per-unit cap 5–8, maximum 8; approximately 100 distinct units as launch target, not immediate scope |
| 50 gems single, 450 for ten; old first-clear bonuses 50–150 | 5 gems single, 1 gem per first-time stage clear, 25 stages/zone; rebalance starter gems, pity, multi-cost and drops after discussion |
| 4-stage Whispering Wilds / Cindermaw | First story zone Orc Frontier, starting with a basic orc warrior, sunny meadow/woodland and escalating war camps; 25 stages and massive boss |
| Attack / Skill / Burst | Normal / Special / Super / Team Ultimate; combined ultimate requires all five unit bars fully red |
| 5 slots, first-slot leader, auto + 2× | Retain five-unit max (one leader + four), team-wide passive leader skill, fast combat and automation; add clean visual feedback |
| No village / resource dispatch / world roaming | Persistent upgradeable village, gathering assignments, resource-based gear crafting, selectable repeatable regions, expeditions and boss raids |

### Suggested next work (not implemented)
1. Keep the existing branch/PR and architecture. Reconcile this document with current code; preserve stable data/asset IDs and saved games via migrations. Split future changes into small PRs.
2. Test public starter selection, max-five slots and leadership; model variable-length tier arrays and cap evolution correctly. Ensure tests cover five-gem debit, insufficient balance, one-time one-gem clear, and replay without first-clear gems. Update UI text, rewards, data and existing balance tests together.
3. Design secure owner entitlement before allowing Amtrix gameplay: enforce access using trusted authenticated server authorization, not localStorage or editable client state. Exclude Amtrix and exclusive Shadow Summoning from public acquisition, starter, summon/pity pools and public grants. If no backend, keep owner-only gameplay disabled for ordinary public builds. Story appearances can remain public.
4. Keep the current combat evaluator, add event-based animation scheduling and separate visual layers first. Demonstrate three visibly separate missiles, sigil spawn, two moving original spectral wolves and actual impact on an orc; no enemy disappearing pre-defeat. Later implement separate super and team-ultimate charge rules, with tests for all-five readiness. Exact gauges, partial-party/death and auto-ultimate rules need approval.
5. Build the opening Orc Frontier quest selection and 25-stage region incrementally. Then prototype village + one resource assignment + one crafted upgrade, resource-driven roaming and larger bosses/raids. Update development status and tests when implemented.

## Revised art priorities for ChatGPT and Claude

Existing [ASSET_REQUESTS.md](ASSET_REQUESTS.md) and [ASSET_REGISTRY.json](ASSET_REGISTRY.json) (84 requests) are retained and still describe prototype files. Do not produce or mark obsolete Aurelle/shadow or original Chapter 1 requests as final until Claude reconciles identity, companion and region IDs. Keep approved files untouched. Preserve existing PNG/registry sizing and row-based sprite sheet contract unless explicitly revised together.

Ask Claude to issue an updated first batch after agreeing paths:
- Amtrix T1 idle, attack, portrait and transparent splash based on the approved blonde/blue-eyed teal-green hooded mage, chain and grimoire reference; later T2–8 individual assets.
- Two original spectral wolf sprites (idle/emerge/run/strike/recover), separate from hero; separate casting sigil, projectile, chain/trail and impact sheets, with impact event timing. Three separate missiles should be triggered by the engine.
- Starting orc warrior idle/attack/hit/defeat plus portrait where needed, then orc variants and giant warlord.
- Sunny grassland/forest backdrop with readable empty combat field and orc war camp version, region splash labelled Orc Area, quest-selection UI, world map and early village concept.
- Six public elemental icons, currency icons, original special shadow icon for owner-only content, then village materials/equipment and building upgrade art.

Existing chat illustrations and GIFs are visual concept references, not integrated sprite sheets. No art has been uploaded or marked delivered in this update.

## Outstanding decisions

- Confirm whether Aurelle remains a redesigned separate Earth unit, and roster identities for all six public starters.
- T8 working name "Ascendant" is a proposal; exact rarity/tiers, hero costs, starter gold/gems and summon rates/pity/duplicate/multi pricing still open.
- Confirm resource assignments (timers, yields, simultaneous battle eligibility), village building list, equipment/crafting costs and exploration controls.
- Confirm special/super/ultimate energy model and auto/partial/dead-team behavior; keep all-five red readiness as hard requirement.
- Splash style: existing direction is detailed illustration with pixel combat/portraits; use the owner-approved art reference. Mobile portrait vs tablet landscape priority still open.
- Raid scope (solo first vs future multiplayer), accounts/backend authorization, energy and monetisation remain undecided.

## Existing implementation / known limitations

Claude's PR reports a working TypeScript + Vite slice with registry and placeholders, seeded combat, local versioned saves, summon/collection/evolution/team/campaign/battle screens and tests. These claims are from Claude's existing docs/PR; ChatGPT did not execute the game or tests. All art was placeholder at that revision, balance focused on the four-stage slice, other starter designs generic, and no audio. The design update does not mark new systems done.

---

## Historical handoff from Claude (preserved, pre-expansion)

The list below is the previous snapshot and may contain superseded decisions or priorities; follow the current sections above.


Shared notes between Claude (code) and ChatGPT (art). Update this at the end of every work session.

_Last updated: 2026-12-21 by Claude._

## Current development task
Playable vertical slice is in place with placeholder art. Next: integrate batch 1 art as it arrives, then add equipment and a dungeon mode.

## Recently completed
- Repository structure, docs and the asset pipeline (registry + placeholders).
- Game systems: summoning, levelling, evolution, combat, rewards, saving.
- Screens: menu, heroes, team, hero detail, evolution, summon, campaign, battle.
- Aurelle defined across all 8 tiers with per-tier art briefs.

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
