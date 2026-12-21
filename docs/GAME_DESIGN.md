# Game design

Mythic Saga is a fantasy hero-collecting RPG. It draws on the character progression, detailed pixel art and evolution systems of classic mobile hero collectors, with its own world, heroes and identity.

## Vision: Brave Frontier battles, with a kingdom to build (Zane, 2026-12-21)
Mythic Saga should feel like Brave Frontier where it counts (bold squad battles, big unit splash art,
evolutions, quest camps, satisfying cut-ins), with Zane's own twist layered on top:
- **Village to kingdom.** The player starts with a small village and upgrades it. Upgrades unlock a town,
  then a castle and a full kingdom. Buildings feed the battle side (gear, items, boosters, energy).
- **Kingdom points and civilisation.** Every upgrade, cleared camp and region earns Kingdom Points (KP).
  KP raise the civilisation tier (Hamlet → Village → Town → City → Kingdom → Empire), which unlocks new
  buildings, regions and features, and changes how the kingdom looks.
- **A bigger world to conquer.** Quests are orc camps (and later other factions) spread across a large
  world map split into regions. Clearing camps pushes the frontier out and claims land for the kingdom.
- **Art split.** Menus, title, loading, quest map and splash cards are crisp HD painted art. Pixel art is
  used only for combat sprites on the battlefield and the village/kingdom view. A screen never shows a
  pixel and an HD version of the same character together.

## Soul stones (Zane, 2026-12-21; in the game since 0.3.7)
Defeated monsters drop a soul stone in their element's colour: Fire red (Ember), Water blue (Tide),
Earth green (Verdant), Thunder yellow (Storm), Light white (Dawn), Dark purple (Shadow).
- **Sizes** follow monster strength: Soul Mote, Soul Shard, Soul Stone, Soul Crystal, Soul Heart
  (one size per 10 monster levels; bosses drop one size up and always drop).
- **Quality**: Cracked (flawed, 60% value), Clear, Radiant (150% value plus a stat trait: Vital HP,
  Fierce ATK, Stalwart DEF, Mending REC). 6 × 5 × 6 = 180 variants from 30 base stones.
- **Uses**: infuse into a unit for XP (double for its own element; radiant stones add their trait
  permanently), sell to the guild for gold, or temper at the Forge for forge mastery (+5% to all
  equipped gear per level, up to 20).
- Values live in `data/soul/soul_stones.json`; logic in `src/systems/soulstones.ts`.
- Next ideas: guild buy orders, soul stones as Blacksmith upgrade and recipe ingredients, fusing
  three stones into the next size.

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
