import { Box, Typography } from '@mui/material';
import { useNow } from '../../../hooks/useNow';
import type { MealPlanner, MealType } from '../types/meal';
import { localDate } from '../utils/mealDates';

const labels: Record<MealType, string> = { BREAKFAST: 'Frühstück', LUNCH: 'Mittagessen', DINNER: 'Abendessen' };

/** Vor 14 Uhr das Mittagessen, danach das Abendessen, sonst was noch geplant ist. */
export function NextMealPeek({ planner }: { planner?: MealPlanner }) {
  const now = useNow();
  const today = (planner?.entries ?? []).filter(entry => entry.date === localDate(now));
  const order: MealType[] = now.getHours() < 14 ? ['LUNCH', 'DINNER'] : ['DINNER'];
  const entry = order.map(type => today.find(item => item.mealType === type)).find(Boolean);
  if (!entry) return <Typography className="fh-widget-empty">Für heute ist noch nichts geplant.</Typography>;
  const recipe = planner?.recipes.find(item => item.id === entry.recipeId);
  return (
    <Box className="fh-meal-peek">
      <span className="fh-peek-plate" aria-hidden="true">{recipe?.icon ?? '🍽️'}</span>
      <Box minWidth={0}>
        <Typography className="fh-meal-peek-label">{labels[entry.mealType]}</Typography>
        <Typography className="fh-meal-peek-title">{entry.title}</Typography>
        {(recipe?.prepMinutes || entry.note) && <Typography className="fh-meal-peek-note">{[recipe?.prepMinutes && `${recipe.prepMinutes} Min`, entry.note].filter(Boolean).join(' · ')}</Typography>}
      </Box>
    </Box>
  );
}
