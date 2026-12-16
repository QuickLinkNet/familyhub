import { ChevronLeftRounded, ChevronRightRounded } from '@mui/icons-material';
import { Box, Button, IconButton, Stack, Typography } from '@mui/material';
import type { CalendarView } from './CalendarHeader';

interface CalendarPeriodNavigationProps {
  view: CalendarView;
  label: string;
  onPrevious: () => void;
  onNext: () => void;
  onToday: () => void;
}

export function CalendarPeriodNavigation({ view, label, onPrevious, onNext, onToday }: CalendarPeriodNavigationProps) {
  const noun = view === 'month' ? 'Monat' : view === 'week' ? 'Woche' : view === 'five-day' ? '5 Tage' : 'Tag';
  return (
    <Box className="fh-calendar-period" component="nav" aria-label={`${noun} wechseln`}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
        <IconButton aria-label="Vorheriger Zeitraum" onClick={onPrevious}><ChevronLeftRounded /></IconButton>
        <Button className="fh-calendar-today" variant="outlined" onClick={onToday}>Heute</Button>
        <IconButton aria-label="Nächster Zeitraum" onClick={onNext}><ChevronRightRounded /></IconButton>
        <Typography component="h2" className="fh-calendar-period-label">{label}</Typography>
      </Stack>
    </Box>
  );
}
