import { Box } from '@mui/material';
import { formatDay, shortWeekday } from '../../utils/dates';

/** Kleine Datumskachel, zum Beispiel „Do 10“. Weiter weg steht der Monat statt des Wochentags. */
export function DateTile({ date, showMonth = false }: { date: string; showMonth?: boolean }) {
  return (
    <Box className="fh-date-tile">
      <small>{showMonth ? formatDay(date, { month: 'short' }).replace('.', '') : shortWeekday(date)}</small>
      <strong>{formatDay(date, { day: 'numeric' }).replace('.', '')}</strong>
    </Box>
  );
}
