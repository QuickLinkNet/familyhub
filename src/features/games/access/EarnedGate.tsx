import { Button } from '@mui/material';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LoadErrorPanel, StatePanel } from '../../../components/molecules/StatePanel';
import { GateWaiting } from '../../../components/organisms/GateMessage';
import { earnedGames, type EarnedGame } from './earnedGames';
import { useOpenGames } from './useGameAccess';

/** Lässt nur hinein, wer dieses Spiel schon spielen darf. Der Server prüft dasselbe bei jeder Runde. */
export function EarnedGate({ game, children }: { game: EarnedGame; children: ReactNode }) {
  const open = useOpenGames();
  if (open.data?.includes(game)) return children;
  if (open.data) {
    return <StatePanel emoji="🔒" title={`${earnedGames[game].title} musst du dir erst verdienen.`} description="Deine Eltern schalten es für dich frei."
      action={<Button component={Link} to="/games" variant="contained">Andere Spiele</Button>} />;
  }
  if (open.isError) return <LoadErrorPanel description="Das Spiel lässt sich gerade nicht öffnen." onRetry={() => void open.refetch()} />;
  return <GateWaiting>Dein Spiel kommt.</GateWaiting>;
}
