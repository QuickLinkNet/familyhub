import type { ReactNode } from 'react';
import { GateWaiting } from '../../../components/organisms/GateMessage';
import type { GameName } from './gameKeeper';
import { useGameSave, type GameSave } from './useGameSave';

/** Öffnet ein Spiel erst, wenn der Spielstand da ist. */
export function GameSaveGate({ game, demo, children }: { game: GameName; demo: boolean; children: (save: GameSave) => ReactNode }) {
  const save = useGameSave(game, demo);
  return save ? children(save) : <GateWaiting>Dein Spielstand kommt.</GateWaiting>;
}
