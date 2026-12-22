export type MemoryThemeId = 'animals' | 'vehicles' | 'food' | 'nature';
export type MemoryPairCount = 6 | 8 | 12 | 15;

export interface MemoryPair {
  id: string;
  symbol: string;
  label: string;
}

export interface MemoryTheme {
  id: MemoryThemeId;
  symbol: string;
  label: string;
  pairs: MemoryPair[];
}

export interface MemoryDifficulty {
  pairs: MemoryPairCount;
  label: string;
  stars: string;
}

export interface MemoryCard extends MemoryPair {
  cardId: string;
}

export interface MemoryPlayer {
  id: string;
  name: string;
  pairs: number;
}

export interface MemoryGame {
  version: 1;
  status: 'playing' | 'finished';
  theme: MemoryThemeId;
  pairCount: MemoryPairCount;
  players: MemoryPlayer[];
  cards: MemoryCard[];
  flipped: string[];
  matched: string[];
  currentPlayer: number;
  moves: number;
  startedAt: number;
}

const animals: MemoryPair[] = [
  ['dog', '🐶', 'Hund'], ['cat', '🐱', 'Katze'], ['mouse', '🐭', 'Maus'], ['rabbit', '🐰', 'Hase'], ['fox', '🦊', 'Fuchs'],
  ['bear', '🐻', 'Bär'], ['panda', '🐼', 'Panda'], ['koala', '🐨', 'Koala'], ['lion', '🦁', 'Löwe'], ['tiger', '🐯', 'Tiger'],
  ['frog', '🐸', 'Frosch'], ['monkey', '🐵', 'Affe'], ['penguin', '🐧', 'Pinguin'], ['owl', '🦉', 'Eule'], ['butterfly', '🦋', 'Schmetterling']
].map(([id, symbol, label]) => ({ id, symbol, label }));

const vehicles: MemoryPair[] = [
  ['car', '🚗', 'Auto'], ['taxi', '🚕', 'Taxi'], ['bus', '🚌', 'Bus'], ['truck', '🚚', 'Lastwagen'], ['tractor', '🚜', 'Traktor'],
  ['bike', '🚲', 'Fahrrad'], ['scooter', '🛴', 'Roller'], ['train', '🚂', 'Lokomotive'], ['tram', '🚋', 'Straßenbahn'], ['rocket', '🚀', 'Rakete'],
  ['plane', '✈️', 'Flugzeug'], ['helicopter', '🚁', 'Hubschrauber'], ['boat', '⛵', 'Segelboot'], ['ship', '🚢', 'Schiff'], ['fire-engine', '🚒', 'Feuerwehr']
].map(([id, symbol, label]) => ({ id, symbol, label }));

const food: MemoryPair[] = [
  ['apple', '🍎', 'Apfel'], ['pear', '🍐', 'Birne'], ['orange', '🍊', 'Orange'], ['lemon', '🍋', 'Zitrone'], ['banana', '🍌', 'Banane'],
  ['watermelon', '🍉', 'Wassermelone'], ['grapes', '🍇', 'Trauben'], ['strawberry', '🍓', 'Erdbeere'], ['cherries', '🍒', 'Kirschen'], ['carrot', '🥕', 'Karotte'],
  ['corn', '🌽', 'Mais'], ['pretzel', '🥨', 'Brezel'], ['cheese', '🧀', 'Käse'], ['cake', '🍰', 'Kuchen'], ['ice-cream', '🍦', 'Eis']
].map(([id, symbol, label]) => ({ id, symbol, label }));

const nature: MemoryPair[] = [
  ['sun', '☀️', 'Sonne'], ['moon', '🌙', 'Mond'], ['star', '⭐', 'Stern'], ['cloud', '☁️', 'Wolke'], ['rainbow', '🌈', 'Regenbogen'],
  ['snowflake', '❄️', 'Schneeflocke'], ['wave', '🌊', 'Welle'], ['mountain', '⛰️', 'Berg'], ['volcano', '🌋', 'Vulkan'], ['tree', '🌳', 'Baum'],
  ['cactus', '🌵', 'Kaktus'], ['sunflower', '🌻', 'Sonnenblume'], ['tulip', '🌷', 'Tulpe'], ['leaf', '🍂', 'Blatt'], ['mushroom', '🍄', 'Pilz']
].map(([id, symbol, label]) => ({ id, symbol, label }));

export const MEMORY_THEMES: MemoryTheme[] = [
  { id: 'animals', symbol: '🐶', label: 'Tiere', pairs: animals },
  { id: 'vehicles', symbol: '🚒', label: 'Fahrzeuge', pairs: vehicles },
  { id: 'food', symbol: '🍓', label: 'Lecker', pairs: food },
  { id: 'nature', symbol: '🌻', label: 'Natur', pairs: nature }
];

export const MEMORY_DIFFICULTIES: MemoryDifficulty[] = [
  { pairs: 6, label: 'Leicht', stars: '⭐' },
  { pairs: 8, label: 'Mittel', stars: '⭐⭐' },
  { pairs: 12, label: 'Schwer', stars: '⭐⭐⭐' },
  { pairs: 15, label: 'Profi', stars: '⭐⭐⭐⭐' }
];

export function shuffleMemory<T>(values: readonly T[], random: () => number = Math.random): T[] {
  const shuffled = [...values];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const target = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[target]] = [shuffled[target], shuffled[index]];
  }
  return shuffled;
}

function cleanPlayerName(name: string, index: number): string {
  return name.trim().slice(0, 20) || `Spieler ${index + 1}`;
}

export function createMemoryGame(themeId: MemoryThemeId, pairCount: MemoryPairCount, names: string[], random: () => number = Math.random): MemoryGame {
  const theme = MEMORY_THEMES.find(entry => entry.id === themeId) ?? MEMORY_THEMES[0];
  const selected = shuffleMemory(theme.pairs, random).slice(0, pairCount);
  const cards = shuffleMemory(selected.flatMap(pair => [
    { ...pair, cardId: `${pair.id}-a` },
    { ...pair, cardId: `${pair.id}-b` }
  ]), random);
  const playerNames = names.length > 0 ? names.slice(0, 4) : ['Spieler 1'];
  return {
    version: 1,
    status: 'playing',
    theme: theme.id,
    pairCount,
    players: playerNames.map((name, index) => ({ id: `player-${index + 1}`, name: cleanPlayerName(name, index), pairs: 0 })),
    cards,
    flipped: [],
    matched: [],
    currentPlayer: 0,
    moves: 0,
    startedAt: Date.now()
  };
}

export function resolveMemoryPair(game: MemoryGame): { game: MemoryGame; isMatch: boolean } {
  if (game.flipped.length !== 2) return { game, isMatch: false };
  const [firstId, secondId] = game.flipped;
  const first = game.cards.find(card => card.cardId === firstId);
  const second = game.cards.find(card => card.cardId === secondId);
  const isMatch = Boolean(first && second && first.id === second.id);
  if (!isMatch) {
    return {
      isMatch,
      game: { ...game, flipped: [], currentPlayer: (game.currentPlayer + 1) % game.players.length }
    };
  }
  const matched = [...game.matched, firstId, secondId];
  return {
    isMatch,
    game: {
      ...game,
      status: matched.length === game.cards.length ? 'finished' : 'playing',
      flipped: [],
      matched,
      players: game.players.map((player, index) => index === game.currentPlayer ? { ...player, pairs: player.pairs + 1 } : player)
    }
  };
}

export function isMemoryGame(value: unknown): value is MemoryGame {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<MemoryGame>;
  return candidate.version === 1
    && (candidate.status === 'playing' || candidate.status === 'finished')
    && MEMORY_THEMES.some(theme => theme.id === candidate.theme)
    && MEMORY_DIFFICULTIES.some(difficulty => difficulty.pairs === candidate.pairCount)
    && Array.isArray(candidate.players) && candidate.players.length >= 1 && candidate.players.length <= 4
    && candidate.players.every(player => typeof player?.id === 'string' && typeof player.name === 'string' && typeof player.pairs === 'number')
    && Array.isArray(candidate.cards) && candidate.cards.length === Number(candidate.pairCount) * 2
    && candidate.cards.every(card => typeof card?.cardId === 'string' && typeof card.id === 'string' && typeof card.symbol === 'string' && typeof card.label === 'string')
    && Array.isArray(candidate.flipped) && candidate.flipped.length <= 2 && candidate.flipped.every(id => typeof id === 'string')
    && Array.isArray(candidate.matched) && candidate.matched.every(id => typeof id === 'string')
    && typeof candidate.currentPlayer === 'number' && candidate.currentPlayer >= 0 && candidate.currentPlayer < candidate.players.length
    && typeof candidate.moves === 'number'
    && typeof candidate.startedAt === 'number';
}
