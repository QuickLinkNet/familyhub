import type { RecipeInput } from '../../meals/types/meal';

export interface CaughtIngredient { name: string; quantity: string; /** Habt ihr meist da, deshalb nicht angehakt. */ atHome: boolean; }

/** Vorschau eines gefangenen Rezepts. Gespeichert ist noch nichts. */
export interface CaughtRecipe extends Pick<RecipeInput, 'title' | 'description' | 'servings' | 'category' | 'icon' | 'color' | 'instructions'> {
  prepMinutes: number | null;
  ingredients: CaughtIngredient[];
  sourceUrl: string | null;
  photoToken: string | null;
}

/** Steht der Link schon im Regal, kommt nur die Kennung des Rezepts. */
export type CatchResult = { existingRecipeId: string; recipe?: undefined } | { recipe: CaughtRecipe; existingRecipeId?: undefined };

export interface KeepRecipeInput extends RecipeInput {
  sourceUrl: string | null;
  photoToken: string | null;
  /** Von Hand geänderte Haken, damit FamilyHub sie sich merkt. */
  pantry: { name: string; atHome: boolean }[];
}
