import { CallRounded, EditOutlined } from '@mui/icons-material';
import { ButtonBase } from '@mui/material';
import { paletteAccent } from '../../../theme/paletteAccent';
import { callCenter } from '../hooks/useCallCenter';
import type { CallPerson } from '../types/call';
import { CallPicture } from './CallPicture';

interface CallPeopleProps {
  people: CallPerson[];
  /** Statt anzurufen das Bild und den Rufnamen ändern. */
  onEdit?: (person: CallPerson) => void;
}

/** Große Bilder zum Antippen, damit auch Kinder anrufen können, die noch nicht lesen. */
export function CallPeople({ people, onEdit }: CallPeopleProps) {
  return (
    <ul className="fh-call-people">
      {people.map(person => (
        <li key={person.id}>
          <ButtonBase className="fh-call-person" style={paletteAccent(person.color).css} aria-label={onEdit ? `Bild von ${person.name} ändern` : `${person.name} anrufen`} onClick={() => (onEdit ? onEdit(person) : callCenter.call(person))}>
            <span className="fh-call-face"><CallPicture person={person} /><i className={onEdit ? 'is-edit' : undefined}>{onEdit ? <EditOutlined /> : <CallRounded />}</i></span>
            <strong>{person.name}</strong>
            {onEdit && person.callName && person.callName !== person.name && <small>„{person.callName}“</small>}
          </ButtonBase>
        </li>
      ))}
    </ul>
  );
}
