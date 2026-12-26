import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import type { MealRecipe } from '../../meals/types/meal';
import { shelfFor } from '../../meals/utils/shelves';
import { keepRecipe } from '../api/magnetApi';
import type { CaughtRecipe } from '../types/catch';
import { groupByShelf } from '../utils/groupByShelf';

/** Ein gespeichertes Rezept mit dem, was die Familie davon einkaufen will. */
export interface KeptRecipe { recipe: MealRecipe; servings: number; ingredientIds: string[]; }

/** Vorschau eines Rezepts: Portionen, Haken und das Speichern. */
export function useCaughtRecipe(caught: CaughtRecipe) {
  const client = useQueryClient();
  const [title, setTitle] = useState(caught.title);
  const [servings, setServings] = useState(caught.servings);
  const [picked, setPicked] = useState<ReadonlySet<number>>(() => new Set(caught.ingredients.flatMap(({ atHome }, index) => (atHome ? [] : [index]))));
  const groups = useMemo(() => groupByShelf(caught.ingredients), [caught]);
  const save = useMutation({ mutationFn: keepRecipe, onSuccess: () => client.invalidateQueries({ queryKey: ['meal-planner'] }) });

  const toggle = (index: number) => setPicked(current => {
    const next = new Set(current);
    if (!next.delete(index)) next.add(index);
    return next;
  });

  const keep = async (): Promise<KeptRecipe> => {
    const { recipe } = await save.mutateAsync({
      ...caught,
      title: title.trim(),
      prepMinutes: caught.prepMinutes ?? '',
      ingredients: caught.ingredients.map(({ name, quantity }) => ({ name, quantity, category: shelfFor(name) })),
      pantry: caught.ingredients.flatMap(({ name, atHome }, index) => (atHome === picked.has(index) ? [{ name, atHome: !atHome }] : [])),
    });
    return { recipe, servings, ingredientIds: recipe.ingredients.flatMap(({ id }, index) => (id && picked.has(index) ? [id] : [])) };
  };

  return { title, setTitle, servings, setServings, picked, toggle, groups, keep, isSaving: save.isPending, error: save.error, isReady: title.trim().length >= 2 };
}
