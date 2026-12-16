import { BedtimeRounded, LightModeRounded, WbTwilightRounded } from '@mui/icons-material';
import { Box, Stack, Typography } from '@mui/material';
import type { RoutinePeriod } from '../types/task';
import { currentPeriod, periodLabels } from '../utils/taskPresentation';

const icons = { MORNING: LightModeRounded, AFTERNOON: WbTwilightRounded, EVENING: BedtimeRounded };
interface PeriodTabsProps { value: RoutinePeriod; counts: Record<RoutinePeriod, { completed: number; total: number }>; onChange: (value: RoutinePeriod) => void; }

export function PeriodTabs({ value, counts, onChange }: PeriodTabsProps) {
  const periods = Object.keys(periodLabels) as RoutinePeriod[];
  const activePeriod = currentPeriod();
  const focusPeriod = (index: number) => {
    const next = periods[(index + periods.length) % periods.length];
    onChange(next);
    document.getElementById(`task-period-${next}`)?.focus();
  };
  return (
    <Stack className="fh-task-period-tabs" direction="row" gap={1.5} role="tablist" aria-label="Tageszeit">
      {periods.map((period, index) => {
        const Icon = icons[period]; const count = counts[period]; const selected = value === period;
        const allDone = count.total > 0 && count.completed === count.total;
        const status = allDone ? `Alle ${count.total}` : count.total ? `${count.completed} von ${count.total}` : periodLabels[period].status;
        return <Box key={period} id={`task-period-${period}`} className={`fh-task-period-tab${selected ? ' is-selected' : ''}`} role="tab" aria-selected={selected} tabIndex={selected ? 0 : -1} onClick={() => onChange(period)} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') onChange(period); if (event.key === 'ArrowRight' || event.key === 'ArrowDown') { event.preventDefault(); focusPeriod(index + 1); } if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') { event.preventDefault(); focusPeriod(index - 1); } }}>
          <span className="fh-task-period-icon"><Icon /></span><span><Typography component="strong">{periodLabels[period].title}{period === activePeriod && <b>jetzt</b>}</Typography><Typography component="small">{status}{count.total > 0 && <span> geschafft</span>}</Typography></span>
        </Box>;
      })}
    </Stack>
  );
}
