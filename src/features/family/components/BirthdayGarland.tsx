import type { CSSProperties } from 'react';
import { paletteAccent } from '../../../theme/paletteAccent';
import { birthdayDate, type Birthday } from '../utils/birthdays';

const months = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];

const pennantText = (names: string[]) => (names.length > 2 ? `${names[0][0]}+` : names.map(name => name[0]).join(' '));

/** Wimpelkette über dem Familienbild: ein Wimpel je Monat, Geburtstage tragen Farbe und Buchstaben. */
export function BirthdayGarland({ birthdays, today }: { birthdays: Birthday[]; today: string }) {
  const description = birthdays.length === 0
    ? 'Noch keine Geburtstage eingetragen'
    : `Geburtstage im Jahr: ${birthdays.map(({ member, date }) => `${member.name} am ${birthdayDate(date)}`).join(', ')}`;
  return (
    <div className="fh-garland" role="img" aria-label={description}>
      <svg viewBox="0 0 100 10" preserveAspectRatio="none"><path d="M0 0Q50 20 100 0" /></svg>
      {months.map((month, index) => {
        const people = birthdays.filter(({ date }) => Number(date.slice(5, 7)) === index + 1).map(({ member }) => member);
        const at = (index + 0.5) / 12;
        return (
          <span
            key={month}
            className={`fh-pennant${people.length > 0 ? ' has-birthday' : ''}${Number(today.slice(5, 7)) === index + 1 ? ' is-current' : ''}`}
            style={{ ...(people.length > 0 ? paletteAccent(people[0].color).css : {}), left: `${at * 100}%`, '--pennant-drop': (4 * at * (1 - at)).toFixed(3) } as CSSProperties}
          >
            <i>{people.length > 0 && <b>{pennantText(people.map(person => person.name))}</b>}</i>
            <small>{month}</small>
          </span>
        );
      })}
    </div>
  );
}
