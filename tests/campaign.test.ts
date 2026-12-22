import { describe, expect, it } from 'vitest';
import { Battle } from '../src/combat/battle';
import { createRng } from '../src/core/rng';
import { deserialize, SAVE_VERSION } from '../src/core/save';
import { soulId } from '../src/data/content';
import { newPlayer } from '../src/systems/player';
import { infuseRoom, infuseSoul } from '../src/systems/soulstones';
import { chapterStages, currentStage, markSeen, pendingScene, sceneBefore, settlementEra } from '../src/systems/story';
import { db, hero } from './helpers';

const acts = [...db.acts.values()];
const stages = acts.flatMap((a) => a.chapters.flatMap((c) => chapterStages(db, c.id)));

describe('campaign', () => {
  it('has 6 acts, 30 chapters, 150 areas and 750 stages', () => {
    expect(acts).toHaveLength(6);
    for (const a of acts) {
      expect(a.chapters).toHaveLength(5);
      for (const c of a.chapters) {
        expect(c.areas).toHaveLength(5);
        for (let area = 1; area <= 5; area++) expect(chapterStages(db, c.id, area), `${c.id}/${area}`).toHaveLength(5);
      }
    }
    expect(stages).toHaveLength(750);
    expect(new Set(stages.map((s) => s.id)).size).toBe(750);
  });

  it('is one unbroken path from the first stage to the last', () => {
    const p = newPlayer('t');
    for (const s of stages) {
      expect(currentStage(db, p).id).toBe(s.id);
      p.progress.clearedStages.push(s.id);
    }
  });

  it('ends every chapter with a boss of its own, and every act with an act boss', () => {
    const bosses = acts.flatMap((a) => a.chapters.map((c, i) => {
      const last = chapterStages(db, c.id).at(-1)!.waves.at(-1)!.enemies;
      expect(last).toHaveLength(1);
      const def = db.enemy(last[0].enemyId);
      expect(def.boss).toBe(true);
      expect(def.rank).toBe(i === 4 ? 'act' : 'chapter');
      expect(def.phases!.length).toBeGreaterThanOrEqual(i === 4 ? 2 : 1); // the final boss has three
      return def.id;
    }));
    expect(new Set(bosses).size).toBe(30);
  });

  it('opens and closes every chapter with a story scene', () => {
    for (const a of acts) for (const c of a.chapters) {
      expect(db.scenes.has(`c${c.id}_s1_before`), `c${c.id} opening`).toBe(true);
      expect(db.scenes.has(`c${c.id}_s25_after`), `c${c.id} ending`).toBe(true);
    }
  });

  it('plays each scene once and grows the settlement with each act', () => {
    const p = newPlayer('t');
    expect(sceneBefore(db, p, 'c1_s1')?.id).toBe('c1_s1_before');
    markSeen(p, 'c1_s1_before');
    expect(sceneBefore(db, p, 'c1_s1')).toBeNull();
    expect(settlementEra(db, p)).toBe('Hamlet');
    p.progress.clearedStages = stages.slice(0, 125).map((s) => s.id);
    expect(settlementEra(db, p)).toBe('Village');
    for (let s = pendingScene(db, p); s; s = pendingScene(db, p)) markSeen(p, s.id);
    expect(p.progress.seenScenes).toContain('c5_s25_after');
    p.progress.clearedStages = stages.map((s) => s.id);
    expect(settlementEra(db, p)).toBe('Empire');
  });
});

describe('boss phases', () => {
  it('uses every phase move once, in order, before the boss falls', () => {
    const team = ['brann', 'nerissa', 'aurelle', 'talon', 'cassian'].map((id) => hero(id, 5, 20));
    const battle = new Battle(db, team, db.stage('c5_s25'), createRng(4));
    const used: string[] = [];
    const watch = (events: { type: string; abilityId?: string }[]) => { for (const e of events) if (e.type === 'action' && e.abilityId?.includes('_phase_')) used.push(e.abilityId); };
    watch(battle.start());
    while (battle.phase === 'player' && battle.turn < 120) {
      const boss = battle.aliveEnemies()[0];
      // Hold the boss just above death so it lives to use each phase.
      if (boss.boss) { boss.maxHp = 1e9; boss.hp = used.length ? 0.2e9 : 0.5e9; }
      for (const u of battle.heroes) u.hp = u.maxHp;
      watch(battle.endTurn());
      if (used.length === 2) break;
      if (!boss.boss) watch(battle.autoTurn());
    }
    expect(used).toEqual(['gorrakh_phase_2', 'gorrakh_phase_3']);
  });
});

describe('growth limits and saves', () => {
  it('caps radiant trait bonuses until the unit evolves', () => {
    const p = newPlayer('t');
    const unit = hero('brann', 1, 1);
    const id = soulId('fire', 5, 'radiant', 'atk');
    p.inventory[id] = 5000;
    infuseSoul(db, p, unit, id, 5000);
    expect(infuseRoom(db, unit, 'atk')).toBe(0);
    expect(p.inventory[id]).toBeGreaterThan(0);
    expect(infuseSoul(db, p, unit, id, 5).used).toBe(0);
    expect(infuseRoom(db, { ...unit, tier: 2 }, 'atk')).toBeGreaterThan(0);
  });

  it('migrates v5 saves without losing progress', () => {
    expect(SAVE_VERSION).toBeGreaterThanOrEqual(6);
    const old = newPlayer('t') as ReturnType<typeof newPlayer> & { progress: { seenScenes?: string[] } };
    old.progress.clearedStages = ['c1_s1', 'c1_s2'];
    const { seenScenes: _drop, ...progress } = old.progress;
    const p = deserialize(JSON.stringify({ version: 5, player: { ...old, progress } }));
    expect(p.progress.seenScenes).toEqual([]);
    expect(p.progress.clearedStages).toEqual(['c1_s1', 'c1_s2']);
  });
});
