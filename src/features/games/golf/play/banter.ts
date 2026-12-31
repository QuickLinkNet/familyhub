import * as THREE from 'three';
import type { Hud } from '../hud/hud';
import { Tags } from '../hud/tags';
import type { Aiming, Drift } from '../model/aiming';
import type { Advice } from '../model/caddie';
import { EMOTES } from '../model/emotes';
import type { EmoteId } from '../model/emotes';
import type { Course, Flight, Wind } from '../model/flight';
import type { Outcome } from '../model/round';
import { HOW, reactionTo, tipFor } from '../model/tips';
import type { Sound } from '../sound/sound';
import type { Actors } from './actors';
import type { Player } from './referee';

interface Line { at: THREE.Vector3; over: () => THREE.Vector3 | null; left: number }
/** Sekunden: Tipp vor dem Schlag, Kommentar danach, Gruß. */
const TIP = 5.5, WORD = 2.6, HELLO = 2.6;

/** Was gesagt wird: Tipps und Kommentare des Tierchens, Grüße der anderen. Jede Blase hängt an dem, der spricht. */
export class Banter {
  private readonly tags: Tags;
  private readonly lines = new Map<string, Line>();
  private readonly hud: Hud;
  private readonly sound: Sound;
  private readonly actors: Actors;
  /** Zählt mit, damit sich die Sätze abwechseln. */
  private n = 0;
  /** Tipp, der noch auf das Tierchen wartet: im Laufen spricht es nicht. */
  private next: string | null = null;
  constructor(hud: Hud, sound: Sound, actors: Actors) { this.hud = hud; this.sound = sound; this.actors = actors; this.tags = new Tags(hud.root); }

  private say(id: string, text: string, over: Line['over'], seconds: number, tone: 'talk' | 'greeting' = 'talk'): void {
    const at = over();
    if (!at) return;
    this.lines.set(id, { at, over, left: seconds });
    this.tags.set(id, null); this.tags.set(id, { at, text, tone });
  }
  private hush(id: string): void { this.lines.delete(id); this.tags.set(id, null); }
  private readonly overPal = () => this.actors.pal.head;

  /** Vor dem eigenen Schlag. */
  tip(course: Course, state: Aiming, wind: Wind, advice: Advice): void { this.hush('pal'); this.next = tipFor(course, state, wind, advice, this.n++); }
  /** Jemand tippt auf die Bahn und wundert sich, dass nichts passiert. */
  explain(): void { this.next = null; this.say('pal', HOW, this.overPal, TIP); }
  quiet(): void { this.hush('pal'); this.next = null; }
  /** Der Ball liegt: das Tierchen flitzt hin und sagt etwas dazu. */
  react(outcome: Outcome, flight: Flight, putting: boolean, far: number, drift: Drift | null): void {
    const { feeling, text } = reactionTo(outcome, flight, putting, far, this.n++, drift), { pal } = this.actors;
    if (outcome.kind !== 'holed') pal.land(flight.rest, feeling);
    this.say('pal', text, this.overPal, WORD);
    if (feeling !== 'calm') this.sound.play(feeling === 'joy' ? 'yip' : 'aww', 0.55);
  }
  /** Ein Gruß: am Bild der Person und, wenn sie zu sehen ist, auch über der Figur. */
  greet(players: Player[], seat: number, emote: EmoteId): void {
    const { icon } = EMOTES[emote], over = this.actors.greet(players[seat].who);
    this.hud.greet(seat, icon);
    if (over) this.say(`seat${seat}`, icon, over, HELLO, 'greeting');
    this.sound.play('pop', 0.7, 1.25);
  }
  tick(dt: number, camera: THREE.PerspectiveCamera): void {
    if (this.next && this.actors.pal.settled) { this.say('pal', this.next, this.overPal, TIP); this.next = null; }
    for (const [id, line] of this.lines) {
      const at = line.over();
      if ((line.left -= dt) < 0 || !at) { this.hush(id); continue; }
      line.at.copy(at);
    }
    this.tags.place(camera);
  }
}
