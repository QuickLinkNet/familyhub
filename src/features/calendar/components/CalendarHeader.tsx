import { AddRounded, CalendarMonthRounded, ViewWeekRounded } from '@mui/icons-material';
import { Box, Button, Stack, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';

export type CalendarView = 'day' | 'timeline' | 'five-day' | 'week' | 'month';

interface CalendarHeaderProps {
  view: CalendarView;
  canManage: boolean;
  weekNumber: number;
  weekCount: number;
  todayCount: number;
  titleAccent: string;
  onViewChange: (view: CalendarView) => void;
  onCreate: () => void;
}

/** Atelier calendar masthead. The view control remains keyboard accessible on every breakpoint. */
export function CalendarHeader({ view, canManage, weekNumber, weekCount, todayCount, titleAccent, onViewChange, onCreate }: CalendarHeaderProps) {
  return (
    <Box className="fh-calendar-header">
      <Box>
        <Typography className="fh-calendar-eyebrow">
          <span className="fh-calendar-eyebrow-wide">Kalender · KW {weekNumber} · {weekCount} Termine diese Woche</span>
          <span className="fh-calendar-eyebrow-mobile">Kalender · KW {weekNumber} · {todayCount} heute</span>
        </Typography>
        <Typography component="h1" className="fh-calendar-title"><span className="fh-calendar-title-wide">Was steht <span className="fh-calendar-title-accent">{titleAccent}</span> an?</span><span className="fh-calendar-title-mobile">Was steht <span className="fh-calendar-title-accent">an?</span></span></Typography>
      </Box>
      <Stack direction="row" alignItems="center" gap={1.25} className="fh-calendar-header-actions">
        <ToggleButtonGroup
          exclusive
          value={view}
          onChange={(_event, value: CalendarView | null) => { if (value) onViewChange(value); }}
          aria-label="Kalenderansicht"
          role="radiogroup"
          size="small"
          className="fh-calendar-view-switch"
        >
          <ToggleButton value="day" aria-label="Tagesansicht"><span className="fh-view-label-wide">Tag</span><span className="fh-view-label-mobile">Liste</span></ToggleButton>
          <ToggleButton value="five-day" aria-label="3-Tage-Ansicht"><span className="fh-view-label-wide">5 Tage</span><span className="fh-view-label-mobile">3 Tage</span></ToggleButton>
          <ToggleButton value="week" aria-label="Wochenansicht"><ViewWeekRounded />Woche</ToggleButton>
          <ToggleButton value="month" aria-label="Monatsansicht"><CalendarMonthRounded />Monat</ToggleButton>
          <ToggleButton value="timeline" aria-label="Zeitleistenansicht">Zeitleiste</ToggleButton>
        </ToggleButtonGroup>
        {canManage && <Button className="fh-calendar-add" variant="contained" startIcon={<AddRounded />} onClick={onCreate}>Termin</Button>}
      </Stack>
    </Box>
  );
}
