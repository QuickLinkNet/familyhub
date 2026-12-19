import { PanelCard } from '../../../components/molecules/PanelCard';
import { addDays } from '../../../utils/dates';
import { NextMealPeek } from '../../meals/components/NextMealPeek';
import type { MealPlanner } from '../../meals/types/meal';
import { mainMeal } from '../utils/mainMeal';

/** „Heute gibt’s“ mit dem nächsten Essen und einem Blick auf morgen. Nur ansehen, nicht planen. */
export function KidMealCard({ planner, now }: { planner?: MealPlanner; now: Date }) {
  const tomorrow = mainMeal(planner, addDays(now, 1));
  return (
    <div className="fh-kid-meal">
      <PanelCard title="Heute gibt’s" icon={<span aria-hidden="true">🍽️</span>}>
        <NextMealPeek planner={planner} />
        {tomorrow && <p className="fh-kid-muted">Morgen: {tomorrow.title}{tomorrow.icon && <span aria-hidden="true"> {tomorrow.icon}</span>}</p>}
      </PanelCard>
    </div>
  );
}
