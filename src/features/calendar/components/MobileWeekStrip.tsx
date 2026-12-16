import { Box, ButtonBase, Typography } from '@mui/material';
import { addDays, dayFormatter, isSameDay, startOfWeek, weekdayLabels } from '../utils/calendarDates';

interface MobileWeekStripProps {
  selectedDay: Date;
  onSelectDay: (day: Date) => void;
}

/** Compact week selector used by the mobile agenda view. */
export function MobileWeekStrip({ selectedDay, onSelectDay }: MobileWeekStripProps) {
  const firstDay = startOfWeek(selectedDay);
  const days = Array.from({ length: 7 }, (_, index) => addDays(firstDay, index));
  const today = new Date();

  return (
    <Box className="fh-calendar-mobile-week" component="nav" aria-label="Woche auswählen" role="tablist">
      {days.map((day, index) => {
        const selected = isSameDay(day, selectedDay);
        const current = isSameDay(day, today);
        const label = dayFormatter.format(day);
        return (
          <ButtonBase
            key={day.toISOString()}
            className={`fh-calendar-mobile-week-day${selected ? ' is-selected' : ''}${current ? ' is-today' : ''}`}
            role="tab"
            aria-selected={selected}
            aria-label={label}
            onClick={() => onSelectDay(day)}
          >
            <Typography component="span" className="fh-calendar-mobile-week-label">{weekdayLabels[index]}</Typography>
            <Typography component="span" className="fh-calendar-mobile-week-number">{day.getDate()}</Typography>
          </ButtonBase>
        );
      })}
    </Box>
  );
}
