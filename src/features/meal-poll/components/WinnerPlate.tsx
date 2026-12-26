import type { CSSProperties } from 'react';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import type { FamilyMember } from '../../family/types/familyMember';
import type { MealRecipe } from '../../meals/types/meal';
import { callFor } from '../utils/texts';
import { DishPhoto } from './DishPhoto';

/** Plätze rund um den Teller in Grad, 0 ist rechts. */
const seats = [-133, -47, 162, 47, 106, 0, 200, -90];

/** Der Teller in der Mitte, drumherum alle, die Ja gesagt haben. */
export function WinnerPlate({ recipe, fans }: { recipe: MealRecipe; fans: FamilyMember[] }) {
  return (
    <div className="fh-winner-plate">
      <div className="fh-plate-disc"><DishPhoto recipe={recipe} /></div>
      {fans.length > 0 && (
        <ul aria-label="Das wollten">
          {fans.slice(0, seats.length).map((fan, place) => (
            <li key={fan.id} aria-label={fan.name} className={`is-seat-${place}`} style={{ '--seat': `${seats[place]}deg`, '--place': place } as CSSProperties}>
              <MemberAvatar name={fan.name} color={fan.color} />
              {callFor(place) && <em aria-hidden="true">{callFor(place)}</em>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
