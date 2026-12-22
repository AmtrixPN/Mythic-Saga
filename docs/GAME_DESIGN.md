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

## Enemies that join you (Zane, 2026-12-22)
Beaten enemies can join the player as real units, called recruits. All numbers are in `data/recruits/recruits.json`; `src/data/recruits.ts` builds one unit per non-boss enemy (id `foe_<enemyId>`) and `src/systems/recruits.ts` has the rules.
- **Drops:** each cleared quest has a 25% chance (`drops.chance`) that one of the enemies beaten there joins. Set `drops.roll` to `"enemy"` to roll for every enemy instead, up to `maxPerQuest`. Bosses never join. An act N enemy joins at N stars.
- **Strength:** 85% of the average hero of the same tier (`units.power`), leaning towards what the enemy is good at. Recruits have the enemy's own moves, a burst from 3 stars, no leader skill, and stop at 6 stars.
- **Uses:** fight in the team, go on expeditions, disenchant for soul orbs, or feed to another unit for XP (50% more for the same element). Heroes cannot be fed or disenchanted. Units in the team, on expeditions or locked are safe.
- **Soul orbs:** a currency (like Karma in Brave Frontier, assumed by Claude) from every quest and from disenchanting. They evolve recruits and buy storage slots. Soul stones stay as they were.
- **Storage:** 200 recruits, expandable to 500. Heroes take no room. When storage is full, a drop turns into soul orbs.

## Open world trial: The Whispering Wilds (Zane, 2026-12-22)
Zane wants questing to become a top-down open world and chose to try **one forest area first**. Quests stay as they are until Zane decides. The trial has to answer one question: do moving and fighting feel good on a phone?
- **Control:** a joystick at the bottom middle (or a thumb anywhere on the field) steers the first unit of the team. The other four follow. Everyone attacks whatever is in reach. Tapping an enemy makes the team attack it first.
- **Charge orbs** drop from hits and beaten enemies and fill every special (`CHARGE_MAX`, `ORB_CHARGE` in `src/roam/sim.ts`). They are a fight pickup, teal, and have nothing to do with soul orbs (purple, a currency).
- **Specials:** one button per unit beside the joystick, using the unit's burst (or skill). Manual specials show the cut-in for under a second and pause the world. Auto specials show only the name.
- **Auto play:** nearest camp or visible chest first, boss last. Touching the joystick takes over at any time.
- **Danger:** heavy attacks are marked with a red circle first. A fallen unit returns after 11 seconds; if all five fall, the team restarts at the last cleared camp, keeps everything, and the remaining enemies are a little weaker.
- **Claude's choices, open for Zane:** entering costs no energy during the trial, the whole area pays like the player's current quest, enemy strength follows the team's strength, camps are back on the next visit, and the boss gives 50 gems the first time.
- **Data and code:** `data/roam/whispering_wilds.json` (map, camps, pay), `src/roam/` (rules, no DOM), `src/ui/roam/` and `src/ui/screens/roam.ts` (drawing and controls).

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
Six acts of five chapters. A chapter is 25 quests in five areas; each area ends in an elite camp and each chapter in a boss. That is 750 quests, 24 chapter bosses and 6 act bosses. Content is in `data/campaign` (places and names), `data/enemies/campaign_act_N.json`, `data/story` (scenes) and `data/stages/chapter_1.json` (the four handmade opening quests). `src/data/campaign.ts` turns it into stages.

| Act | Chapters | Act boss | Settlement |
| --- | --- | --- | --- |
| I · The Orc Frontier | The Whispering Wilds, The Duskmire, Ironroot Reach, Cinderpeak Foothills, Warlord's Crown | Gorrakh, Warlord of the Broken Crown | Hamlet to Village |
| II · The Drowned Coast | Saltwind Shore, The Sunken Causeway, Pearl Sanctum, The Thunder Trench, Maravel, the Drowned City | Queen Maravel, the Tide That Remembers | Village to Town |
| III · The Shattered Sky | Galehome Rise, The Broken Isles, Stormwarden Citadel, The Hushed Eye, Throne of Thunder | Vaelkor, the Stormbound Tyrant | Town to City |
| IV · The Ember Throne | The Glass Desert, Kharzun, City of Kilns, The Obsidian March, The Phoenix Graves, The Ember Throne | Ashkaroth, the Emperor Who Burns | City to Kingdom |
| V · The Gilded Dawn | The Pilgrim Road, Aurelion, the Shining City, The Undercroft, The Seraph Heights, The Everlight | Ilyrane, the Merciless Dawn | Kingdom to High Kingdom |
| VI · The Unwritten Dark | The Blank Marches, The Moonless Wood, The Scriptorium, The Hollow Host, The Last Page | Morvane, the Unwriter | High Kingdom to Empire |

**Story.** The Mythic Saga is the book that remembers the world. Morvane, the Unwriter, has torn six pages out of it, and whatever stood on them is being forgotten: people go hollow and their lands go blank. The orcs who burned the village were refugees from that. Each act wins back one page and puts one starter in the foreground (Aurelle, Nerissa, Talon, Brann, Cassian, Nyx). Amtrix walks beside the party as a guide with a secret: Morvane was his teacher. This part of Amtrix's past is a proposal by Claude and Zane may change it; it lives only in `data/story`. Amtrix still cannot be obtained by players.

**Bosses.** Bosses change tactics when their HP falls below set marks (`phases`): chapter bosses once, act bosses twice, Morvane three times. Each phase opens with its own move.

**Play time.** `npm run balance:playtime` plays the real battle, XP, soul stone, evolution and summon code from start to finish and adds up on-screen time. The player it models uses normal auto choices, plays new quests at 1x with about two seconds of thought per turn, and farms its best quest at 2x only after losing. Measured again on 2026-12-22 with recruits feeding the team: of twelve such players, ten needed 312 to 343 hours. Two never fielded Cassian and hit walls in acts V and VI, needing about 526 hours each; the model cannot rethink its team, a person can. In a typical run 40 to 45 hours is winning each quest once and about 75 to 80 is lost attempts; the rest is farming and upgrading. Playing everything on 2x auto and skipping the story takes about 240 to 263 hours for the typical ten. The model does not use village, gear, expeditions, battle items or boosters (they make a player faster) and does not count time spent in those screens. Energy refills at 480 a day, so with level-up refills the 65,000 to 75,000 energy this takes is roughly three to five months of daily play.

**Tuning.** `npm run balance:tune` rewrites the enemy strengths in `data/campaign/balance.json`. Run it, then the play time check, after changing XP, stats, enemies or rewards.

## Planned (not in the slice)
Equipment, dungeons with energy, daily quests, accounts and cloud saves, audio.
