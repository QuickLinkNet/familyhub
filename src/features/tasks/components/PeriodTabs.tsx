import { BedtimeRounded, LightModeRounded, WbTwilightRounded } from '@mui/icons-material';
import { Box, Stack, Typography } from '@mui/material';
import type { RoutinePeriod } from '../types/task';
import { periodLabels } from '../utils/taskPresentation';

const icons = { MORNING: LightModeRounded, AFTERNOON: WbTwilightRounded, EVENING: BedtimeRounded };
interface PeriodTabsProps { value: RoutinePeriod; counts: Record<RoutinePeriod, { completed: number; total: number }>; onChange: (value: RoutinePeriod) => void; }

export function PeriodTabs({ value, counts, onChange }: PeriodTabsProps) {
  return (
    <Stack className="fh-task-period-tabs" direction="row" gap={1.5} role="tablist" aria-label="Tageszeit">
      {(Object.keys(periodLabels) as RoutinePeriod[]).map(period => {
        const Icon = icons[period]; const count = counts[period]; const selected = value === period;
        const status = count.total ? `${count.completed} von ${count.total} geschafft` : periodLabels[period].status;
        return <Box key={period} className={`fh-task-period-tab${selected ? ' is-selected' : ''}`} role="tab" aria-selected={selected} tabIndex={selected ? 0 : -1} onClick={() => onChange(period)} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') onChange(period); }}>
          <span className="fh-task-period-icon"><Icon /></span><span><Typography component="strong">{periodLabels[period].title}</Typography><Typography component="small">{status}{selected && <b> jetzt</b>}</Typography></span>
        </Box>;
      })}
    </Stack>
  );
}
