/** Turbo und Spezialschläge. Sie kosten Ladung, und die gibt es für gut getroffene Bälle. */
export type Boost = '' | 'turbo' | 'super' | 'tomahawk' | 'cobra' | 'spike' | 'drall' | 'links' | 'rechts' | 'eis';
export interface Trick {
  name: string;
  hint: string;
  icon: string;
  /** Kosten in ganzen Turbo-Feldern. */
  cost: number;
  /** Tempo mal so viel, Abschlagwinkel plus so viele Grad. */
  speed: number;
  loft: number;
  /** Treffzone mal so viel: mehr Wucht verlangt mehr Gefühl. */
  zone: number;
  /** Was nach dem Aufkommen übrig bleibt: 1 rollt wie immer, 0 bleibt liegen. */
  roll: number;
  /** Nur mit Driver und Holz. */
  long: boolean;
  /** Tempo, mit dem der Ball nach dem zweiten Aufkommen zurückspringt (m/s, auf dem Grün). */
  back?: number;
  /** Fester Seitendrall, bei jedem Schläger ein ähnlich weiter Bogen: mehr als 0 zieht im Flug nach rechts. */
  curve?: number;
  /** Wasser trägt wie Eis, solange der Ball schnell genug ist. */
  ice?: boolean;
}
export const TRICKS: Record<Boost, Trick> = {
  '': { name: 'Normal', hint: '', icon: '', cost: 0, speed: 1, loft: 0, zone: 1, roll: 1, long: false },
  turbo: { name: 'Turbo', hint: 'Fliegt weiter', icon: '⚡', cost: 1, speed: 1.12, loft: 1.5, zone: 0.85, roll: 0.7, long: false },
  super: { name: 'Super-Turbo', hint: 'Fliegt viel weiter', icon: '🔥', cost: 2, speed: 1.26, loft: 2.5, zone: 0.7, roll: 0.7, long: false },
  tomahawk: { name: 'Tomahawk', hint: 'Hoch hinaus, bleibt sofort liegen', icon: '💥', cost: 1, speed: 1.06, loft: 20, zone: 0.85, roll: 0, long: false },
  cobra: { name: 'Cobra', hint: 'Erst flach, dann steil nach oben', icon: '🐍', cost: 1, speed: 1.04, loft: -8.5, zone: 0.85, roll: 0.8, long: true },
  spike: { name: 'Spike', hint: 'Steigt, schwebt und stürzt hinab', icon: '☄️', cost: 1, speed: 1.2, loft: 4, zone: 0.8, roll: 0.25, long: true },
  drall: { name: 'Power-Drall', hint: 'Springt auf dem Grün weit zurück', icon: '🌀', cost: 1, speed: 1.02, loft: 3, zone: 0.85, roll: 0.75, long: false, back: 6 },
  links: { name: 'Kurve links', hint: 'Im großen Bogen links herum', icon: '↩️', cost: 1, speed: 1.08, loft: 2, zone: 0.85, roll: 0.7, long: false, curve: 0.3 },
  rechts: { name: 'Kurve rechts', hint: 'Im großen Bogen rechts herum', icon: '↪️', cost: 1, speed: 1.08, loft: 2, zone: 0.85, roll: 0.7, long: false, curve: -0.3 },
  eis: { name: 'Eisschuss', hint: 'Der Ball rutscht übers Wasser', icon: '❄️', cost: 1, speed: 1.02, loft: -2, zone: 0.85, roll: 1, long: false, ice: true },
};
export const BOOSTS = (Object.keys(TRICKS) as Boost[]).filter((b) => b);

/** Ein Feld im Turbo-Balken sind vier Punkte. */
export const SLOT = 4, FULL = 3 * SLOT, START = SLOT;
/** So viel lädt ein Treffer. Putten lädt halb so schnell. */
export const GAIN = { perfect: 2, good: 1, off: 0 } as const;
