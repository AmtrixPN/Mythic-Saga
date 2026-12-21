# Development status

Legend: [x] done · [~] partial / placeholder · [ ] not started

## Foundation
- [x] Tech stack: TypeScript + Vite, Vitest
- [x] Data-driven content in `/data` with schema types and validation
- [x] Central asset registry with placeholder fallback (missing art never crashes)
- [x] Hash router and screen framework (mobile, tablet and desktop layouts)
- [x] Local save system with versioning, migration hook, corruption backup, export/import
- [ ] Player accounts and cloud saves
- [ ] Capacitor build for iOS/Android
- [ ] Audio (music and SFX)

## Menus
- [x] Title screen
- [x] Starter choice (six public elements)
- [x] Main menu hub (Quest, Units and Summon live; World Map, Village, Expeditions, Equipment, Dungeons, Raids coming soon)

## Heroes and progression
- [x] Hero schema with 8 evolution tiers, stats, abilities, companions, art briefs
- [x] Aurelle, full 8 tiers with companions Thornfang and Bramblehorn
- [x] Starter roster: Brann, Nerissa, Talon, Cassian, Nyx (8 tiers each, generic tier names)
- [x] Levelling (battle XP, XP tomes)
- [x] Evolution with gold and materials, evolution screen with animated sequence
- [~] Hero collection screen (filters, sort, codex of unowned heroes)
- [x] Team building (5 slots, leader skill)
- [ ] Equipment and gear slots
- [ ] Hero skill upgrades / bond system

## Summoning
- [x] Banner with tier rates, featured rate-up, pity, duplicate conversion
- [x] Summon screen with reveal animation and published rates
- [ ] Multiple and time-limited banners

## Combat
- [x] Turn-based engine: attack, skill (cooldown), Burst ultimate (gauge), buffs, debuffs, heals
- [x] Elements (6) with advantage wheel
- [x] Leader skills and passives, companion bonus hits
- [x] Waves, boss pattern AI, victory/defeat, rewards
- [x] Auto-battle and 2x speed
- [~] Battle VFX (CSS flashes now; sprite VFX plug in through the registry)
- [ ] Status effects (poison, stun), crit and accuracy stats

## Content
- [x] Chapter 1: 4 stages including a boss (Cindermaw)
- [ ] Chapter 2+
- [ ] Dungeons (energy, material farming)
- [ ] Daily quests and login rewards

## Art (see ASSET_REQUESTS.md)
- [x] Batch 1 requested: 84 assets
- [x] Batch 1b requested: 31 assets (menu, Amtrix T1, starters)
- [x] 100-unit concept roster (UNIT_ROSTER.md)
- [ ] Batch 1 delivered: 0 / 84
