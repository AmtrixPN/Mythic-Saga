import { expect, it } from 'vitest';
import { SimPlayer, actOf, campaignStages, createRng, db, isAreaFinale, isChapterFinale, playbackSeconds } from './sim';
import type { StageDef } from '../../src/data/types';

/**
 * Measures how long the campaign takes. This player only grinds when stuck: it tries each new stage, and
 * after a defeat replays its best stage five times (auto-repeat at 2x) before trying again.
 */
const SEEDS = (process.env.SEEDS ?? '1').split(',').map(Number);

it('measures campaign play time', () => {
  const totals: number[] = [];
  for (const seed of SEEDS) {
    const player = new SimPlayer(createRng(seed), ['brann', 'aurelle', 'nyx'][seed % 3]);
    const acts = Array.from({ length: 6 }, () => ({ story: 0, retry: 0, farm: 0, menus: 0, read: 0, runs: 0, farmRuns: 0, turns: 0, energy: 0, fast: 0, bossTurns: 0 }));
    // Farming spot: the newest normal stage, stepping back one whenever a farming run is lost there.
    const spots: StageDef[] = [];
    let back = 0;
    for (const s of campaignStages) {
      const a = acts[actOf(s) - 1];
      for (const sc of db.scenes.values()) if (sc.stage === s.id) a.read += sc.lines.reduce((n, l) => n + l.text.split(' ').length, 0) / 200 * 60;
      const e0 = player.energy, r0 = player.runs;
      for (let tries = 0; ; tries++) {
        if (tries > 500) throw new Error(`stuck at ${s.id}: ${player.describe()}`);
        const f = player.run(s);
        // Story fights: played by hand at 1x, about two seconds of choosing per turn, plus the prep screen.
        const t = playbackSeconds(f.events, 1) + 2 * f.turns + 12;
        a.fast += playbackSeconds(f.events, 2) + 6;
        if (f.won) { a.story += t; a.turns += f.turns; if (isChapterFinale(s.order)) a.bossTurns += f.turns; player.spend(); break; }
        a.retry += t;
        for (let n = 0; n < 5; n++) { const g = player.run(spots[Math.max(0, spots.length - 1 - back)] ?? s); if (!g.won) back = Math.min(back + 1, 12); const gt = playbackSeconds(g.events, 2) + 4; a.farm += gt; a.fast += gt; a.farmRuns++; }
        player.spend();
        a.menus += 30; // levelling, evolving and infusing between batches
        a.fast += 10;
      }
      if (!isAreaFinale(s.order)) { spots.push(s); back = Math.max(0, back - 1); }
      a.energy += player.energy - e0;
      a.runs += player.runs - r0;
    }
    const hr = (x: number) => (x / 3600).toFixed(1).padStart(6);
    console.log(`seed ${seed}: end ${player.describe()} summoner Lv ${player.p.progress.summonerLevel}, gold ${Math.round(player.p.currencies.gold / 1000)}K`);
    let sum = 0, fast = 0;
    acts.forEach((a, i) => {
      const t = a.story + a.retry + a.farm + a.menus + a.read;
      sum += t; fast += a.fast;
      console.log(`act ${i + 1}: ${hr(t)} h | story ${hr(a.story)} retries ${hr(a.retry)} farming ${hr(a.farm)} menus ${hr(a.menus)} reading ${hr(a.read)} | runs ${a.runs} (${a.farmRuns} farm, ${(a.farm / Math.max(1, a.farmRuns)).toFixed(0)}s each) story fight ${(a.story / 125).toFixed(0)}s ${(a.turns / 125).toFixed(1)} turns, bosses ${(a.bossTurns / 5).toFixed(0)} turns | energy ${a.energy}`);
    });
    console.log(`TOTAL ${hr(sum)} h, ${player.runs} fights, ${player.fed} recruits fed, ${Math.round(player.p.currencies.orbs / 1000)}K orbs; fastest (2x auto throughout, story skipped) ${hr(fast)} h`);
    totals.push(sum / 3600);
  }
  expect(Math.min(...totals)).toBeGreaterThan(300);
}, 3_600_000);
