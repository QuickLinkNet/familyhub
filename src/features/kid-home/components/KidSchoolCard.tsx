import { CheckRounded } from '@mui/icons-material';
import { ButtonBase } from '@mui/material';
import { PanelCard } from '../../../components/molecules/PanelCard';
import { UndoToast } from '../../../components/molecules/UndoToast';
import { formatDay, localDate } from '../../../utils/dates';
import type { useKidSchool } from '../hooks/useKidSchool';

const dueLabel = (dueDate: string, today: string) => (dueDate === today ? 'bis heute' : `bis ${formatDay(dueDate, { weekday: 'long' })}`);

/** Hausaufgaben zum Abhaken und was am nächsten Schultag dran ist. Keine Noten, keine Elternnachrichten. */
export function KidSchoolCard({ school, now }: { school: ReturnType<typeof useKidSchool>; now: Date }) {
  const today = localDate(now);
  const { items, nextDay, deferred } = school;
  if (!items.length && !nextDay?.lessons.length) return null;
  return (
    <div className="fh-kid-school">
      <PanelCard title="Schule" icon={<span aria-hidden="true">🎒</span>}>
        {items.slice(0, 3).map(item => {
          const done = Boolean(item.completedAt);
          return (
            <ButtonBase key={item.id} component="div" role="checkbox" aria-checked={done} className={`fh-kid-homework${done ? ' is-done' : ''}`} onClick={() => school.toggle(item)}>
              <span className={`fh-check-box${done ? ' is-checked' : ''}`} aria-hidden="true">{done && <CheckRounded />}</span>
              <span><strong>{item.itemType === 'TEST' ? `${item.subject}-Test` : `${item.subject}: ${item.title}`}</strong><small>{done ? 'erledigt' : dueLabel(item.dueDate, today)}</small></span>
            </ButtonBase>
          );
        })}
        {nextDay && nextDay.lessons.length > 0 && (
          <div className="fh-kid-lessons">
            <small>{formatDay(nextDay.date, { weekday: 'long' })}</small>
            {[...new Set(nextDay.lessons.map(lesson => lesson.subject))].map(subject => <span key={subject}>{subject}</span>)}
          </div>
        )}
      </PanelCard>
      <UndoToast message={deferred.message} seconds={deferred.seconds} onUndo={() => deferred.activeId && deferred.undo(deferred.activeId)} />
      <UndoToast message={deferred.errorMessage} onUndo={() => undefined} error />
    </div>
  );
}
