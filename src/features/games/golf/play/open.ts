import { Hud } from '../hud/hud';
import s from '../hud/hud.module.css';
import { mapPicture } from '../hud/snapshot';
import { addTools } from '../hud/tools';
import { addEmotes } from '../hud/emotes';
import { Sound } from '../sound/sound';
import { loadFields } from '../world/fields';
import { buildStage } from '../world/stage';
import type { Stage } from '../world/stage';
import { Actors } from './actors';
import type { Bag } from './bag';
import { Match } from './match';
import type { Referee } from './referee';
import type { Tally } from './tally';

export interface Course { dispose: () => void }
export interface Handlers { bag: Bag; onBack: () => void; onEnded: (tally: Tally) => void }
/** Kurz Luft holen, damit die Ladeanzeige weiterhüpft. */
const breathe = () => new Promise((go) => setTimeout(go));

/**
 * Baut die Bahn in `host` auf und startet das Spiel. Reihenfolge zählt: zuerst baut die Grafikkarte alle
 * Programme gleichzeitig, danach kostet kein erstes Bild mehr extra. `signal` bricht jederzeit sauber ab.
 */
export async function openCourse(host: HTMLElement, referee: Referee, signal: AbortSignal, { bag, onBack, onEnded }: Handlers): Promise<Course> {
  const clean: (() => void)[] = [], dispose = () => { for (const f of clean.splice(0).reverse()) f(); };
  const pause = async <T>(work: Promise<T>): Promise<T> => { const value = await work; signal.throwIfAborted(); return value; };
  try {
    const fields = await pause(loadFields(referee.legs[referee.leg].hole, signal));
    const canvas = document.createElement('canvas');
    canvas.className = s.world;
    host.append(canvas); clean.push(() => canvas.remove());
    // Tablets und Handys bekommen die leichtere Stufe
    const stage = buildStage(canvas, matchMedia('(pointer: coarse)').matches ? 'tablet' : 'voll', fields);
    clean.push(() => stage.dispose());
    stage.tick(3);
    await pause(stage.ready());
    const picture = mapPicture(stage, [stage.clouds, stage.lawn.group]), actors = new Actors(stage);
    for (const player of referee.players) { await pause(breathe()); actors.prepare(player); }
    await pause(breathe());
    const hud = new Hud(host, fields.hole, picture), sound = new Sound();
    clean.push(() => hud.root.remove(), () => sound.dispose());
    const match = new Match(stage, sound, hud, referee, actors, { bag, ended: onEnded });
    clean.push(() => match.dispose());
    addTools(hud.root, stage, sound, match, onBack);
    if (referee.greet) addEmotes(hud.root, (emote) => { match.greet(referee.players.findIndex((p) => p.mine), emote); referee.greet!(emote); });
    await pause(stage.ready());
    await pause(match.warm());
    clean.push(run(stage, match));
    if (import.meta.env.DEV) Object.assign(window, { golf: { stage, match, referee } });
    return { dispose };
  } catch (error) { dispose(); throw error; }
}

/** Spielschleife. Beim Warten auf andere genügt jedes zweite Bild, im Hintergrund steht alles still. */
function run(stage: Stage, match: Match): () => void {
  let last = performance.now(), id = 0, odd = false;
  const loop = (now: number) => {
    id = requestAnimationFrame(loop);
    odd = !odd;
    if (match.calm && odd) return;
    const ms = now - last;
    last = now;
    if (!match.calm) match.pace.note(ms, match.steady);
    match.frame(Math.min(0.05, ms / 1000));
  };
  match.frame(0.016);
  id = requestAnimationFrame(loop);
  return () => { cancelAnimationFrame(id); stage.renderer.setAnimationLoop(null); };
}
