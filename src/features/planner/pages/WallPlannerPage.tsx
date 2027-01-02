import { useMemo, useState } from 'react';
import { WeekSwitcher } from '../../../components/molecules/WeekSwitcher';
import { weekRange } from '../../../utils/weeks';
import { WallBoardFrame } from '../../board/components/WallBoardFrame';
import { DaySheet } from '../components/DaySheet';
import { ItemPeek } from '../components/ItemPeek';
import { PlannerGrid } from '../components/PlannerGrid';
import { usePlannerWeather, usePlannerWeek } from '../hooks/usePlanner';
import type { PlannerItem } from '../types/planner';

/** „Unsere Woche“ am Wandbildschirm: nur ansehen. Überraschungen und Privates verdeckt schon der Server. */
export function WallPlannerPage() {
  const [start, setStart] = useState('');
  const query = usePlannerWeek(start, true);
  const forecast = usePlannerWeather();
  const weather = useMemo(() => new Map((forecast.data ?? []).map(day => [day.date, day])), [forecast.data]);
  const [opened, setOpened] = useState<PlannerItem | null>(null);
  const [day, setDay] = useState<string | null>(null);
  const week = query.data;
  return (
    <WallBoardFrame
      eyebrow={week ? `Woche ${weekRange(week.weekStart)}` : 'Wochenplaner'}
      accent="Woche"
      tools={week && <WeekSwitcher weekStart={week.weekStart} today={week.today} ahead onChange={setStart} />}
      query={query}
      hasData={Boolean(week)}
    >
      {week && <section className="fh-glass fh-planner" aria-label="Wochenplaner"><PlannerGrid week={week} weather={weather} freshId={null} onOpen={setOpened} onDay={setDay} /></section>}
      {week && day && <DaySheet week={week} date={day} onOpen={setOpened} onClose={() => setDay(null)} />}
      {week && opened && <ItemPeek item={opened} people={week.people} wall onClose={() => setOpened(null)} />}
    </WallBoardFrame>
  );
}
