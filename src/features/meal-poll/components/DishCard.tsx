import { AccessTimeRounded, ShoppingCartOutlined } from '@mui/icons-material';
import type { MealRecipe } from '../../meals/types/meal';
import { DishPhoto } from './DishPhoto';

/** Eine Karte im Stapel. */
export function DishCard({ recipe }: { recipe: MealRecipe }) {
  const count = recipe.ingredients.length;
  return (
    <article className="fh-dish-card">
      <DishPhoto recipe={recipe} />
      <h2>{recipe.title}</h2>
      <p>
        {recipe.prepMinutes && <span><AccessTimeRounded />{recipe.prepMinutes} Min.</span>}
        {count > 0 && <span><ShoppingCartOutlined />{count === 1 ? '1 Zutat' : `${count} Zutaten`}</span>}
      </p>
    </article>
  );
}
