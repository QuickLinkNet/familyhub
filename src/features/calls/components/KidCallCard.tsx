import { useCallPeople } from '../hooks/useCallPeople';
import { CallPeople } from './CallPeople';

/** „Mama anrufen“ auf der Startseite der Kinder. */
export function KidCallCard() {
  const people = useCallPeople().data ?? [];
  if (!people.length) return null;
  return (
    <section className="fh-glass fh-kid-call" aria-labelledby="kid-call-title">
      <h2 id="kid-call-title" className="fh-kid-eyebrow">Anrufen</h2>
      <CallPeople people={people} />
    </section>
  );
}
