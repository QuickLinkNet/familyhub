import { FormatListBulletedRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import type { MealRecipe } from '../../meals/types/meal';
import type { DinnerTable } from '../hooks/useDinnerTable';
import type { MealPoll } from '../types/poll';
import { winnerCall } from '../utils/slots';
import { RunnersUp } from './RunnersUp';
import { WinnerPlate } from './WinnerPlate';
import { WinnerReceipt } from './WinnerReceipt';

interface WinnerSceneProps {
  poll: MealPoll;
  winner: MealRecipe;
  table: DinnerTable;
  onPlan: (recipe: MealRecipe) => void;
  onAgain: () => void;
}

/** Treffer: Das Gericht steht auf dem Tisch, Plan und Einkauf sind schon erledigt. */
export function WinnerScene({ poll, winner, table: { members, recipes, isAdult, now }, onPlan, onAgain }: WinnerSceneProps) {
  const navigate = useNavigate();
  return (
    <div className="fh-winner">
      <header role="status"><p>{winnerCall(poll.date, now)}</p><h1>{winner.title}</h1></header>
      <WinnerPlate recipe={winner} fans={members.filter(member => poll.fans.includes(member.id))} />
      <div className="fh-winner-done">
        <WinnerReceipt poll={poll} />
        <div className="fh-winner-actions">
          <Button variant="contained" onClick={() => navigate('/meals')}>Zum Essensplan</Button>
          <Button startIcon={<FormatListBulletedRounded />} onClick={() => navigate(`/meals?rezept=${winner.id}`)}>Rezept ansehen</Button>
          {isAdult && <Button className="is-quiet" onClick={onAgain}>Neue Runde</Button>}
        </div>
      </div>
      <RunnersUp entries={poll.runnersUp} recipes={recipes} voters={members.length} onPlan={isAdult ? onPlan : undefined} />
    </div>
  );
}
