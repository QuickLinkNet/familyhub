import type { MealPlanner } from '../../meals/types/meal';

const dayKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

/** Hauptgericht eines Tages: Abendessen, sonst Mittagessen. */
export function mainMeal(planner: MealPlanner | undefined, day: Date) {
  const entries = (planner?.entries ?? []).filter(entry => entry.date === dayKey(day));
  const entry = entries.find(item => item.mealType === 'DINNER') ?? entries.find(item => item.mealType === 'LUNCH');
  return entry ? { title: entry.title, icon: planner?.recipes.find(recipe => recipe.id === entry.recipeId)?.icon ?? null } : null;
}
