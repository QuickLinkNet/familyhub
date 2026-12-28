import { AddRounded, CalendarMonthRounded, ViewWeekRounded } from '@mui/icons-material';
import { Button, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { PageHeading } from '../../../components/molecules/PageHeading';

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

/** Kopf des Kalenders. Die Ansicht lässt sich auf jeder Breite auch mit der Tastatur umschalten. */
export function CalendarHeader({ view, canManage, weekNumber, weekCount, todayCount, titleAccent, onViewChange, onCreate }: CalendarHeaderProps) {
  return (
    <PageHeading
      eyebrow={`Kalender · KW ${weekNumber} · ${weekCount} Termine diese Woche`}
      eyebrowMobile={`Kalender · KW ${weekNumber} · ${todayCount} heute`}
      title="Was steht"
      accent={titleAccent}
      titleEnd="an?"
      accentMobile="an?"
      toolbar={(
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
      )}
      actions={canManage && <Button className="fh-only-wide" variant="contained" startIcon={<AddRounded />} onClick={onCreate}>Termin</Button>}
    />
  );
}
