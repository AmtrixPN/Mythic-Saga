import { writeFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import balance from '../../data/campaign/balance.json';
import { fight, SimPlayer, actOf, campaignStages, createRng, indexOf, isAreaFinale, isChapterFinale, winRate, db } from './sim';
import { ENEMY_SCALE_PER_LEVEL } from '../../src/combat/battle';
import { campaignLevel, campaignMight } from '../../src/data/campaign';
import type { StageDef } from '../../src/data/types';

/**
 * Sets the campaign's difficulty. A simulated player walks the campaign, replays a set number of quests per
 * stage (RUNS) and collects real rewards; each stage's enemy power is then set so that this player's team
 * wins about TARGET of its auto battles there. Rewrites data/campaign/balance.json.
 */
const RUNS = [8, 13, 16, 19, 21, 23]; // replays per stage, by act
const TARGET = { normal: 0.75, finale: 0.6, boss: 0.5 };

/** How much stronger a stage's enemies are from level and the ATK curve alone, before `power`. */
const strength = (i: number) => (1 + ENEMY_SCALE_PER_LEVEL * (campaignLevel(i) - 1)) * Math.sqrt(campaignMight(i));

/** The closest list that never falls: neighbours that fall are averaged together. */
function evenOut(xs: number[]): number[] {
  const runs: { sum: number; n: number }[] = [];
  for (const x of xs) {
    runs.push({ sum: x, n: 1 });
    while (runs.length > 1 && runs[runs.length - 2].sum / runs[runs.length - 2].n > runs[runs.length - 1].sum / runs[runs.length - 1].n) {
      const r = runs.pop()!;
      runs[runs.length - 1].sum += r.sum; runs[runs.length - 1].n += r.n;
    }
  }
  return runs.flatMap((r) => Array<number>(r.n).fill(r.sum / r.n));
}

const withPower = (s: StageDef, from: number, to: number): StageDef => ({ ...s, waves: s.waves.map((w) => ({ enemies: w.enemies.map((e) => ({ ...e, power: ((e.power ?? 1) / from) * to, might: ((e.might ?? 1) / from) * to })) })) });

it('tunes the campaign', () => {
  const player = new SimPlayer(createRng(11));
  const power = [...balance.power];
  let last: StageDef | undefined;
  // The search starts around the last stage of the same kind, which keeps the whole walk near a minute.
  const near: Record<string, number> = {};
  for (const s of campaignStages) {
    const i = indexOf(s);
    const act = actOf(s);
    if (last) for (let n = 0; n < RUNS[act - 1]; n++) { player.run(last); player.spend(); }
    if (db.stage(s.id).background.startsWith('bg.battle.c')) {
      const kind = isChapterFinale(s.order) ? 'boss' : isAreaFinale(s.order) ? 'finale' : 'normal';
      const target = TARGET[kind];
      let lo = near[kind] ? near[kind] * 0.6 : 0.05, hi = near[kind] ? near[kind] * 2 : 8;
      for (let k = 0; k < (near[kind] ? 7 : 12); k++) {
        const mid = Math.sqrt(lo * hi);
        if (winRate(player.team(), withPower(s, balance.power[i], mid), 12, k + 1) >= target) lo = mid; else hi = mid;
      }
      power[i] = Math.sqrt(lo * hi);
      near[kind] = power[i];
    }
    const tuned = s.background.startsWith('bg.battle.c') ? withPower(s, balance.power[i], power[i]) : s;
    for (let t = 0; t < 30; t++) if (player.run(tuned).won) break;
    player.spend();
    if (!isAreaFinale(s.order)) last = tuned;
    if (s.order === 25) console.log(`c${s.chapter} boss power ${power[i].toFixed(2)} normal ${power[i - 1].toFixed(2)} runs ${player.runs} | turns ${[24, 25].map((o) => fight(player.team(), withPower(db.stage(`c${s.chapter}_s${o}`), balance.power[i - 25 + o], power[i - 25 + o]), createRng(3)).turns).join('/')} | ${player.describe()}`);
  }
  // One lucky or unlucky stretch of the walk must not leave a wall or a dip behind. Each kind of stage is
  // smoothed against its neighbours, then kept from ever getting weaker than an earlier stage of its kind.
  const kindOf = (i: number) => ((i + 1) % 25 === 0 ? 'boss' : (i + 1) % 5 === 0 ? 'finale' : 'normal');
  const REACH = { normal: 25, finale: 30, boss: 50 };
  const EASE = { normal: 1, finale: 0.95, boss: 0.82 }; // evening out raises the last bosses most, so give some back
  const out = [...power];
  for (const kind of ['normal', 'finale', 'boss'] as const) {
    const at = power.map((_, i) => i).filter((i) => kindOf(i) === kind && campaignStages[i].background.startsWith('bg.battle.c'));
    const smooth = at.map((i) => {
      const near = at.filter((j) => Math.abs(j - i) <= Math.min(REACH[kind], Math.max(5, i)));
      return near.reduce((n, j) => n + Math.log(power[j] * strength(j)), 0) / near.length;
    });
    evenOut(smooth).forEach((v, k) => { out[at[k]] = (Math.exp(v) / strength(at[k])) * EASE[kind]; });
  }
  // New players have few units and little luck behind them: chapter 1 starts at 75% and reaches full strength at its end.
  for (let i = 0; i < 25; i++) out[i] *= 0.75 + 0.25 * (i / 24);
  writeFileSync('data/campaign/balance.json', JSON.stringify({ power: out.map((v) => Number(v.toPrecision(3))), xp: balance.xp, gold: balance.gold }) + '\n');
  expect(out.every((v) => v > 0)).toBe(true);
}, 3_600_000);
