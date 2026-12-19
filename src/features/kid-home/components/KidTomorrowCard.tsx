import { PanelCard } from '../../../components/molecules/PanelCard';
import { addDays } from '../../../utils/dates';
import type { CalendarEvent } from '../../calendar/types/calendar';
import { eventTime } from '../../calendar/utils/eventTiming';
import type { MealPlanner } from '../../meals/types/meal';
import { mainMeal } from '../utils/mainMeal';

interface KidTomorrowCardProps {
  now: Date;
  title: { title: string; free: boolean };
  events: CalendarEvent[];
  planner?: MealPlanner;
}

/** Abends statt der Essenskarte: der nächste Tag in einem Satz (Spec 22, §10). */
export function KidTomorrowCard({ now, title, events, planner }: KidTomorrowCardProps) {
  const meal = mainMeal(planner, addDays(now, 1));
  const first = [...events].sort((a, b) => a.startsAt.localeCompare(b.startsAt))[0];
  const details = [first && `${eventTime(first.startsAt)} ${first.title}`, meal && `Essen: ${meal.title}`].filter(Boolean).join(' · ');
  return (
    <div className="fh-kid-meal">
      <PanelCard title="Morgen" icon={<span aria-hidden="true">🌅</span>}>
        <div className="fh-kid-tomorrow">
          <span aria-hidden="true">{title.free ? '🎉' : '🎒'}</span>
          <div><strong>{title.title}</strong>{details && <small>{details}</small>}</div>
        </div>
      </PanelCard>
    </div>
  );
}
