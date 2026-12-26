import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { MealRecipe } from '../types/meal';

/** Öffnet ein Rezept über `?rezept=…`, zum Beispiel nach der Abstimmung, und räumt die Adresse auf. */
export function useRecipeParam(recipes: MealRecipe[] | undefined, open: (recipe: MealRecipe) => void) {
  const [params, setParams] = useSearchParams();
  const wanted = params.get('rezept');
  useEffect(() => {
    if (!wanted || !recipes) return;
    const recipe = recipes.find(item => item.id === wanted);
    if (recipe) open(recipe);
    setParams(current => { current.delete('rezept'); return current; }, { replace: true });
    // `open` darf sich bei jedem Rendern ändern.
  }, [wanted, recipes, setParams]);
}
