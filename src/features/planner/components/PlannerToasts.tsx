import { DeferredToast } from '../../../components/molecules/DeferredToast';
import { UndoToast } from '../../../components/molecules/UndoToast';
import type { usePlannerView } from '../hooks/usePlannerView';
import { plannerMoveText } from '../hooks/usePlannerMoves';

/** „Klack!“ mit Rückgängig und kurze Meldungen. */
export function PlannerToasts({ view }: { view: ReturnType<typeof usePlannerView> }) {
  const { moves } = view.moves;
  const text = moves.pending && plannerMoveText(moves.pending);
  return (
    <>
      <DeferredToast deferred={moves} message={text && <><strong>{text.title}</strong><small>{text.detail}</small></>} />
      <UndoToast message={view.feedback.message} error={view.feedback.isError} />
    </>
  );
}
