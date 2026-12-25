export const balloonSymbols = {
  star: { icon: '★', label: 'Stern', plural: 'Sterne', balloon: 'Sternballon' },
  heart: { icon: '♥', label: 'Herz', plural: 'Herzen', balloon: 'Herzballon' },
  moon: { icon: '☾', label: 'Mond', plural: 'Monde', balloon: 'Mondballon' },
  flower: { icon: '✿', label: 'Blume', plural: 'Blumen', balloon: 'Blumenballon' },
  gold: { icon: '✦', balloon: 'Goldballon' }
} as const;

type BalloonSymbol = keyof typeof balloonSymbols;
type TargetSymbol = Exclude<BalloonSymbol, 'gold'>;
export type BalloonPace = 'calm' | 'quick';
export type BalloonPlayers = 1 | 2;

const targetSymbols: TargetSymbol[] = ['star', 'heart', 'moon', 'flower'];
export const balloonMissions = [
  { title: 'Hallo, Ballons!', scene: 'zebra', symbols: ['star', 'heart'], solo: 4, team: 3, calm: 10, quick: 7 },
  { title: 'Bunte Überraschung', scene: 'meadow', symbols: ['moon', 'flower'], solo: 5, team: 4, calm: 9, quick: 6 },
  { title: 'Das große Finale', scene: 'finale', symbols: ['flower', 'star'], solo: 6, team: 5, calm: 8, quick: 5 }
] as const;

interface BalloonGoal {
  symbol: TargetSymbol;
  count: number;
  need: number;
}

export interface BalloonFlight {
  id: number;
  symbol: BalloonSymbol;
  cycle: number;
  phase: number;
}

export interface BalloonWave {
  goals: BalloonGoal[];
  flights: BalloonFlight[];
  nextId: number;
  goldShown: boolean;
  gold: number;
}

export type BalloonHit = 'target' | 'gold' | 'try-again';

export function makeBalloonWave(index: number, players: BalloonPlayers, random: number): BalloonWave {
  const mission = balloonMissions[index];
  const need = players === 1 ? mission.solo : mission.team;
  const goals = mission.symbols.slice(0, players).map(symbol => ({ symbol, count: 0, need }));
  const decoys = targetSymbols.filter(symbol => !goals.some(goal => goal.symbol === symbol));
  const symbols = players === 1
    ? [goals[0].symbol, decoys[0], goals[0].symbol, decoys[1]]
    : [goals[0].symbol, decoys[0], decoys[1], goals[1].symbol];
  const rotation = Math.floor(random * symbols.length);

  return {
    goals,
    flights: symbols.map((_, lane) => ({
      id: lane, symbol: symbols[(lane + rotation) % symbols.length], cycle: 0,
      phase: [.13, .39, .24, .49][lane]
    })),
    nextId: symbols.length,
    goldShown: false,
    gold: 0
  };
}

export function balloonWaveComplete(wave: BalloonWave): boolean {
  return wave.goals.every(goal => goal.count === goal.need);
}

export function balloonHit(wave: BalloonWave, symbol: BalloonSymbol): BalloonHit {
  if (symbol === 'gold') return 'gold';
  return wave.goals.some(goal => goal.symbol === symbol && goal.count < goal.need) ? 'target' : 'try-again';
}

/** Replacements always keep one balloon available for each unfinished goal, even without motion. */
export function replaceBalloon(wave: BalloonWave, lane: number, id: number, caught: boolean, random: number): BalloonWave {
  const flight = wave.flights[lane];
  if (!flight || flight.id !== id || balloonWaveComplete(wave)) return wave;

  const hit = balloonHit(wave, flight.symbol);
  if (caught && hit === 'try-again') return wave;

  const goals = wave.goals.map(goal => caught && hit === 'target' && goal.symbol === flight.symbol
    ? { ...goal, count: goal.count + 1 }
    : goal);
  const remaining = goals.filter(goal => goal.count < goal.need);
  const missingGoal = remaining.find(goal => !wave.flights.some((other, index) => index !== lane && other.symbol === goal.symbol));
  const total = goals.reduce((sum, goal) => sum + goal.count, 0);
  const bonusReady = !wave.goldShown && total >= 2 && remaining.length > 0;
  const decoys = targetSymbols.filter(symbol => !remaining.some(goal => goal.symbol === symbol));
  const choices = [...remaining.map(goal => goal.symbol), ...remaining.map(goal => goal.symbol), ...decoys];
  const bonusLane = bonusReady ? wave.flights.findIndex((other, index) => index !== lane
    && !remaining.some(goal => goal.symbol === other.symbol)) : -1;
  const nextSymbol = missingGoal?.symbol ?? choices[Math.floor(choices.length * random)];

  return {
    ...wave,
    goals,
    flights: wave.flights.map((other, index) => {
      if (index === lane) return { id: wave.nextId, symbol: nextSymbol, cycle: 1 - flight.cycle, phase: 0 };
      if (index === bonusLane) return { ...other, id: wave.nextId + 1, symbol: 'gold' };
      return other;
    }),
    nextId: wave.nextId + (bonusLane >= 0 ? 2 : 1),
    goldShown: wave.goldShown || bonusLane >= 0,
    gold: wave.gold + Number(caught && hit === 'gold')
  };
}
