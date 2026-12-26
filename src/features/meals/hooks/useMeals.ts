import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { addRecipeToShopping, createRecipe, deleteMealEntry, deleteRecipe, deleteRecipePhoto, getMealPlanner, planMeal, updateRecipe, uploadRecipePhoto } from '../api/mealApi';
import type { PlanMealInput, RecipeInput } from '../types/meal';

export const useMealPlanner = (from: string, to: string, enabled = true) => useQuery({ queryKey: ['meal-planner', from, to], queryFn: ({ signal }) => getMealPlanner(from, to, signal), enabled });
const mealMutation = <T, R>(fn: (input: T) => Promise<R>) => { const client = useQueryClient(); return useMutation({ mutationFn: fn, onSuccess: () => client.invalidateQueries({ queryKey: ['meal-planner'] }) }); };
/** Anlegen oder ändern, liefert die Kennung des Gerichts. */
export const useSaveRecipe = () => mealMutation(async ({ id, recipe }: { id?: string; recipe: RecipeInput }) => {
  if (!id) return (await createRecipe(recipe)).recipeId;
  await updateRecipe(id, recipe);
  return id;
});
export const useSaveRecipePhoto = () => mealMutation(async ({ id, photo }: { id: string; photo: Blob | null }) => { await (photo ? uploadRecipePhoto(id, photo) : deleteRecipePhoto(id)); });
export const useDeleteRecipe = () => mealMutation((id: string) => deleteRecipe(id));
export const usePlanMeal = () => mealMutation((input: PlanMealInput) => planMeal(input));
export const useDeleteMealEntry = () => mealMutation((id: string) => deleteMealEntry(id));
export const useAddRecipeToShopping = () => { const client = useQueryClient(); return useMutation({ mutationFn: (input: { recipeId: string; listId: string; servings: number; ingredientIds?: string[] }) => addRecipeToShopping(input.recipeId, input.listId, input.servings, input.ingredientIds), onSuccess: () => client.invalidateQueries({ queryKey: ['shopping-lists'] }) }); };
