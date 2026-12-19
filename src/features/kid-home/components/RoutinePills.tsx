import { CheckRounded } from '@mui/icons-material';
import { ButtonBase } from '@mui/material';
import type { DayEntry } from '../../tasks/hooks/useDayBoard';
import type { RoutinePeriod } from '../../tasks/types/task';
import type { RoutineGroup } from '../hooks/useKidDay';
import { taskEmoji } from '../utils/taskEmoji';

const periods: Record<RoutinePeriod, { label: string; emoji: string }> = {
  MORNING: { label: 'Morgens', emoji: '🌅' },
  AFTERNOON: { label: 'Nachmittags', emoji: '☀️' },
  EVENING: { label: 'Abends', emoji: '🌙' },
};

/** Eine Routine als Gruppe mit Pillen (48 px). Abgehakte Schritte zeigen ein Häkchen statt des Bilds. */
export function RoutinePills({ group, onComplete }: { group: RoutineGroup; onComplete: (entry: DayEntry) => void }) {
  const done = group.steps.filter(step => step.done).length;
  const all = done === group.steps.length;
  const period = periods[group.period];
  return (
    <section className={`fh-kid-routine${all ? ' is-all' : ''}`} aria-label={`${period.label}: ${group.title}`}>
      <header>
        <span aria-hidden="true">{period.emoji}</span>
        <strong>{period.label}</strong>
        <small>{all ? 'Alles erledigt' : `${done} von ${group.steps.length}`}</small>
      </header>
      <div className="fh-kid-pills">
        {group.steps.map(step => (
          <ButtonBase
            key={step.id}
            component="div"
            role="checkbox"
            aria-checked={step.done}
            aria-disabled={step.done || !step.allowed}
            className={`fh-kid-pill${step.done ? ' is-done' : ''}`}
            onClick={() => onComplete(step)}
          >
            <i aria-hidden="true">{step.done ? <CheckRounded /> : taskEmoji(step.title)}</i>{step.title}
          </ButtonBase>
        ))}
      </div>
    </section>
  );
}
