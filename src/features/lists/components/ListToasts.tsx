import { DeferredToast } from '../../../components/molecules/DeferredToast';
import { UndoToast } from '../../../components/molecules/UndoToast';
import type { ListActions } from '../hooks/useListActions';

export function ListToasts({ actions: { checked, removing, tidying, restarting }, notice }: { actions: ListActions; notice: string | null }) {
  const tidied = tidying.pending?.items.filter(item => item.isCompleted).length ?? 0;
  return (
    <>
      <DeferredToast deferred={checked} message={checked.pending && `„${checked.pending.title}“ abgehakt`} />
      <DeferredToast deferred={removing} message={removing.pending && `„${removing.pending.title}“ gelöscht`} />
      <DeferredToast deferred={tidying} message={tidying.pending && `${tidied} ${tidied === 1 ? 'Punkt' : 'Punkte'} weggeräumt`} />
      <DeferredToast deferred={restarting} message={restarting.pending && 'Die Liste beginnt von vorn'} />
      {notice && <UndoToast message={notice} onUndo={() => undefined} error />}
    </>
  );
}
