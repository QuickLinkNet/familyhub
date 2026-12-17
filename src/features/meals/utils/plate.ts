import { recipePhotoUrl } from '../api/mealApi';
import type { MealRecipe } from '../types/meal';

/** Was auf dem Teller liegt: das Foto des Gerichts oder sein Symbol. */
export const plate = (recipe: MealRecipe) => ({ icon: recipe.icon, color: recipe.color, photo: recipePhotoUrl(recipe) });
