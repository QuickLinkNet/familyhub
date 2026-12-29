import type { Spot } from './course.ts';
import type { Kind } from './forest.ts';

/** Was in der Landschaft steht. Farben als Paar: Wand und Dach, Streifen A und B. */
export interface Decor {
  mill?: Spot & { scale: number; turn: number };
  /** Der Leuchtturm wirft abends seinen Strahl. */
  tower: Spot & { scale: number };
  houses: { x: number; z: number; wall: string; roof: string; turn: number }[];
  balloons: { x: number; y: number; z: number; scale: number; tones: [string, string] }[];
  boats: { x: number; z: number; scale: number; turn: number; sail: string }[];
  /** Laternen entlang der Bahn. Die ersten beiden stehen klein am Abschlag. */
  posts: [number, number][];
  /** Rund um diese Orte wird gespielt: hier bekommen die Bäume volle Blätter. */
  places: (Spot & { r: number })[];
  forest: {
    /** Gleicher Same, also steht auf jedem Gerät dasselbe. */
    seed: number;
    /** Rechteck, in dem etwas wächst: Breite um x = 0, dann z von und bis. */
    wide: number; from: number; to: number;
    /** Ab hier wird es rosa, darunter golden (Rauschen von 0 bis 1). */
    pink: number; gold: number;
    /** Anteil der Palmen am Strand. */
    palms: number;
    /** Diese Flächen bleiben frei, damit man die Fahne sieht. */
    open: (x: number, z: number) => boolean;
    /** Von Hand gesetzt. */
    hand: [Kind, number, number, number][];
  };
}
