import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { EarnedGate } from '../access/EarnedGate';
import { GameSaveGate } from '../progress/GameSaveGate';
import { GolfGame } from './GolfGame';

/** Windinsel Golf: allein üben oder reihum mit bis zu vier Personen, jede am eigenen Gerät. */
export function GolfPage({ demo = false }: { demo?: boolean }) {
  const { user } = useCurrentUser();
  if (demo) return <GameSaveGate game="golf" demo>{saved => <GolfGame demo saved={saved} me={{ id: 'demo', name: 'Miriam' }} />}</GameSaveGate>;
  if (!user) return null;
  return <EarnedGate game="golf"><GameSaveGate game="golf" demo={false}>{saved => <GolfGame saved={saved} me={user} />}</GameSaveGate></EarnedGate>;
}
