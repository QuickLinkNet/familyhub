import { CheckRounded, PriorityHighRounded } from '@mui/icons-material';

export interface Tick { text: string; state?: 'done' | 'warn' | 'open' }

/** Liste mit Haken, Warnung oder laufender Nummer. */
export function TickList({ items }: { items: Tick[] }) {
  return (
    <ul className="fh-ticks">
      {items.map(({ text, state = 'done' }, index) => (
        <li key={text} className={`is-${state}`}><i aria-hidden="true">{state === 'done' ? <CheckRounded /> : state === 'warn' ? <PriorityHighRounded /> : index + 1}</i>{text}</li>
      ))}
    </ul>
  );
}
