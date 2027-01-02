import { ChevronLeftRounded, ChevronRightRounded } from '@mui/icons-material';
import { IconButton } from '@mui/material';
import { addDays, localDate, parseDay } from '../../utils/dates';
import { weekDistance } from '../../utils/weeks';

interface WeekSwitcherProps {
  weekStart: string;
  today: string;
  /** Bekommt den Montag der gewünschten Woche. */
  onChange: (day: string) => void;
  /** Darf es über diese Woche hinausgehen? */
  ahead?: boolean;
}

/** Blättert durch die Wochen. */
export function WeekSwitcher({ weekStart, today, onChange, ahead = false }: WeekSwitcherProps) {
  const move = (days: number) => localDate(addDays(parseDay(weekStart), days));
  return (
    <div className="fh-week-switcher" role="group" aria-label="Woche wählen">
      <IconButton aria-label="Vorherige Woche" onClick={() => onChange(move(-7))}><ChevronLeftRounded /></IconButton>
      <span aria-live="polite">{weekDistance(weekStart, today)}</span>
      <IconButton aria-label="Nächste Woche" disabled={!ahead && move(7) > today} onClick={() => onChange(move(7))}><ChevronRightRounded /></IconButton>
    </div>
  );
}
