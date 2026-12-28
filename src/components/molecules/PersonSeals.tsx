import { useEffect, useRef, type CSSProperties } from 'react';
import { callNames } from '../../utils/callName';
import { MemberAvatar } from '../atoms/MemberAvatar';

interface PersonSealsProps {
  label: string;
  people: Array<{ id: string; name: string; color?: string | null }>;
  loading?: boolean;
  /** Nach „Profil wechseln“ springt der Fokus auf diese Person. */
  focusId?: string;
  onPick: (id: string) => void;
}

/** Kleine runde Buchstaben mit Namen: antippen, fertig. */
export function PersonSeals({ label, people, loading = false, focusId, onPick }: PersonSealsProps) {
  const focused = useRef<HTMLButtonElement>(null);
  const names = callNames(people);
  useEffect(() => { focused.current?.focus(); }, []);
  return (
    <div className="fh-seals" role="group" aria-label={label} aria-busy={loading}>
      {loading
        ? Array.from({ length: 4 }, (_, index) => <i key={index} className="fh-seal-empty" aria-hidden="true" />)
        : people.map((person, index) => {
          const name = names.get(person.id) ?? person.name;
          return (
            <button key={person.id} ref={person.id === focusId ? focused : undefined} type="button" className="fh-seal" style={{ '--at': index } as CSSProperties} onClick={() => onPick(person.id)}>
              <MemberAvatar name={name} color={person.color} aria-hidden="true" />
              <span>{name}</span>
            </button>
          );
        })}
    </div>
  );
}
