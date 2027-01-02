import { ButtonBase } from '@mui/material';
import { useState } from 'react';
import { formatDay, shortWeekday } from '../../../utils/dates';
import { weekDays } from '../../../utils/weeks';
import type { DayWeather, PlannerCell, PlannerItem, PlannerPerson, PlannerWeek } from '../types/planner';
import { DayWeatherMark } from './DayWeatherMark';
import { PlannerDayCard } from './PlannerDayCard';

interface PlannerPhoneProps {
  week: PlannerWeek;
  weather: Map<string, DayWeather>;
  freshId: string | null;
  onOpen: (item: PlannerItem) => void;
  onAdd: (cell: PlannerCell) => void;
  onPlace: (person: PlannerPerson | null, date: string) => void;
}

/** Handy: oben die Woche zum Springen, darunter die Tage ab dem gewählten. Heute steht von selbst vorn. */
export function PlannerPhone({ week, weather, ...day }: PlannerPhoneProps) {
  const [chosen, setChosen] = useState('');
  const days = weekDays(week.weekStart);
  const first = days.includes(chosen) ? chosen : days.includes(week.today) ? week.today : days[0];
  return (
    <>
      <nav className="fh-week-strip" aria-label="Tag wählen">
        {days.map(date => (
          <ButtonBase key={date} className={`${date === first ? 'is-selected' : ''}${date === week.today ? ' is-today' : ''}`} aria-current={date === first ? 'date' : undefined} aria-label={formatDay(date, { weekday: 'long', day: 'numeric', month: 'long' })} onClick={() => setChosen(date)}>
            <small>{shortWeekday(date)}</small><b>{Number(date.slice(8))}</b><DayWeatherMark weather={weather.get(date)} short />
          </ButtonBase>
        ))}
      </nav>
      {days.filter(date => date >= first).map(date => <PlannerDayCard key={date} {...day} week={week} date={date} weather={weather.get(date)} />)}
    </>
  );
}
