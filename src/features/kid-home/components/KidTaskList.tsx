import { Skeleton } from '@mui/material';
import { useQueryClient } from '@tanstack/react-query';
import { ConfettiBurst } from '../../../components/atoms/ConfettiBurst';
import { ProgressRing } from '../../../components/atoms/ProgressRing';
import { LoadErrorPanel } from '../../../components/molecules/StatePanel';
import type { KidDay } from '../hooks/useKidDay';
import { KidTaskRow } from './KidTaskRow';
import { RoutinePills } from './RoutinePills';

/** „Meine Aufgaben“: Kopf mit Ring, Einzelaufgaben, dann Routinen der Tageszeit. */
export function KidTaskList({ day, name }: { day: KidDay; name: string }) {
  const client = useQueryClient();
  const retry = () => { void client.invalidateQueries({ queryKey: ['tasks'] }); void client.invalidateQueries({ queryKey: ['routines'] }); };
  const open = day.total - day.done;
  const won = day.total > 0 && open === 0;
  if (day.isError) return <section className="fh-glass fh-kid-tasks"><LoadErrorPanel description="Deine Aufgaben konnten nicht geladen werden." onRetry={retry} /></section>;
  if (day.isLoading) return <section className="fh-glass fh-kid-tasks" aria-label="Aufgaben werden geladen">{[0, 1, 2].map(row => <Skeleton key={row} variant="rounded" height={76} />)}</section>;
  if (day.total === 0) {
    return (
      <section className="fh-glass fh-kid-tasks is-free" aria-label="Meine Aufgaben">
        <span className="fh-kid-free-emoji" aria-hidden="true">🎈</span>
        <h2>Heute hast du frei!</h2>
        <p>Keine Aufgaben für dich. Viel Spaß beim Spielen.</p>
      </section>
    );
  }
  return (
    <section className={`fh-glass fh-kid-tasks${won ? ' is-won' : ''}`} aria-label="Meine Aufgaben">
      <header className="fh-kid-tasks-head">
        <div>
          <p className="fh-kid-eyebrow">Meine Aufgaben</p>
          <h2>{won ? <>Alles <em>geschafft!</em></> : <>Noch <em>{open}</em> für heute</>}</h2>
        </div>
        <ProgressRing completed={day.done} total={day.total} size={72} keepNumber label={`${day.done} von ${day.total} erledigt`} />
      </header>
      {won && (
        <div className="fh-kid-cheer" role="status">
          <span aria-hidden="true">🏆</span>
          <div><strong>Super gemacht, {name}!</strong><small>Heute verdient: +{day.earned} {day.earned === 1 ? 'Stern' : 'Sterne'}</small></div>
        </div>
      )}
      {day.tasks.length > 0 && (
        <div className="fh-kid-task-list">
          {day.tasks.map(entry => <KidTaskRow key={entry.id} entry={entry} fresh={entry.id === day.freshId} onComplete={day.complete} />)}
        </div>
      )}
      {day.routines.map(group => <RoutinePills key={group.id} group={group} onComplete={day.complete} />)}
      {won && <ConfettiBurst variant="rain" />}
    </section>
  );
}
