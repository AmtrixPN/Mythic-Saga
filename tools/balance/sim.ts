import { content as db } from '../../src/data/content';
import { campaignIndex, isAreaFinale, isChapterFinale } from '../../src/data/campaign';
import type { StageDef } from '../../src/data/types';
import { Battle, type BattleEvent } from '../../src/combat/battle';
import { createRng, type Rng } from '../../src/core/rng';
import { newPlayer, type OwnedHero, type PlayerState } from '../../src/systems/player';
import { grantStageRewards } from '../../src/systems/rewards';
import { addSummonerXp, XP_PER_ENERGY } from '../../src/systems/account';
import { evolve, useTomes } from '../../src/systems/progression';
import { infuseRoom, infuseSoul, ownedSouls } from '../../src/systems/soulstones';
import { atMaxLevel, feed, isRecruit, keepReason } from '../../src/systems/recruits';
import { summon } from '../../src/systems/gacha';
import { cutInMs } from '../../src/systems/animation';

/**
 * A simulated player for the campaign. Everything runs through the game's real systems (battles, drops,
 * summons, soul stones, evolution); only the clock is modelled, from the waits in src/ui/screens/battle.ts.
 */
export const TEAM_ORDER = ['brann', 'nerissa', 'aurelle', 'talon', 'cassian', 'nyx'];

/** Seconds a battle takes on screen at 1x or 2x, following the waits in the battle screen's play(). */
export function playbackSeconds(events: BattleEvent[], speed: 1 | 2): number {
  let scaled = 1350 + 500; // battle start banner, victory or defeat pause
  let fixed = 0;
  for (const e of events) {
    if (e.type === 'wave_start') scaled += (e.wave > 1 ? 700 : 0) + (e.enemies.some((x) => x.boss) ? 900 : 0);
    else if (e.type === 'action') {
      const hero = e.actor.startsWith('hero');
      if (hero) scaled += 150; // auto-battle's pause before each action
      if (hero && e.kind === 'ultimate') fixed += cutInMs;
      const boss = !hero && db.abilities.get(e.abilityId) !== undefined && bossMove(e.abilityId);
      scaled += e.kind === 'ultimate' ? 800 : e.kind === 'skill' || boss ? 500 : 180;
    } else if (e.type === 'hit') scaled += e.crit ? 110 : 70;
    else if (e.type === 'heal') scaled += 60;
    else if (e.type === 'ko') scaled += 250;
  }
  return (scaled / speed + fixed) / 1000;
}
const bossMoves = new Set([...db.enemies.values()].filter((e) => e.boss).flatMap((e) => [...e.abilities, ...(e.phases ?? []).flatMap((p) => [p.ability, ...p.abilities])]));
const bossMove = (id: string) => bossMoves.has(id);

export interface Fight { won: boolean; turns: number; events: BattleEvent[] }

export function fight(team: OwnedHero[], stage: StageDef, rng: Rng, smithLevel = 1, maxTurns = 90): Fight {
  const b = new Battle(db, team, stage, rng, { smithLevel });
  const events = b.start();
  while (b.phase === 'player' && b.turn <= maxTurns) {
    events.push(...b.autoTurn());
    if (b.phase === 'player') events.push(...b.endTurn());
  }
  return { won: b.phase === 'victory', turns: b.turn, events };
}

export function winRate(team: OwnedHero[], stage: StageDef, runs: number, seed = 1): number {
  let wins = 0;
  for (let i = 0; i < runs; i++) if (fight(team, stage, createRng(seed * 1000 + i)).won) wins++;
  return wins / runs;
}

export class SimPlayer {
  readonly p: PlayerState;
  runs = 0;
  energy = 0;
  /** Recruits fed so far. */
  fed = 0;
  constructor(readonly rng: Rng, starter = 'brann') { this.p = newPlayer('Sim', starter); this.spend(); }

  team(): OwnedHero[] { return this.p.team.map((u) => this.p.heroes.find((h) => h.uid === u)!); }

  /** Fights once and banks the rewards on a win. */
  run(stage: StageDef): Fight {
    const f = fight(this.team(), stage, this.rng);
    this.runs++;
    this.energy += stage.energyCost;
    if (f.won) {
      grantStageRewards(db, this.p, stage, this.p.team, this.rng);
      addSummonerXp(this.p, stage.energyCost * XP_PER_ENERGY);
    }
    return f;
  }

  /** Between fights: summon, evolve, use tomes and soul stones, field the five best units. */
  spend() {
    const { p } = this;
    while (p.currencies.gems >= 450 && Array.isArray(summon(db, p, 'banner_verdant_grimoire', 10, this.rng)));
    // The healer always comes along; the other four are the strongest.
    // Beaten enemies that joined fill the seats no hero can take yet.
    const rank = (h: OwnedHero) => (isRecruit(h) ? 1000 : 0) + (h.heroId === 'nerissa' ? -100 : 0) - h.tier * 10 + TEAM_ORDER.indexOf(h.heroId);
    const team = [...p.heroes].sort((a, b) => rank(a) - rank(b)).slice(0, 5);
    p.team = team.sort((a, b) => TEAM_ORDER.indexOf(a.heroId) - TEAM_ORDER.indexOf(b.heroId)).map((h) => h.uid);
    for (let again = true; again;) {
      again = false;
      for (const h of this.team()) while (evolve(db, p, h).ok) again = true;
      const behind = () => [...this.team()].sort((a, b) => a.tier - b.tier || a.level / db.heroTier(a.heroId, a.tier).maxLevel - b.level / db.heroTier(b.heroId, b.tier).maxLevel);
      for (const t of ['tome_mythic', 'tome_grand', 'tome_greater', 'tome_minor']) while ((p.inventory[t] ?? 0) > 0 && useTomes(db, p, behind()[0], t, 1)) again = true;
      // Spare recruits are fed to a unit of their element, or to whoever is furthest behind.
      for (const r of p.heroes.filter((u) => !keepReason(p, u))) {
        const open = behind().filter((h) => !atMaxLevel(db, h));
        const target = open.find((h) => db.hero(h.heroId).element === db.hero(r.heroId).element) ?? open[0];
        if (!target) break;
        if (feed(db, p, target.uid, [r.uid]).count) { again = true; this.fed++; }
      }
      for (const s of ownedSouls(db, p)) {
        const soul = db.item(s.itemId).soul!;
        for (let n = 0; n < s.qty; n++) {
          // Matching element first (double XP), then whoever is furthest behind; radiant stones go round the team.
          const open = this.team().filter((h) => h.level < db.heroTier(h.heroId, h.tier).maxLevel);
          const target = soul.trait
            ? this.team().filter((h) => infuseRoom(db, h, soul.trait!) > 0).sort((a, b) => (a.infused?.[soul.trait!] ?? 0) - (b.infused?.[soul.trait!] ?? 0))[0]
            : open.find((h) => db.hero(h.heroId).element === soul.element) ?? behind().find((h) => open.includes(h));
          if (!target || !infuseSoul(db, p, target, s.itemId, 1).used) break;
          if (!soul.trait) again = true;
        }
      }
    }
  }

  describe(): string { return this.team().map((h) => `${h.heroId.slice(0, 3)} T${h.tier} L${h.level}`).join(' ') + ` atk+${Math.round(this.team().reduce((s, h) => s + (h.infused?.atk ?? 0), 0) / 5)}`; }
}

export const campaignStages = [...db.stages.values()].filter((s) => db.chapters.get(s.chapter)?.act);
export const indexOf = (s: StageDef) => campaignIndex(s.chapter, s.order);
export const actOf = (s: StageDef) => db.chapter(s.chapter).act!;
export { db, isAreaFinale, isChapterFinale, createRng };
