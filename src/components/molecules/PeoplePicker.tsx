import { CheckRounded, GroupRounded } from '@mui/icons-material';
import { ButtonBase } from '@mui/material';
import type { ReactNode } from 'react';
import { MemberAvatar } from '../atoms/MemberAvatar';

interface PeoplePickerProps<T extends { id: string; name: string; color?: string | null }> {
  label: string;
  people: T[];
  value: string[];
  onChange: (ids: string[]) => void;
  /** Höchstens so viele: Die zuletzt angetippten zählen, „Alle“ entfällt. */
  limit?: number;
  /** Eigenes Bild statt des Avatars. */
  picture?: (person: T) => ReactNode;
}

/** Mehrere Personen auswählen. „Alle“ schaltet alle auf einmal um. */
export function PeoplePicker<T extends { id: string; name: string; color?: string | null }>({ label, people, value, onChange, limit, picture }: PeoplePickerProps<T>) {
  const all = people.length > 0 && people.every(person => value.includes(person.id));
  const add = (id: string) => (limit ? [...value, id].slice(-limit) : [...value, id]);
  const chip = (key: string, on: boolean, icon: ReactNode, text: string, toggle: () => void) => (
    <ButtonBase key={key} className={`fh-choice${on ? ' is-selected' : ''}`} aria-pressed={on} onClick={toggle}>
      {icon}<span>{text}</span>{on && <CheckRounded />}
    </ButtonBase>
  );
  return (
    <div className="fh-choices is-pill" role="group" aria-label={label}>
      {!limit && people.length > 1 && chip('all', all, <GroupRounded className="fh-choice-group" />, 'Alle', () => onChange(all ? [] : people.map(person => person.id)))}
      {people.map(person => {
        const on = value.includes(person.id);
        return chip(person.id, on, picture?.(person) ?? <MemberAvatar name={person.name} color={person.color} />, person.name, () => onChange(on ? value.filter(id => id !== person.id) : add(person.id)));
      })}
    </div>
  );
}
