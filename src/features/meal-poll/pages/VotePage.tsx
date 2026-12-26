import { Button, CircularProgress } from '@mui/material';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UndoToast } from '../../../components/molecules/UndoToast';
import { useTimedMessage } from '../../../hooks/useTimedMessage';
import { errorMessage } from '../../../utils/errorMessage';
import { MealPlanDialog, type PlanTarget } from '../../meals/components/MealPlanDialog';
import { DishDeck } from '../components/DishDeck';
import { PollAdultActions } from '../components/PollAdultActions';
import { PollStart } from '../components/PollStart';
import { TableStage } from '../components/TableStage';
import { TieChoice } from '../components/TieChoice';
import { WinnerScene } from '../components/WinnerScene';
import { useDinnerTable } from '../hooks/useDinnerTable';
import { useMealPollActions } from '../hooks/useMealPoll';
import { suggestedSlot } from '../utils/slots';

/** „Was essen wir?“: starten, wischen, Treffer. Alle Geräte zeigen dieselbe Runde. */
export function VotePage() {
  const navigate = useNavigate();
  const table = useDinnerTable();
  const { start, vote, count, choose, close } = useMealPollActions();
  const [failure, setFailure] = useTimedMessage();
  const [planning, setPlanning] = useState<PlanTarget | null>(null);
  const { poll, isAdult, now, slots, lists, members, recipes, byId } = table;
  const winner = poll?.winnerId ? recipes.find(recipe => recipe.id === poll.winnerId) : undefined;
  const failed = (fallback: string) => ({ onError: (cause: unknown) => setFailure(errorMessage(cause, fallback)) });
  const pending = count.isPending || choose.isPending || close.isPending;
  const stop = () => close.mutate(undefined, failed('Die Abstimmung konnte nicht beendet werden.'));
  const plan = (recipeId: string) => { const slot = suggestedSlot(slots); if (slot) setPlanning({ ...slot, initialRecipeId: recipeId }); };

  const scene = () => {
    if (table.isLoading) return <CircularProgress color="inherit" aria-label="Der Tisch wird gedeckt" />;
    if (table.isError) return <div className="fh-table-card"><h2>Der Tisch wackelt.</h2><p>Die Abstimmung konnte nicht geladen werden.</p><Button variant="contained" onClick={table.retry}>Noch einmal versuchen</Button></div>;
    if (!poll) {
      return isAdult
        ? <PollStart slots={slots} lists={lists} now={now} pending={start.isPending} error={start.error && errorMessage(start.error, 'Die Abstimmung konnte nicht starten.')} onStart={input => start.mutate(input)} />
        : <div className="fh-table-card"><h2>Gerade ist nichts los.</h2><p>Ein Elternteil startet die Abstimmung. Dann bekommst du Bescheid.</p></div>;
    }
    if (winner) return <WinnerScene poll={poll} winner={winner} table={table} onPlan={recipe => plan(recipe.id)} onAgain={stop} />;
    const actions = isAdult && <PollAdultActions canCount={!poll.over} pending={pending} onCount={() => count.mutate(poll.id, failed('Das Auszählen hat nicht geklappt.'))} onStop={stop} />;
    if (poll.over) return <><TieChoice leaders={byId(poll.tie)} cards={byId(poll.cards)} isAdult={isAdult} pending={pending} onChoose={recipeId => choose.mutate({ pollId: poll.id, recipeId }, failed('Die Auswahl hat nicht geklappt.'))} />{actions}</>;
    return <DishDeck key={poll.id} poll={poll} cards={byId(poll.cards)} members={members} now={now} onVote={(recipeId, wants) => vote.mutate({ pollId: poll.id, recipeId, wants }, failed('Deine Stimme kam nicht an. Bitte noch einmal.'))} adultActions={actions} />;
  };

  return (
    <TableStage festive={Boolean(winner)} onClose={() => navigate(isAdult ? '/meals' : '/')}>
      {scene()}
      {planning && <MealPlanDialog target={planning} recipes={recipes} onClose={() => setPlanning(null)} />}
      <UndoToast message={failure} error />
    </TableStage>
  );
}
