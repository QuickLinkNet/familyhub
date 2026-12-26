import { apiAssetUrl, apiDelete, apiGet, apiPost, apiPut, apiUpload } from '../../../services/apiClient';
import type { MealPlanner, MealRecipe, PlanMealInput, RecipeCreated, RecipeInput } from '../types/meal';

export const getMealPlanner = (from: string, to: string, signal?: AbortSignal) => apiGet<MealPlanner>(`/meal-planner?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`, signal);
export const createRecipe = (input: RecipeInput) => apiPost<RecipeCreated>('/meal-recipes', input);
export const updateRecipe = (id: string, input: RecipeInput) => apiPut<MealPlanner>(`/meal-recipes/${id}`, input);
export const deleteRecipe = (id: string) => apiDelete<void>(`/meal-recipes/${id}`);
export const planMeal = (input: PlanMealInput) => apiPost<MealPlanner>('/meal-plan', input);
export const deleteMealEntry = (id: string) => apiDelete<void>(`/meal-plan/${id}`);
export const addRecipeToShopping = (id: string, listId: string, servings: number, ingredientIds?: string[]) => apiPost<{ addedCount: number; recipeTitle: string; listId: string; servings: number }>(`/meal-recipes/${id}/add-to-shopping`, { listId, servings, ingredientIds });

export const uploadRecipePhoto = (id: string, photo: Blob) => {
  const form = new FormData();
  form.append('photo', photo, 'rezept.jpg');
  return apiUpload<{ photoId: string }>(`/meal-recipes/${id}/photo`, form);
};
export const deleteRecipePhoto = (id: string) => apiDelete<void>(`/meal-recipes/${id}/photo`);
/** Die Kennung des Fotos steht in der Adresse, damit nach einem Wechsel nie das alte Bild erscheint. */
export const recipePhotoUrl = ({ id, photoId }: Pick<MealRecipe, 'id' | 'photoId'>) => (photoId ? apiAssetUrl(`/meal-recipes/${id}/photo?v=${photoId}`) : null);
