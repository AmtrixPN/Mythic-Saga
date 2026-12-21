import { content } from '../data/content';
import { EventBus } from './events';
import { createRng } from './rng';
import { loadPlayer, savePlayer } from './save';
import type { OwnedHero, PlayerState } from '../systems/player';
import { TEAM_SIZE, newPlayer } from '../systems/player';

/**
 * The single game session: owns the player state, persists it and notifies screens on change.
 * Systems (summon, evolve, rewards) are pure functions over PlayerState; Game wires them up.
 */
type GameEvents = { change: PlayerState; toast: { text: string; kind?: 'info' | 'good' | 'bad' } };

export class Game {
  readonly db = content;
  readonly events = new EventBus<GameEvents>();
  readonly rng = createRng();
  player: PlayerState;
  readonly isNewPlayer: boolean;

  constructor() {
    const { player, isNew } = loadPlayer();
    this.player = player;
    this.isNewPlayer = isNew;
    this.sanitize();
  }

  /** Run a state change, then save and notify. */
  update<T>(fn: (p: PlayerState) => T): T {
    const result = fn(this.player);
    this.sanitize();
    savePlayer(this.player);
    this.events.emit('change', this.player);
    return result;
  }

  toast(text: string, kind: 'info' | 'good' | 'bad' = 'info') {
    this.events.emit('toast', { text, kind });
  }

  hero(uid: string): OwnedHero | undefined {
    return this.player.heroes.find((h) => h.uid === uid);
  }

  teamHeroes(): OwnedHero[] {
    return this.player.team.map((u) => this.hero(u)).filter((h): h is OwnedHero => !!h);
  }

  reset() {
    this.player = newPlayer(this.player.profile.name);
    savePlayer(this.player);
    this.events.emit('change', this.player);
  }

  /** Drops references to heroes that no longer exist and heroes whose data was removed. */
  private sanitize() {
    const p = this.player;
    p.heroes = p.heroes.filter((h) => this.db.heroes.has(h.heroId));
    p.team = [...new Set(p.team)].filter((u) => p.heroes.some((h) => h.uid === u)).slice(0, TEAM_SIZE);
    if (!p.team.length && p.heroes.length) p.team = [p.heroes[0].uid];
  }
}

export const game = new Game();
