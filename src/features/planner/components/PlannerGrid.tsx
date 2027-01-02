import { AddRounded } from '@mui/icons-material';
import { ButtonBase } from '@mui/material';
import type { CSSProperties } from 'react';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { dropTarget, type CardDrag } from '../../../hooks/useCardDrag';
import { formatDay, shortWeekday } from '../../../utils/dates';
import { weekDays } from '../../../utils/weeks';
import { dayParts } from '../constants/magnetGroups';
import type { DayPart, DayWeather, PlannerCell, PlannerItem, PlannerPerson, PlannerWeek } from '../types/planner';
import { magnetsAt, ribbonLanes } from '../utils/plannerWeek';
import { cellName } from '../utils/plannerText';
import { DayRibbon } from './DayRibbon';
import { DayWeatherMark } from './DayWeatherMark';
import { PlaceChip } from './PlaceChip';
import { PlannerMagnet } from './PlannerMagnet';

export interface PlannerActions {
  onOpen: (item: PlannerItem) => void;
  /** Alles eines Tages, wenn nicht jeder Magnet ins Feld passt. */
  onDay: (date: string) => void;
  /** Fehlt, wo nur angesehen wird. */
  onAdd?: (cell: PlannerCell) => void;
  onPlace?: (person: PlannerPerson, date: string) => void;
}

interface PlannerGridProps extends PlannerActions {
  week: PlannerWeek;
  weather: Map<string, DayWeather>;
  freshId: string | null;
  /** Was gerade gezogen wird. Mit Uhrzeit landet es immer im selben Abschnitt. */
  drag?: CardDrag<PlannerItem | null> | null;
  dragHandlers?: (item: PlannerItem) => object;
  /** Für dieses Feld wird gerade ein Magnet ausgesucht. */
  target?: PlannerCell | null;
}

export const cellField = ({ date, part }: PlannerCell) => `${date}|${part ?? ''}`;
export const fieldCell = (field: string): PlannerCell => ({ date: field.slice(0, 10), part: (field.slice(11) || null) as DayPart | null });

/** Die Woche als Tabelle: Tage nebeneinander, darunter Bänder, „Wer ist wo?“ und drei Tagesabschnitte. */
export function PlannerGrid({ week, weather, freshId, drag, dragHandlers, target, onOpen, onDay, onAdd, onPlace }: PlannerGridProps) {
  const days = weekDays(week.weekStart);
  const people = onPlace ? week.people : week.people.filter(person => week.places.some(place => place.memberId === person.id));
  const lanes = ribbonLanes(week.ribbons, days);
  const dayClass = (date: string) => (date === week.today ? 'is-today' : date < week.today ? 'is-past' : undefined);
  const over = drag?.over ? fieldCell(drag.over) : null;
  const landing = over && { date: over.date, part: drag?.item?.time ? drag.item.dayPart : over.part };
  const isAt = (cell: PlannerCell | null | undefined, date: string, part: DayPart) => cell?.date === date && cell.part === part;

  const field = (date: string, part: DayPart) => {
    const items = magnetsAt(week.magnets, { date, part });
    const shown = items.length > 2 ? items.slice(0, 2) : items;
    const landsHere = isAt(landing, date, part);
    return (
      <td key={date} className={dayClass(date)} {...(onAdd && dropTarget(cellField({ date, part })))}>
        <div className={`fh-field${landsHere || isAt(target, date, part) ? ' is-target' : ''}`}>
          {shown.map(item => <PlannerMagnet key={item.id} {...(item.editable ? dragHandlers?.(item) : undefined)} item={item} people={week.people} form={items.length > 1 ? 'wide' : 'big'} fresh={item.id === freshId} onOpen={onOpen} />)}
          {items.length > 2 && <ButtonBase className="fh-field-more" onClick={() => onDay(date)} aria-label={`${items.length - 2} weitere am ${cellName({ date, part })}`}>+{items.length - 2} mehr</ButtonBase>}
          {items.length === 0 && onAdd && <ButtonBase className="fh-field-add" onClick={() => onAdd({ date, part })} aria-label={`Magnet anheften, ${cellName({ date, part })}`}><AddRounded /></ButtonBase>}
        </div>
      </td>
    );
  };

  return (
    <table className="fh-planner-table" style={{ '--lines': lanes.length + people.length } as CSSProperties} aria-label="Wochenplaner">
      <thead>
        <tr>
          <td />
          {days.map(date => (
            <th key={date} scope="col" className={dayClass(date)}>
              <ButtonBase className="fh-planner-day" onClick={() => onDay(date)} aria-label={`${formatDay(date, { weekday: 'long', day: 'numeric', month: 'long' })} ansehen`}>
                <b>{shortWeekday(date)}</b><small>{date === week.today ? 'heute' : `${Number(date.slice(8))}.`}</small><DayWeatherMark weather={weather.get(date)} />
              </ButtonBase>
            </th>
          ))}
        </tr>
        {lanes.map((lane, index) => (
          <tr key={index} className="fh-planner-ribbons">
            <td />
            {lane.map(({ start, span, ribbon }) => <td key={start} colSpan={span}>{ribbon && <DayRibbon ribbon={ribbon} onOpen={onOpen} />}</td>)}
          </tr>
        ))}
      </thead>
      {people.length > 0 && (
        <tbody className="fh-planner-places">
          {people.map(person => (
            <tr key={person.id}>
              <th scope="row"><span className="fh-planner-person"><MemberAvatar name={person.name} color={person.color} /><b>{person.name}</b></span></th>
              {days.map(date => <td key={date} className={dayClass(date)}><PlaceChip person={person} date={date} place={week.places.find(place => place.memberId === person.id && place.date === date)} onOpen={onPlace && (() => onPlace(person, date))} /></td>)}
            </tr>
          ))}
        </tbody>
      )}
      <tbody className="fh-planner-bands">
        {dayParts.map(({ key, label, icon }) => (
          <tr key={key}>
            <th scope="row"><span className="fh-planner-part"><span aria-hidden="true">{icon}</span><b>{label}</b></span></th>
            {days.map(date => field(date, key))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
