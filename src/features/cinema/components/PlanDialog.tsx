import { CalendarMonthOutlined } from '@mui/icons-material';
import { Button, TextField } from '@mui/material';
import { useState } from 'react';
import { FormField } from '../../../components/molecules/FormField';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { localDate } from '../../../utils/dates';
import { useCinemaRoom } from '../hooks/useCinemaRoom';
import { eveningMinutes, usePlanEvening } from '../hooks/usePlanEvening';
import type { CinemaTitle } from '../types/cinema';
import { clock, suggestedStart } from '../utils/evening';
import { TicketStub } from './TicketStub';

/** „Heute Abend schauen“: Zeit wählen, Karte lösen, auf Wunsch in den Kalender. */
export function PlanDialog({ title, onClose }: { title: CinemaTitle; onClose: () => void }) {
  const { members } = useCinemaRoom();
  const evening = usePlanEvening();
  const [day, setDay] = useState(() => localDate(suggestedStart(new Date())));
  const [time, setTime] = useState(() => clock(suggestedStart(new Date())));
  const start = new Date(`${day}T${time}`);
  const valid = !Number.isNaN(start.getTime());
  const submit = async () => { if (valid && await evening.plan(start, eveningMinutes(title))) onClose(); };
  return (
    <ResponsiveDialog
      open
      eyebrow="Kinoabend"
      title="Wann geht es los?"
      onClose={onClose}
      onSubmit={() => void submit()}
      actions={<><Button onClick={onClose}>Passt so</Button>{evening.canPlan && <Button type="submit" variant="contained" startIcon={<CalendarMonthOutlined />} disabled={!valid || evening.isPending}>In den Kalender</Button>}</>}
    >
      <div className="fh-plan-fields">
        <FormField label="Tag" htmlFor="cinema-day"><TextField id="cinema-day" type="date" fullWidth value={day} onChange={event => setDay(event.target.value)} /></FormField>
        <FormField label="Beginn" htmlFor="cinema-time"><TextField id="cinema-time" type="time" fullWidth value={time} onChange={event => setTime(event.target.value)} /></FormField>
      </div>
      {valid && <TicketStub title={title.title} start={start} minutes={eveningMinutes(title)} seats={members.length} />}
      <p className="fh-cine-hint">Im Kalender steht nur ein neutraler Abendtermin, nie der Titel.</p>
    </ResponsiveDialog>
  );
}
