import type { ShoppingCategory } from '../../shopping/types/shopping';
import { recipeColors, recipeIcons } from '../constants/meals';
import type { MealRecipe, RecipeInput } from '../types/meal';
import { joinQuantity, noUnit, splitQuantity } from './quantity';

export interface IngredientDraft {
  key: string;
  name: string;
  amount: string;
  unit: string;
  category: ShoppingCategory;
  /** Von Hand gewählt oder schon gespeichert: wird nicht mehr automatisch geändert. */
  fixed: boolean;
}

export interface StepDraft { key: string; text: string; }

export interface RecipeDraft extends Omit<RecipeInput, 'ingredients' | 'instructions'> {
  ingredients: IngredientDraft[];
  steps: StepDraft[];
}

let created = 0;
const newKey = () => `neu-${created += 1}`;
export const newIngredient = (): IngredientDraft => ({ key: newKey(), name: '', amount: '', unit: noUnit, category: 'OTHER', fixed: false });
export const newStep = (text = ''): StepDraft => ({ key: newKey(), text });

export function toDraft(recipe?: MealRecipe): RecipeDraft {
  return {
    title: recipe?.title ?? '',
    description: recipe?.description ?? '',
    icon: recipe?.icon ?? recipeIcons[0],
    color: recipe?.color ?? recipeColors[0],
    prepMinutes: recipe?.prepMinutes ?? '',
    servings: recipe?.servings ?? 4,
    category: recipe?.category ?? 'MAIN',
    ingredients: recipe?.ingredients.length
      ? recipe.ingredients.map(({ name, quantity, category }) => ({ key: newKey(), name, ...splitQuantity(quantity), category, fixed: category !== 'OTHER' }))
      : [newIngredient()],
    steps: recipe?.instructions.length ? recipe.instructions.map(newStep) : [newStep()],
  };
}

export const toInput = ({ ingredients, steps, ...recipe }: RecipeDraft): RecipeInput => ({
  ...recipe,
  title: recipe.title.trim(),
  ingredients: ingredients.filter(item => item.name.trim()).map(({ name, amount, unit, category }) => ({ name: name.trim(), quantity: joinQuantity(amount, unit), category })),
  instructions: steps.map(step => step.text.trim()).filter(Boolean),
});
