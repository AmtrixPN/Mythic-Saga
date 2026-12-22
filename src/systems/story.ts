import type { ContentDB } from '../data/content';
import type { ActDef, ChapterDef, SceneDef, StageDef } from '../data/types';
import { STAGES_PER_AREA } from '../data/campaign';
import type { PlayerState } from './player';
import { isStageUnlocked } from './rewards';

/** Story progress: where the player is in the campaign, and which scenes are due. Pure functions. */

const campaign = (db: ContentDB) => [...db.stages.values()].filter((s) => db.acts.get(db.chapters.get(s.chapter)?.act ?? 0));

/** The next stage the story wants cleared; the last stage once everything is done. */
export function currentStage(db: ContentDB, p: PlayerState): StageDef {
  const cleared = new Set(p.progress.clearedStages);
  const all = campaign(db);
  return all.find((s) => !cleared.has(s.id) && isStageUnlocked(p, s)) ?? all[all.length - 1];
}

export function chapterStages(db: ContentDB, chapter: number, area?: number): StageDef[] {
  return [...db.stages.values()].filter((s) => s.chapter === chapter && (area === undefined || (s.area ?? Math.ceil(s.order / STAGES_PER_AREA)) === area));
}

export function chapterUnlocked(db: ContentDB, p: PlayerState, chapter: number): boolean {
  const first = chapterStages(db, chapter)[0];
  return !!first && isStageUnlocked(p, first);
}

export function areaUnlocked(db: ContentDB, p: PlayerState, chapter: number, area: number): boolean {
  const first = chapterStages(db, chapter, area)[0];
  return !!first && isStageUnlocked(p, first);
}

export function chapterProgress(db: ContentDB, p: PlayerState, chapter: number): { cleared: number; total: number } {
  const ids = chapterStages(db, chapter).map((s) => s.id);
  return { cleared: ids.filter((id) => p.progress.clearedStages.includes(id)).length, total: ids.length };
}

const finalStage = (db: ContentDB, a: ActDef) => chapterStages(db, a.chapters[a.chapters.length - 1].id).at(-1)!;
export function actCleared(db: ContentDB, p: PlayerState, act: ActDef): boolean {
  return p.progress.clearedStages.includes(finalStage(db, act).id);
}

/** What the settlement is called now: it grows one step with every act (Hamlet to Empire). */
export function settlementEra(db: ContentDB, p: PlayerState): string {
  const acts = [...db.acts.values()];
  let era = acts[0]?.era.from ?? 'Hamlet';
  for (const a of acts) { if (!actCleared(db, p, a)) break; era = a.era.to; }
  return era;
}

/** The scene to play before a stage's first run, or null. */
export function sceneBefore(db: ContentDB, p: PlayerState, stageId: string): SceneDef | null {
  const s = db.scenes.get(`${stageId}_before`);
  return s && !p.progress.clearedStages.includes(stageId) && !p.progress.seenScenes.includes(s.id) ? s : null;
}

/** The oldest scene earned by a clear but not watched yet, or null. */
export function pendingScene(db: ContentDB, p: PlayerState): SceneDef | null {
  const cleared = new Set(p.progress.clearedStages), seen = new Set(p.progress.seenScenes);
  for (const s of db.scenes.values()) if (s.when === 'after' && cleared.has(s.stage) && !seen.has(s.id)) return s;
  return null;
}

export function markSeen(p: PlayerState, sceneId: string) {
  if (!p.progress.seenScenes.includes(sceneId)) p.progress.seenScenes.push(sceneId);
}

/** Scenes of a chapter the player may rewatch: seen ones, and any whose stage is cleared. */
export function unlockedScenes(db: ContentDB, p: PlayerState, chapter: ChapterDef['id']): SceneDef[] {
  return [...db.scenes.values()].filter((s) => db.stage(s.stage).chapter === chapter
    && (p.progress.seenScenes.includes(s.id) || p.progress.clearedStages.includes(s.stage)));
}
