import type { BattleEvent } from '../combat/battle';

/**
 * Turns battle events into the text bar's two lines: what is happening, and what it did.
 * Hits add up, so a six-hit skill reads as one growing total instead of six flickering messages.
 */
export interface Narration { main: string; detail: string }

interface Named { name: string; side: 'hero' | 'enemy'; abilities?: { attack: string } }

const short = (name: string) => name.split(',')[0];

export class Narrator {
  private line: Narration = { main: '', detail: '' };
  private damage = new Map<string, number>();
  private healed = new Map<string, number>();
  private fallen: string[] = [];
  private notes = new Set<string>();

  constructor(private readonly unit: (id: string) => Named | undefined) {}

  /** The new text after this event, or null when the event has nothing to say. */
  tell(e: BattleEvent): Narration | null {
    switch (e.type) {
      case 'wave_start':
        return this.say(e.wave === 1 ? 'Enemies block the way!' : `Wave ${e.wave} of ${e.totalWaves}!`,
          `${[...new Set(e.enemies.map((u) => short(u.name)))].join(', ')} ${e.enemies.length > 1 ? 'appear' : 'appears'}`);
      case 'action': {
        const who = this.name(e.actor);
        const basic = e.kind === 'attack' || (e.kind === 'enemy' && this.unit(e.actor)?.abilities?.attack === e.abilityId);
        if (basic) return this.say(e.targets.length === 1 ? `${who} attacks ${this.name(e.targets[0])}!` : `${who} attacks!`);
        return this.say(e.kind === 'ultimate' ? `${who} unleashes ${e.name}!` : `${who} used ${e.name}!`);
      }
      case 'hit':
        this.damage.set(e.target, (this.damage.get(e.target) ?? 0) + e.damage);
        if (e.crit) this.notes.add('Critical!');
        if (e.matchup === 'weak') this.notes.add('Weak point!');
        return this.detail();
      case 'heal':
        if (e.amount > 0) this.healed.set(e.target, (this.healed.get(e.target) ?? 0) + e.amount);
        return e.amount > 0 ? this.detail() : null;
      case 'buff':
        this.notes.add(`${e.stat.toUpperCase()} ${e.amount > 0 ? 'up' : 'down'}`);
        return this.detail();
      case 'ko':
        this.fallen.push(short(this.name(e.target)));
        return this.detail();
      case 'item': return this.say(`${e.name} used!`);
      case 'revive': return this.say(`${this.name(e.target)} is back on their feet!`);
      case 'victory': return this.say('Victory!', 'The field is yours');
      case 'defeat': return this.say('Defeat…', 'Your team has fallen');
      default: return null;
    }
  }

  private name(id: string) { return short(this.unit(id)?.name ?? '???'); }

  private say(main: string, detail = ''): Narration {
    this.damage.clear(); this.healed.clear(); this.notes.clear(); this.fallen = [];
    this.line = { main, detail };
    return this.line;
  }

  private detail(): Narration {
    const parts: string[] = [];
    const sum = (m: Map<string, number>) => [...m.values()].reduce((a, b) => a + b, 0).toLocaleString('en-US');
    const whom = (m: Map<string, number>) => {
      const ids = [...m.keys()];
      return ids.length === 1 ? this.name(ids[0]) : `${ids.length} ${this.unit(ids[0])?.side === 'hero' ? 'allies' : 'enemies'}`;
    };
    if (this.damage.size) parts.push(`${sum(this.damage)} damage to ${whom(this.damage)}`);
    if (this.healed.size) parts.push(`${sum(this.healed)} HP restored to ${whom(this.healed)}`);
    if (this.fallen.length) parts.push(`${this.fallen.join(' and ')} ${this.fallen.length > 1 ? 'fall' : 'falls'}!`);
    parts.push(...this.notes);
    this.line = { main: this.line.main, detail: parts.join(' · ') };
    return this.line;
  }
}
