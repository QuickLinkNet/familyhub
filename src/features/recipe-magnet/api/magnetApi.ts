import { apiAssetUrl, apiPost } from '../../../services/apiClient';
import type { MealRecipe } from '../../meals/types/meal';
import type { CatchResult, KeepRecipeInput } from '../types/catch';

export const previewRecipe = (input: { url: string } | { text: string }) => apiPost<CatchResult>('/recipe-magnet/preview', input);
export const keepRecipe = (input: KeepRecipeInput) => apiPost<{ recipe: MealRecipe }>('/recipe-magnet/recipes', input);
export const previewPhotoUrl = (token: string | null) => (token ? apiAssetUrl(`/recipe-magnet/photos/${token}`) : null);
