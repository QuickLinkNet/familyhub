import { AddRounded } from '@mui/icons-material';
import { IconButton } from '@mui/material';
import type { MealRecipe } from '../../meals/types/meal';
import type { MealPoll } from '../types/poll';
import { DishPhoto } from './DishPhoto';

interface RunnersUpProps {
  entries: MealPoll['runnersUp'];
  recipes: MealRecipe[];
  voters: number;
  /** Fehlt, wenn das Profil nicht planen darf. */
  onPlan?: (recipe: MealRecipe) => void;
}

/** Auch beliebt: gleich für einen anderen Tag einplanen. */
export function RunnersUp({ entries, recipes, voters, onPlan }: RunnersUpProps) {
  const rows = entries.flatMap(({ recipeId, votes }) => {
    const recipe = recipes.find(item => item.id === recipeId);
    return recipe ? [{ recipe, votes }] : [];
  });
  if (!rows.length) return null;
  return (
    <aside className="fh-runners">
      <h3>Auch beliebt</h3>
      <ul>
        {rows.map(({ recipe, votes }) => (
          <li key={recipe.id}>
            <DishPhoto recipe={recipe} />
            <span><b>{recipe.title}</b><small>{votes} von {voters} {votes === 1 ? 'wollte' : 'wollten'} das</small></span>
            {onPlan && <IconButton aria-label={`${recipe.title} einplanen`} onClick={() => onPlan(recipe)}><AddRounded /></IconButton>}
          </li>
        ))}
      </ul>
    </aside>
  );
}
