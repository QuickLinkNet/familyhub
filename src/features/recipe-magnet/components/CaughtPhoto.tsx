import { AccessTimeRounded, FormatListNumberedRounded, LinkRounded, RestaurantRounded } from '@mui/icons-material';
import { useState, type CSSProperties } from 'react';
import { MealPlate } from '../../meals/components/MealPlate';
import { recipeCategoryMeta } from '../../meals/constants/meals';
import { previewPhotoUrl } from '../api/magnetApi';
import type { CaughtRecipe } from '../types/catch';
import { siteName } from '../utils/links';

/** Links das große Foto mit Titel, am Handy der Kopf der Seite. Ohne Foto liegt das Symbol auf dem Teller. */
export function CaughtPhoto({ recipe, title }: { recipe: CaughtRecipe; title: string }) {
  const [broken, setBroken] = useState(false);
  const photo = previewPhotoUrl(recipe.photoToken);
  const visible = photo !== null && !broken;
  const steps = recipe.instructions.length;
  return (
    <figure className={`fh-catch-photo${visible ? ' has-photo' : ''}`} style={{ '--fh-meal-color': recipe.color } as CSSProperties}>
      {visible ? <img src={photo} alt="" onError={() => setBroken(true)} /> : <MealPlate icon={recipe.icon} color={recipe.color} size="xl" />}
      <figcaption>
        <em>Gefangen!</em>
        <h3>{title || 'Euer neues Gericht'}</h3>
        <p>
          {recipe.prepMinutes && <span><AccessTimeRounded />{recipe.prepMinutes} Min.</span>}
          {steps > 0 && <span className="fh-only-wide"><FormatListNumberedRounded />{steps === 1 ? '1 Schritt' : `${steps} Schritte`}</span>}
          <span className="fh-only-wide"><RestaurantRounded />{recipeCategoryMeta[recipe.category].label}</span>
          {recipe.sourceUrl && <span className="fh-only-mobile"><LinkRounded />{siteName(recipe.sourceUrl)}</span>}
        </p>
      </figcaption>
    </figure>
  );
}
