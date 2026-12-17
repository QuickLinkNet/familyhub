import { AddLinkRounded } from '@mui/icons-material';
import { Button, Stack, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { useCalendars } from '../../calendar/hooks/useCalendar';

/** Nur für Admins und nur, solange noch kein fremder Kalender verbunden ist. */
export function CalendarSetupHint() {
  const calendars = useCalendars();
  if (!calendars.data || calendars.data.some(calendar => calendar.type === 'GOOGLE' || calendar.type === 'EXTERNAL')) return null;
  return (
    <Stack className="fh-glass fh-slim-bar" direction="row" alignItems="center" gap={1.5}>
      <AddLinkRounded color="primary" />
      <Typography flex={1}>Noch kein Google-Kalender verbunden.</Typography>
      <Button component={Link} to="/admin?feld=google">Verbinden</Button>
    </Stack>
  );
}
