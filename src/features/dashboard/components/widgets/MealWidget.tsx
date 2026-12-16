import { AddRounded, RestaurantMenuRounded } from '@mui/icons-material';
import { Link } from 'react-router-dom';
import { WidgetCard } from '../../../../components/molecules/WidgetCard';
import { localDate, shortWeekday } from '../../../../utils/dates';
import { NextMealPeek } from '../../../meals/components/NextMealPeek';
import { useMealPlanner } from '../../../meals/hooks/useMeals';
import { weekDays, weekStart } from '../../../meals/utils/mealDates';

export function MealWidget({ now }: { now: Date }) {
  const days = weekDays(weekStart(now));
  const planner = useMealPlanner(localDate(days[0]), localDate(days[6]));
  const dinner = (day: Date) => planner.data?.entries.find(entry => entry.date === localDate(day) && entry.mealType === 'DINNER');
  return (
    <WidgetCard title="Heute essen wir" icon={<RestaurantMenuRounded />} link={{ to: '/meals', label: 'Plan' }} query={planner}>
      <NextMealPeek planner={planner.data} />
      <div className="fh-meal-week">
        {days.map(day => {
          const entry = dinner(day);
          return <Link key={localDate(day)} to="/meals" className={localDate(day) === localDate(now) ? 'is-today' : undefined} title={entry?.title ?? 'Noch frei'}><small>{shortWeekday(day)}</small><span>{entry?.title.split(/[\s-]/)[0] ?? <AddRounded />}</span></Link>;
        })}
      </div>
    </WidgetCard>
  );
}
