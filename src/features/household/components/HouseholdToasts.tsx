import { DeferredToast } from '../../../components/molecules/DeferredToast';
import { formatDay, localDate, shortWeekday } from '../../../utils/dates';
import type { HouseholdActions } from '../hooks/useHouseholdActions';
import { nextDueAfter } from '../utils/householdDates';

export function HouseholdToasts({ actions: { completing, deleting } }: { actions: HouseholdActions }) {
  const next = completing.pending && nextDueAfter(completing.pending, localDate());
  return (
    <>
      <DeferredToast
        deferred={completing}
        message={completing.pending && <>
          „{completing.pending.title}“ erledigt
          {next && <small>Wieder dran: {shortWeekday(next)} {formatDay(next, { day: 'numeric', month: 'long' })}</small>}
        </>}
      />
      <DeferredToast deferred={deleting} message={deleting.pending && `„${deleting.pending.title}“ gelöscht`} />
    </>
  );
}
