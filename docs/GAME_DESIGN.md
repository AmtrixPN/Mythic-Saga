# Game design — Mythic Saga

_Updated 2026-12-21 from Zane's design discussions with ChatGPT. This is the target design, not a claim that features are implemented._

**Decision convention:** CONFIRMED = owner requirement to carry forward; PROPOSED = implementation/design suggestion awaiting approval or playtesting; OPEN = unresolved. Existing Claude prototype details are retained below as a baseline, not competing requirements.

## 1. Vision and confirmed game loop

An original fantasy RPG combining collecting units, fast and readable pixel-art battles, world progression, resource gathering and village development. The name for playable characters is **units**. Players should feel regular, visible progress through rewarding battles, collection, crafting and upgrades. Prioritise genuinely enjoyable gameplay, optional automation, clear rewards and player-controlled play sessions rather than forced grinding or pressure to stay online.

Explore → fight → earn gems, gold, XP, loot and materials → summon and evolve units → assign units to gathering → build and improve the village → craft better weapons and equipment → unlock tougher regions and bosses. Older regions remain useful as targeted resource sources.

## 2. Confirmed units, elements and teams

- Six public elements: **Fire, Earth, Water, Lightning, Dark Magic, Light Magic**. Existing code calls Lightning "Thunder"; preserve the existing identifier if useful while mapping the display label. Existing elemental multipliers/wheel are prototype balance, not a new owner decision.
- **Amtrix — The Unchained Summoner** is the signature story/franchise lead, a wandering mage who becomes a hero and leads his party. Only project owner Zane can play or own this unit. Amtrix's defining exclusive magic is **Shadow Summoning** (shadow + summoning), distinct from public Dark Magic. No public starter, ordinary summon, pity reward, duplicate, grant, trade, or other acquisition path may award Amtrix or his exclusive magic to standard players.
- Amtrix is not a requirement for ordinary campaign progress. Public players select their own initial unit from any of the six public elements; start with one unit and fill remaining team slots through progression and summoning.
- Parties support **up to five units**: one leader plus up to four members. The leader supplies a passive leadership skill affecting the whole team. Other units retain their own abilities/passives. The existing first-slot leader is a useful implementation baseline.
- Initial roster target: approximately **100 distinct units**, with individually designed abilities, elements, class/role, art and progression. This is a launch/content goal, not a requirement for the first playable slice.
- Evolution cap is **8** for the time being; individual units can cap at 5, 6, 7 or 8. Do not require exactly eight tiers for every unit. Amtrix reaches eight. PROPOSED name for T8: **Ascendant** (owner approval pending); rarity labels, exact tier level caps and costs are OPEN.

### Amtrix visual direction (confirmed)

Use the approved blonde-haired, blue-eyed mage reference as the character identity. Dark teal/forest-green hooded robes, restrained gold trim, enchanted chains, ancient summoning grimoire; keep the face and silhouette recognisable across evolution. Progress from a simple book to richer robes, stronger chains/sigils and spectacular spectral summons. Two original wolf-like shadow spirits, fluid movement and magical trails rather than rigid animals. Combat sprites are crisp pixel art; splash artwork is clean detailed fantasy/anime art; gold-framed portraits. Preserve originality and the reference, not another game's character or interface.

The existing public Earth summoner Aurelle is a prototype hero, not Amtrix. Claude should preserve existing data/assets and decide with Zane whether to retain Aurelle as a separately redesigned public Earth unit or migrate its prototype identity. Do not simply rename a public banner/starter into an owner-only unit. Owner exclusivity must ultimately be enforced by trusted server-side authenticated authorization across every acquisition and action path; a local save/client flag is not security. Until backend authentication exists, keep the exclusive character inaccessible to normal players; prototype owner previews must not be shipped as public unlocks. Never commit credentials.

## 3. Confirmed campaign and summoning economy

- Target **25 stages per zone**, with clear progression and increasingly challenging encounters, including massive bosses. First-time clear of each stage grants **1 gem**; **5 gems = one standard summon**. One full zone provides 25 first-clear gems = five summons. Replayable stages give useful ordinary loot; gems must not be repeatedly awarded as first-clear rewards.
- Players select a starter instead of being forced to use Amtrix. Gold, XP, weapons, crafting and evolution materials provide steady rewards between summons.
- OPEN: starter currency amount, ten-pull pricing/discount, rarity/starting-tier rates, pity, duplicates, energy, material drop rates, and exact level costs. Existing prototype values are not approved target values. Proposed ten-pull undiscounted baseline = 50 gems; any discount requires approval. Avoid silently applying old 50-gem single price to the new economy.
- First story zone: **Orc Frontier** (quest card/splash label **Orc Area** is the user's requested concept). Sunny grasslands, open combat field, woodland backdrop and orc war camps with tents, wooden barricades and banners. Start with a simple green orc warrior with a slightly undead/zombie-like fantasy style; escalate to stronger orc variants later. Traveling through the frontier introduces the wandering Amtrix story character without granting him to public players.
- PROPOSED regional pacing: stages 1–5 sunny meadow/forest edge, 6–10 patrols and trails, 11–15 encampment, 16–20 barracks and shaman areas, 21–24 stronghold, 25 massive Orc Warlord. These are groups, not a shortened 8-stage chapter. Existing Whispering Wilds/Cindermaw slice remains working until Claude safely expands/reorganizes it.
- Quest GUI → region splash card → stage list/map → battle scene. Make the area visibly progress; rewards and stage locks are clear.

## 4. Confirmed attack hierarchy and presentation

Fast-paced combat with optional **Auto**. Readable spacing between left-side player units and right-side enemies, smooth sprites and trajectories, clear impact timing and enemy visibility. Distinct attack types:

| Level | Role | Amtrix example |
| --- | --- | --- |
| Normal | Fast repeatable basic attack | Three small arcane missiles with separate launch/travel/impact beats (bang, bang, bang) |
| Special | More elaborate signature skill | Summoning sigil spawns in front of mage; two spectral wolves visibly emerge, weave/spin around one another, then rush and visibly strike the orc |
| Super | Larger cinematic signature attack | Proposed larger spectral spirits, spiraling movement, chained multi-hit strike |
| Team Ultimate | Combined attack from the entire party, very high damage and striking combined effects | All five unit energy bars must be full and red before activation; all five contribute to one attack |

PROPOSED: call the team ultimate **Mythic Resonance**; show blue special, gold super and red ultimate readiness; manual, semi-auto and full-auto, 1×/2× and optionally 3× speeds. Whether supers consume a shared/individual charge, how energy escalates, whether auto triggers ultimate, behavior for partial teams or defeated units, and timing/cooldowns remain OPEN. Until approved, do not silently weaken the full-five red-bar requirement.

Do not replace the working turn-based engine solely for visuals. First explore paced, event-driven animation over deterministic combat results. Use separate actor, missile, sigil, wolf, trail and impact assets, aligned baselines, interpolated paths, target reactions and actual attack/impact timing. Orc stays visible until legitimate defeat; no disappearing mid-attack or rigid wolf slides. Use plain white/simple backgrounds for effect tests, then modular sunny battlefield art in game. PROPOSED adjustable shake, impact freeze, floating damage, sound effects and reduced-effects option. Maintain readable UI and mobile performance.

## 5. Expanded modes and persistent village

The following pillars are confirmed in the owner's latest direction; exact systems, buildings, schedules, yields and unlocks below are proposed unless specified.

| Mode | Purpose |
| --- | --- |
| Campaign | Progress zone-to-zone through story and battles |
| World map / roaming expeditions | Explore unlocked regions, discover varied enemies and resource locations; return to earlier regions for desired loot |
| Village | Build and visibly upgrade a persistent settlement using gold and materials; improve the squad, weapons and resources |
| Resource gathering | Send individual owned units on missions to collect materials; give non-combat units a lasting use |
| Boss raids | Fight massive distinctive bosses, with valuable rewards to support progression |
| Dungeons (proposed) | Repeatable focused reward encounters for XP, gold, equipment or evolution materials |

### Proposed village and gathering mechanics
Start with a small settlement, grow to a stronghold and ultimately a kingdom. Potential buildings: Town Hall (progress cap), Gold Mine, Lumber Mill, Quarry, Blacksmith/Armoury, Summoning Shrine, Evolution Sanctuary, Training Grounds, Expedition Hall, Alchemy Laboratory, Treasury, Research Tower, Portal Gate and later Guild Hall. Implement a small subset first (Town Hall, gathering hall, blacksmith, resource storage). Building levels should change the visible art. No assumption of PvP village raids.
 
Gathering resources: wood, iron/ore, stone, leather, herbs, crystals and region-specific relics. Proposed element/class affinities: Fire smelting/mining, Water fishing, Earth mining/farming/lumber, Lightning shorter expeditions, Light herbs/sacred materials, Dark relics. Higher tier may improve yield, carrying capacity and rare-find chance. OPEN: mission durations, offline accrual caps, whether assigned units are simultaneously battle-eligible, cancellation/refunds, building rates and crafting costs. Prefer transparent timers, reliable claim-once rewards, and progress that respects player time.

### Proposed world geography and bosses
Orc Frontier (wood/iron/leather); Emerald Forest (herbs/spiritwood); Cinder Mountains (coal/fire crystals); Frozen Highlands (silver/frost crystals); Sunken Kingdom (pearls/water crystals); Thunder Peaks (charged ore); Forgotten Crypt (bones/dark essence); Celestial Realm (divine crystals). Regions after Orc Frontier are placeholders. Giant bosses could have telegraphed phases, breakable armor, summoned reinforcements and vulnerable windows; e.g. Orc Warlord with axe, guard phase and enrage. Raid multiplayer/co-op is not yet decided.

PROPOSED pacing targets to playtest: normal stage 15–40s, miniboss 30–60s, boss 1–3min; gathering 5–15min, 30–60min or 2–8h. Proposed nav: Quest, World Map, Village, Units, Summon, Expeditions, Equipment, Dungeons, Raids. Economy and pace should be tuned from tests, not treated as promises.

## 6. Delivery priorities (proposed implementation sequence)

1. Preserve current TypeScript/Vite slice. Reconcile starter selection, exclusive Amtrix access, variable tier caps, five-gem price and one-gem first-clears in data and tests.
2. Establish Orc Frontier playable opening, existing five-unit team and leader passive, clean auto/manual battle and attack animation events. Expand to 25 stages incrementally; no need to author all 100 units now.
3. Add small village + resource gathering loop, inventory and equipment/crafting; connect map routes and targeted loot.
4. Add expanded expeditions, four attack levels and raid bosses, then content production, richer animations and more units. Team ultimate can follow individual attacks.
5. Review mobile UX, economy, saves/migrations and reliable authorization. Keep artwork original, asset-ID driven, and missing-art fallbacks working.

---

## Appendix: existing prototype design (Claude, pre-expansion)

The following text is deliberately retained as historical documentation of the vertical slice at the inspected revision. Conflicting numbers, names, exact tier counts, first region and attack labels are **prototype-only**; use the target above for future work. No code/data was changed by this design update.


Mythic Saga is a fantasy hero-collecting RPG. It draws on the character progression, detailed pixel art and evolution systems of classic mobile hero collectors, with its own world, heroes and identity.

## Core loop
Summon heroes → build a team of 5 → clear campaign stages → earn gold, XP, gems and materials → level and evolve heroes → take on harder stages, dungeons and bosses.

## Heroes
- Defined in `data/heroes/<id>.json` (schema: `src/data/types.ts` → `HeroDef`).
- Each hero has an **element**, a **class**, a placeholder **palette**, optional **companions** and exactly **8 tiers**.
- Each tier has: name, max level, base/max stats (HP, ATK, DEF, REC), abilities (attack, skill, ultimate, leader skill, passives), active companions, evolution cost to the next tier and an art brief (`visual`).
- Stats scale linearly with level inside a tier. Evolving resets the hero to level 1 of the next tier, whose base stats are higher.

| Tier | Max level |
| --- | --- |
| 1 / 2 / 3 / 4 | 10 / 20 / 30 / 40 |
| 5 / 6 / 7 / 8 | 50 / 60 / 80 / 100 |

### First hero: Aurelle, Keeper of the Verdant Grimoire (Earth summoner)
Blonde summoning mage in dark-teal and forest-green hooded robes, with magical chains and an ancient summoning book.

| Tier | Name | Key change |
| --- | --- | --- |
| 1 | Apprentice Summoner | Small worn book, one chain loop |
| 2 | Chainbound Novice | Hood up, book with clasps, orbiting chains. Ultimate: Verdant Summons |
| 3 | Grimoire Adept | Glowing tome, chains on forearms. Leader skill unlocks |
| 4 | Verdant Binder | Floating tome, chain whips |
| 5 | Warden of Chains | Ornate robes, ghostly companions. Skill becomes AoE Grimoire of Chains, passive Chainward |
| 6 | Twin-Pact Summoner | **Companion 1: Thornfang** (moss spirit wolf) |
| 7 | Archsummoner | **Companion 2: Bramblehorn** (stone stag spirit) |
| 8 | Sovereign of the Eternal Grimoire | Ascended form and companions. Ultimate: Eternal Grimoire |

Companions add bonus hits (and power) to the hero's skill and ultimate and are drawn beside the hero in battle.

### Starter roster
Brann (Fire warrior), Nerissa (Water cleric/healer), Talon (Thunder ranger), Cassian (Light guardian), Nyx (Dark rogue). One per element, so every element matchup is available from the start.

## Elements
Fire > Earth > Thunder > Water > Fire. Light and Dark are each strong against the other.
Advantage ×1.5 damage, disadvantage ×0.75.

## Combat (turn-based, `src/combat/battle.ts`)
- Player turn: every living hero acts once, in any order: **Attack** (tap the hero), **Skill** (cooldown in turns) or **Burst** (ultimate, needs a full Burst gauge).
- Tap an enemy to choose the target. Auto-battle picks Burst > Skill > Attack and prefers enemies weak to the hero's element.
- Burst gauge: +8 per hit dealt with attacks and skills, +4 per hit taken, some abilities and passives add more.
- Damage = ATK × power × 300 / (300 + DEF) × element × crit (10%, ×1.5) × variance (±8%). Multi-hit moves split power across hits.
- Buffs/debuffs modify a stat by a percentage for N turns; same stat and direction refreshes.
- Enemy turn: each enemy uses its basic attack (70%) or a special. Bosses cycle a fixed pattern.
- Stages have waves; clearing the last wave wins. Leader skill comes from the first hero in the team.

## Summoning (`src/systems/gacha.ts`, `data/summon/banners.json`)
- Banner: 50 gems single, 450 gems for 10.
- A summon rolls a **starting tier** (T1 70%, T2 25%, T3 5%), then a hero. 40% of each tier's rate goes to the featured hero.
- Pity: the 30th summon without the featured hero is the featured hero at tier 3.
- Duplicates: if the new copy's tier is higher than the owned copy, the owned copy is raised to that tier (level 1). Otherwise it becomes materials (sigils of its element ×3 per tier, Saga Crystals ×(tier − 1)).

## Evolution (`src/systems/progression.ts`)
Requires max level for the current tier, gold, element sigils, then Saga Crystals (T3+) and Mythic Cores (T6+). Costs are in each tier's `evolution` block.

## Economy (slice values)
New players: 500 gems, 2,000 gold, Aurelle T1, 5 minor tomes, 3 earth sigils. Stages give gold, hero XP, drops and a one-time first-clear bonus with gems.

## Campaign
Chapter 1, The Whispering Wilds: 1-1 Mossy Trail, 1-2 Brookside Ruins, 1-3 Shadowed Grove, 1-4 Ashen Hollow (boss: Cindermaw, the Ashen Drake, Fire). Balance targets are enforced by tests: the starter hero alone clears 1-1, a fresh tier-1 team loses to the boss, a levelled tier-2 team beats it.

## Planned (not in the slice)
Equipment, dungeons with energy, more chapters, daily quests, accounts and cloud saves, audio.
