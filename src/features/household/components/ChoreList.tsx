import { CalendarMonthRounded, CloseRounded, ExpandMoreRounded } from '@mui/icons-material';
import { Box, Button, ButtonBase, Skeleton, Stack } from '@mui/material';
import { useState } from 'react';
import { SectionHeading } from '../../../components/molecules/SectionHeading';
import { UpcomingRow } from '../../../components/molecules/UpcomingRow';
import { shortWeekday } from '../../../utils/dates';
import { categoryLabel, recurrenceLabel } from '../constants/householdOptions';
import type { HouseholdView } from '../hooks/useHouseholdView';
import type { HouseholdChore } from '../types/household';
import { ChoreRow } from './ChoreRow';

interface ChoreListProps {
  view: HouseholdView;
  onOpen: (chore: HouseholdChore) => void;
  onComplete: (chore: HouseholdChore) => void;
  onEdit: (chore: HouseholdChore) => void;
  onDelete: (chore: HouseholdChore) => void;
}

export function ChoreList({ view, onOpen, onComplete, onEdit, onDelete }: ChoreListProps) {
  const [laterOpen, setLaterOpen] = useState(false);
  const { due, soon, later, room } = view;
  if (view.isLoading) {
    return <Stack className="fh-glass fh-chores" gap={1} aria-label="Aufgaben werden geladen">{[1, 2, 3, 4, 5].map(row => <Skeleton key={row} variant="rounded" height={68} />)}</Stack>;
  }
  const upcoming = (chore: HouseholdChore) => (
    <UpcomingRow key={chore.id} date={chore.nextDueDate} title={chore.title} note={`${categoryLabel(chore.category)} · ${recurrenceLabel(chore.recurrence)}`} person={chore.assignedMember} onOpen={() => onOpen(chore)} />
  );
  return (
    <Box className="fh-glass fh-chores">
      <SectionHeading title="Heute dran" count={due.filter(chore => !view.isDone(chore)).length}>
        {room
          ? <ButtonBase className="fh-filter-chip" aria-label={`Filter ${categoryLabel(room)} aufheben`} onClick={() => view.toggleRoom(room)}>Nur {categoryLabel(room)} <CloseRounded /></ButtonBase>
          : due.length > 0 && <small>Überfälliges zuerst</small>}
      </SectionHeading>
      <div className="fh-entry-list">
        {due.map(chore => (
          <ChoreRow
            key={chore.id}
            chore={chore}
            today={view.today}
            done={view.isDone(chore)}
            canComplete={view.canComplete(chore)}
            onOpen={() => onOpen(chore)}
            onComplete={() => onComplete(chore)}
            onEdit={view.isAdult ? () => onEdit(chore) : undefined}
            onDelete={view.isAdult ? () => onDelete(chore) : undefined}
          />
        ))}
        {!due.length && <NothingDue view={view} next={soon[0] ?? later[0]} />}
      </div>
      {soon.length > 0 && <>
        <SectionHeading title="Nächste 7 Tage" count={soon.length} />
        <div className="fh-chore-soon">{soon.map(upcoming)}</div>
      </>}
      {later.length > 0 && (
        <div className="fh-chore-later">
          <ButtonBase className="fh-fold" aria-expanded={laterOpen} onClick={() => setLaterOpen(open => !open)}>
            <CalendarMonthRounded /> Später geplant <small>{later.length}</small><ExpandMoreRounded />
          </ButtonBase>
          {laterOpen && <div className="fh-chore-soon">{later.map(upcoming)}</div>}
        </div>
      )}
    </Box>
  );
}

function NothingDue({ view, next }: { view: HouseholdView; next?: HouseholdChore }) {
  if ((view.person || view.room) && view.dueFor('') > 0) {
    return <div className="fh-all-done is-plain"><p><strong>Hier ist gerade nichts dran.</strong></p><Button onClick={view.clearFilters}>Filter aufheben</Button></div>;
  }
  return (
    <div className="fh-all-done">
      <span aria-hidden="true">✨</span>
      <p><strong>Für heute ist alles geschafft.</strong>{next && <small>Als Nächstes: {next.title} ({shortWeekday(next.nextDueDate)})</small>}</p>
    </div>
  );
}
