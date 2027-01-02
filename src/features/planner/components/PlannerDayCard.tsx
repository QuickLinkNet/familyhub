import { AddRounded, PersonPinCircleRounded } from '@mui/icons-material';
import { ButtonBase } from '@mui/material';
import { formatDay } from '../../../utils/dates';
import { dayParts } from '../constants/magnetGroups';
import type { DayWeather, PlannerCell, PlannerItem, PlannerPerson, PlannerWeek } from '../types/planner';
import { magnetsAt } from '../utils/plannerWeek';
import { DayRibbon } from './DayRibbon';
import { DayWeatherMark } from './DayWeatherMark';
import { PlaceChip } from './PlaceChip';
import { PlannerMagnet } from './PlannerMagnet';

interface PlannerDayCardProps {
  week: PlannerWeek;
  date: string;
  weather?: DayWeather;
  freshId: string | null;
  /** Im Dialog steht der Tag schon im Titel. */
  bare?: boolean;
  onOpen: (item: PlannerItem) => void;
  onAdd?: (cell: PlannerCell) => void;
  /** Ohne Person öffnet sich die Auswahl. */
  onPlace?: (person: PlannerPerson | null, date: string) => void;
}

/** Ein ganzer Tag: Bänder, wer wo ist und alle Magnete der Reihe nach. */
export function PlannerDayCard({ week, date, weather, freshId, bare = false, onOpen, onAdd, onPlace }: PlannerDayCardProps) {
  const isToday = date === week.today;
  const ribbons = week.ribbons.filter(ribbon => ribbon.date <= date && ribbon.until >= date);
  const places = week.people.flatMap(person => week.places.filter(place => place.memberId === person.id && place.date === date).map(place => ({ person, place })));
  const headingId = `planner-day-${date}`;
  return (
    <section className={`fh-day-card${bare ? ' is-bare' : ''}`} aria-labelledby={bare ? undefined : headingId}>
      {!bare && (
        <header>
          <h2 id={headingId}>{isToday ? 'Heute' : formatDay(date, { weekday: 'long' })} <small>{formatDay(date, isToday ? { weekday: 'long', day: 'numeric' } : { day: 'numeric', month: 'short' })}</small></h2>
          <DayWeatherMark weather={weather} />
        </header>
      )}
      {ribbons.length > 0 && <div className="fh-day-row">{ribbons.map(ribbon => <DayRibbon key={ribbon.id} ribbon={ribbon} onOpen={onOpen} />)}</div>}
      {(places.length > 0 || onPlace) && (
        <div className="fh-day-row">
          {places.map(({ person, place }) => <PlaceChip key={person.id} person={person} date={date} place={place} withPerson onOpen={onPlace && (() => onPlace(person, date))} />)}
          {onPlace && <ButtonBase className="fh-place is-pill is-add" onClick={() => onPlace(null, date)}><PersonPinCircleRounded /><span>Wer ist wo?</span></ButtonBase>}
        </div>
      )}
      <ul className="fh-day-magnets">
        {dayParts.flatMap(({ key, label, icon }) => magnetsAt(week.magnets, { date, part: key }).map(item => (
          <li key={item.id}>
            <small><span aria-hidden="true">{icon}</span> {label}</small>
            <PlannerMagnet item={item} people={week.people} form="big" fresh={item.id === freshId} onOpen={onOpen} />
          </li>
        )))}
        {onAdd && <li><small>&nbsp;</small><ButtonBase className="fh-day-add" onClick={() => onAdd({ date, part: null })}><AddRounded />Magnet</ButtonBase></li>}
      </ul>
    </section>
  );
}
