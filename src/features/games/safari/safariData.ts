export const safariAssets = `${import.meta.env?.BASE_URL ?? '/'}games/safari/`;
export const spriteUrl = (sprite: Sprite) => `${safariAssets}${sprite}.webp`;

export type Sprite = 'banana' | 'stone' | 'red' | 'yellow' | 'blue' | 'purple' | 'leaf' | 'stripe' | 'drop' | 'bucket' | 'crystal' | 'star';
export type ChapterId = 1 | 2 | 3 | 4 | 5 | 6;
export type FunGame = 'memory' | 'balloons';
export type Point = { x: number; y: number };
export type Slot = Point & { sprite: Sprite; filled?: boolean; preview?: boolean };
export type Mission = { voice: string; slots: Slot[]; options: Sprite[]; tray: Point; size: number; buckets?: Point[] };
export type Chapter = { id: ChapterId; name: string; scene: string; stars: 1 | 2; map: Point; voice: string; missions: Mission[] };

export const spriteNames: Record<Sprite, string> = {
  banana: 'Banane', stone: 'Stein', red: 'rote Blume', yellow: 'gelbe Blume', blue: 'blaue Blume',
  purple: 'lila Blume', leaf: 'Blatt', stripe: 'Zebramuster', drop: 'Wassertropfen', bucket: 'Eimer',
  crystal: 'Kristall', star: 'Stern'
};

const row = (sprites: Sprite[], y: number, x1: number, x2: number): Slot[] =>
  sprites.map((sprite, index) => ({ sprite, x: x1 + index * (x2 - x1) / Math.max(1, sprites.length - 1), y }));

function distribute(sprite: Sprite, positions: Point[], filled: number[], voice: string, tray: Point, size: number, preview = false): Mission {
  return {
    voice, slots: positions.map((point, index) => ({ ...point, sprite, filled: filled.includes(index), preview })),
    options: positions.filter((_, index) => !filled.includes(index)).map(() => sprite), tray, size
  };
}

const monkeys = [{ x: 34.3, y: 49 }, { x: 55.8, y: 48.5 }, { x: 77.3, y: 49.5 }];
const garden = [{ x: 34, y: 50 }, { x: 57, y: 50 }, { x: 81, y: 50 }];
const tray = { x: 59, y: 81 };
const flowers = (kinds: Sprite[], voice: string): Mission => ({
  voice, slots: garden.map((position, i) => ({ ...position, sprite: kinds[i], preview: true })),
  options: [kinds[1], kinds[2], kinds[0]], tray, size: 12
});

function pattern(sequence: Sprite[], missing: number[], voice: string): Mission {
  return {
    voice,
    slots: row(sequence, 56, 30, 82).map((slot, index) => ({ ...slot, filled: !missing.includes(index) })),
    options: [sequence[missing[0]], sequence.find(item => item !== sequence[missing[0]])!, ...missing.slice(1).map(index => sequence[index])],
    tray: { x: 59, y: 81 }, size: sequence.length > 4 ? 9 : 11
  };
}

function water(total: number, filled: number, voice: string): Mission {
  const slots = row(Array.from({ length: total }, () => 'drop'), 55, 33, 82);
  return {
    voice, slots: slots.map((slot, index) => ({ ...slot, filled: index < filled, preview: true })),
    options: Array.from({ length: total - filled }, () => 'drop'), tray, size: 9
  };
}

const splitWater = (left: number, right: number, voice: string): Mission => {
  const leftSlots = row(Array.from({ length: left }, () => 'drop'), 46, 34, 46);
  const rightSlots = row(Array.from({ length: right }, () => 'drop'), 46, 65, 83);
  return {
    voice, slots: [...leftSlots, ...rightSlots].map(slot => ({ ...slot, preview: true })),
    options: Array.from({ length: left + right }, () => 'drop'), tray, size: 8,
    buckets: [{ x: 43, y: 61 }, { x: 74, y: 61 }]
  };
};

const stones = (count: number, filled: number[], voice: string): Mission =>
  distribute('stone', row(Array.from({ length: count }, () => 'stone'), 57, 30, 82), filled, voice, tray, 11, true);

export const chapters: Chapter[] = [
  {
    id: 1, name: 'Affenwald', scene: 'monkeys', stars: 1, map: { x: 15, y: 76 }, voice: 'chapter1',
    missions: [
      distribute('banana', monkeys, [0, 1], 'monkeys1', tray, 10),
      distribute('banana', monkeys, [1], 'monkeys2', tray, 10),
      distribute('banana', monkeys, [], 'monkeys3', tray, 10)
    ]
  },
  {
    id: 2, name: 'Schildkrötenfluss', scene: 'river', stars: 1, map: { x: 39, y: 76 }, voice: 'chapter2',
    missions: [stones(3, [0], 'river1'), stones(4, [1], 'river2'), stones(5, [], 'river3')]
  },
  {
    id: 3, name: 'Blumenwiese', scene: 'meadow', stars: 1, map: { x: 61, y: 65 }, voice: 'chapter3',
    missions: [
      flowers(['red', 'yellow', 'blue'], 'flowers1'),
      flowers(['purple', 'blue', 'yellow'], 'flowers2'),
      flowers(['yellow', 'red', 'purple'], 'flowers3')
    ]
  },
  {
    id: 4, name: 'Zebrapfad', scene: 'zebra', stars: 1, map: { x: 42, y: 49 }, voice: 'chapter4',
    missions: [
      pattern(['leaf', 'stripe', 'leaf', 'stripe'], [3], 'zebra1'),
      pattern(['stripe', 'leaf', 'stripe', 'leaf', 'stripe'], [4], 'zebra2'),
      pattern(['leaf', 'leaf', 'stripe', 'leaf', 'leaf', 'stripe'], [5], 'zebra3')
    ]
  },
  {
    id: 5, name: 'Elefantensee', scene: 'elephant', stars: 2, map: { x: 66, y: 35 }, voice: 'chapter5',
    missions: [water(4, 2, 'water1'), water(5, 2, 'water2'), splitWater(2, 3, 'water3'), water(6, 3, 'water4')]
  },
  {
    id: 6, name: 'Kristallhöhle', scene: 'cave', stars: 2, map: { x: 85, y: 27 }, voice: 'chapter6',
    missions: [
      distribute('crystal', row(['crystal', 'crystal', 'crystal', 'crystal'], 54, 35, 83), [0], 'cave1', tray, 11, true),
      pattern(['star', 'crystal', 'star', 'crystal', 'star'], [4], 'cave2'),
      { voice: 'cave3', slots: row(['crystal', 'star', 'crystal'], 54, 36, 82).map(slot => ({ ...slot, preview: true })), options: ['star', 'crystal', 'crystal'], tray, size: 12 },
      pattern(['star', 'star', 'crystal', 'star', 'star', 'crystal'], [4, 5], 'cave4')
    ]
  }
];

export function getChapter(id: ChapterId): Chapter {
  return chapters[id - 1];
}

export interface SafariProgress {
  completed: ChapterId[];
  stars: number;
  unlockedGames: FunGame[];
  awardedStars?: number;
}

export function calculateProgress(completed: ChapterId[]): SafariProgress {
  const unique = chapters.filter(chapter => completed.includes(chapter.id));
  const stars = unique.reduce((sum, chapter) => sum + chapter.stars, 0);
  return { completed: unique.map(chapter => chapter.id), stars, unlockedGames: stars >= 6 ? ['memory', 'balloons'] : stars >= 3 ? ['memory'] : [] };
}

export function chapterAvailable(progress: SafariProgress, chapter: ChapterId) {
  return chapter === 1 || progress.completed.includes((chapter - 1) as ChapterId);
}

export function shuffled<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function replayMission(mission: Mission): Mission {
  // Swap the already supplied items in the distribution tasks, and vary choices.
  const sameSprite = mission.slots.every(slot => slot.sprite === mission.slots[0].sprite);
  const initial = mission.slots.filter(slot => slot.filled).length;
  const filled = shuffled(mission.slots.map((_, i) => i)).slice(0, initial);
  if (mission.voice.startsWith('zebra') || mission.voice === 'cave2' || mission.voice === 'cave4') {
    const swap = (sprite: Sprite): Sprite => ({ leaf: 'stripe', stripe: 'leaf', star: 'crystal', crystal: 'star' } as Partial<Record<Sprite, Sprite>>)[sprite] ?? sprite;
    return { ...mission, voice: 'patternReplay', slots: mission.slots.map(slot => ({ ...slot, sprite: swap(slot.sprite) })), options: shuffled(mission.options.map(swap)) };
  }
  if (mission.voice.startsWith('flowers')) {
    const colors = shuffled(mission.slots.map(slot => slot.sprite));
    return { ...mission, slots: mission.slots.map((slot, i) => ({ ...slot, sprite: colors[i] })), options: shuffled(colors) };
  }
  return {
    ...mission, options: shuffled(mission.options),
    slots: sameSprite ? mission.slots.map((slot, i) => ({ ...slot, filled: filled.includes(i) })) : mission.slots
  };
}
