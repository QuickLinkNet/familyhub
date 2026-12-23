export const slots = ['face', 'feet', 'tail'] as const;
export type Slot = typeof slots[number];

export const parts = {
  trunk: { name: 'Elefantenrüssel', hint: '💧', verb: 'Wasser spritzen!', effect: 'water', word: 'Rüssel' },
  croc: { name: 'Krokodilschnauze', hint: '🍃', verb: 'Blätter pusten!', effect: 'wind', word: 'Schnapp' },
  bubbles: { name: 'Seifenblasennase', hint: '🫧', verb: 'Blasen niesen!', effect: 'bubble', word: 'Blubber' },
  kangaroo: { name: 'Kängurubeine', hint: '🦘', verb: 'Rüberhüpfen!', effect: 'hop', word: 'Hops' },
  skates: { name: 'Rollschuhe', hint: '🛼', verb: 'Rüberflitzen!', effect: 'roll', word: 'Flitz' },
  springs: { name: 'Federfüße', hint: '🌀', verb: 'Boing machen!', effect: 'bounce', word: 'Boing' },
  rotor: { name: 'Propeller-Popo', hint: '🌪️', verb: 'Abheben!', effect: 'spin', word: 'Wirbel' },
  drum: { name: 'Trommelschwanz', hint: '🥁', verb: 'Alle tanzen!', effect: 'drum', word: 'Trommel' },
  rocket: { name: 'Raketen-Popo', hint: '🚀', verb: 'Rakete starten!', effect: 'zoom', word: 'Flämmchen' }
} as const;

export type Part = keyof typeof parts;
export type Power = typeof parts[Part]['effect'];
export type Players = 1 | 2;

export const partChoices = {
  face: ['trunk', 'croc', 'bubbles'],
  feet: ['kangaroo', 'skates', 'springs'],
  tail: ['rotor', 'drum', 'rocket']
} as const satisfies Record<Slot, readonly Part[]>;

export const slotLabels: Record<Slot, { label: string; icon: string; prompt: string }> = {
  face: { label: 'Gesicht', icon: '👀', prompt: 'Was bekommt dein Tier für ein Gesicht?' },
  feet: { label: 'Füße', icon: '🐾', prompt: 'Womit kommt es vom Fleck?' },
  tail: { label: 'Schwanz', icon: '💫', prompt: 'Welches Teil kommt hinten dran?' }
};

/** When the next game starts, let the other child pick first. */
export function turnLabel(players: Players, turn: number, starter: number) {
  return players === 2 ? `Kind ${(turn + starter) % 2 + 1} ist dran` : 'Du bist dran';
}

export const trials = [
  { title: 'Hallo, Zebra!', scene: 'zebra', prompt: 'Überrasch das Zebra!', next: 'Zur Pfütze' },
  { title: 'Die Riesenpfütze', scene: 'river', prompt: 'Wie kommst du da rüber?', next: 'Zur Bananenparty' },
  { title: 'Die Bananenparty', scene: 'meadow', prompt: 'Bring die Party in Schwung!', next: 'Zum Partytanz' }
] as const;
