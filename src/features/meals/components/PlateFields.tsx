import { ChoiceChips } from '../../../components/molecules/ChoiceChips';
import { ColorPicker } from '../../../components/molecules/ColorPicker';
import { recipeColors, recipeIcons } from '../constants/meals';
import { MealPlate } from './MealPlate';

const names: Record<string, string> = {
  '🍽️': 'Teller', '🍝': 'Nudeln', '🍕': 'Pizza', '🥗': 'Salat', '🍲': 'Eintopf', '🌮': 'Taco',
  '🥞': 'Pfannkuchen', '🍛': 'Curry', '🥪': 'Sandwich', '🥘': 'Pfanne', '🍣': 'Sushi', '🧁': 'Muffin',
};

interface PlateFieldsProps {
  icon: string;
  color: string;
  onChange: (patch: { icon?: string; color?: string }) => void;
}

/** Symbol und Tellerfarbe, solange das Gericht kein Foto hat. */
export function PlateFields({ icon, color, onChange }: PlateFieldsProps) {
  return (
    <>
      <section className="fh-recipe-section">
        <h3>Symbol <small>wird gezeigt, solange es kein Foto gibt</small></h3>
        <ChoiceChips className="fh-plate-picker" label="Symbol" variant="swatch" value={icon} onChange={next => onChange({ icon: next })} options={recipeIcons.map(item => ({ value: item, label: null, name: names[item], icon: <MealPlate icon={item} color={color} /> }))} />
      </section>
      <section className="fh-recipe-section">
        <h3>Tellerfarbe</h3>
        <ColorPicker label="Tellerfarbe" colors={recipeColors} value={color} onChange={next => onChange({ color: next })} />
      </section>
    </>
  );
}
