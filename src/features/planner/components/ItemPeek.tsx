import { Button } from '@mui/material';
import { Link } from 'react-router-dom';
import { AvatarStack } from '../../../components/atoms/AvatarStack';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { formatDay } from '../../../utils/dates';
import type { PlannerItem, PlannerPerson, PlannerRibbon } from '../types/planner';
import { itemFace } from '../utils/guessMagnet';
import { peopleOf, repeatLabel, whenLabel } from '../utils/plannerText';
import { MagnetTile } from './MagnetTile';

/** Wo sich ändern lässt, was im Planer nur zu sehen ist. */
const homes: Partial<Record<PlannerItem['kind'], { to: string; label: string }>> = {
  EVENT: { to: '/calendar', label: 'Im Kalender öffnen' },
  TASK: { to: '/tasks', label: 'Zu den Aufgaben' },
  SCHOOL: { to: '/school', label: 'Zur Schule' },
  BIRTHDAY: { to: '/family', label: 'Zur Familie' },
};

interface ItemPeekProps {
  item: PlannerItem | PlannerRibbon;
  people: PlannerPerson[];
  /** An der Wand wird nur angesehen, dort führt kein Knopf weg. */
  wall?: boolean;
  onClose: () => void;
}

/** Ansehen ohne Ändern: Ferien, Google-Termine, Hausaufgaben, verdeckte Termine und alles an der Wand. */
export function ItemPeek({ item, people, wall = false, onClose }: ItemPeekProps) {
  const face = itemFace(item);
  const who = peopleOf(item, people);
  const home = wall || item.hidden ? undefined : homes[item.kind];
  const day = (date: string) => formatDay(date, { weekday: 'long', day: 'numeric', month: 'long' });
  const isRibbon = 'until' in item;
  return (
    <ResponsiveDialog open width={440} eyebrow={item.done ? 'Erledigt' : repeatLabel(item) || 'Hängt im Planer'} title={face.title} onClose={onClose} actions={home && <Button variant="contained" component={Link} to={home.to}>{home.label}</Button>}>
      <div className="fh-tile-preview"><MagnetTile face={face} /></div>
      <p className="fh-peek-line"><strong>{isRibbon ? `${day(item.date)}${item.until === item.date ? '' : ` bis ${day(item.until)}`}` : whenLabel(item)}</strong></p>
      {item.location && <p className="fh-peek-line">📍 {item.location}</p>}
      {item.hidden && !item.surprise && <p className="fh-peek-line">Privat. Details sieht nur, wer den Termin angelegt hat.</p>}
      {who !== 'all' && <div className="fh-peek-line"><AvatarStack people={who} size={34} /> {who.map(person => person.name).join(', ')}</div>}
    </ResponsiveDialog>
  );
}
