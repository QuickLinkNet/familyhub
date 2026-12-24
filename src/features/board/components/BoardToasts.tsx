import { DeferredToast } from '../../../components/molecules/DeferredToast';
import { UndoToast } from '../../../components/molecules/UndoToast';
import type { BoardView } from '../hooks/useBoardView';
import { moveMessage } from '../hooks/useMagnetMoves';
import { GoalReachedDialog } from './GoalReachedDialog';

/** „Klack!“ mit Rückgängig, abgenommene Karten, Meldungen und der Ziel-Dialog. */
export function BoardToasts({ view }: { view: BoardView }) {
  const { magnets, takeDown, feedback, goal, user, isAdult } = view;
  const move = magnets.moves.pending && moveMessage(magnets.moves.pending, user?.id);
  return (
    <>
      <DeferredToast deferred={magnets.moves} message={move && <><strong>{move.title}</strong><small>{move.detail}</small></>} />
      <DeferredToast deferred={takeDown} message={takeDown.pending && <><strong>Karte abgenommen</strong><small>„{takeDown.pending.title}“ liegt wieder im Kasten</small></>} />
      <UndoToast message={feedback.message} error={feedback.isError} />
      {goal.moment && <GoalReachedDialog kid={goal.moment.kid} wish={goal.moment.wish} own={goal.moment.kid.id === user?.id} isAdult={isAdult} pending={goal.busy} onAccept={() => void goal.accept()} onClose={goal.close} />}
    </>
  );
}
