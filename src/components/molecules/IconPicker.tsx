import { ChoiceChips } from './ChoiceChips';

const names: Record<string, string> = {
  '📋': 'Klemmbrett', '🧳': 'Koffer', '🏠': 'Haus', '🎉': 'Konfetti', '💡': 'Glühbirne', '🎁': 'Geschenk', '🛠️': 'Werkzeug', '🌱': 'Pflänzchen',
  '🎯': 'Zielscheibe', '🏕️': 'Zelt', '🚲': 'Fahrrad', '🎡': 'Riesenrad', '🌳': 'Baum', '🍕': 'Pizza', '🏖️': 'Strand', '🎬': 'Film',
  '🎨': 'Farben', '🧩': 'Puzzle', '⭐': 'Stern', '❤️': 'Herz', '🍦': 'Eis', '🎮': 'Spiel', '📚': 'Bücher', '🏆': 'Pokal', '⚽': 'Fußball', '🧸': 'Teddy',
};

/** Ein Symbol aus einer festen Auswahl. */
export function IconPicker({ icons, value, onChange }: { icons: readonly string[]; value: string; onChange: (icon: string) => void }) {
  return <ChoiceChips className="fh-icon-picker" label="Symbol" variant="swatch" value={value} onChange={onChange} options={icons.map(icon => ({ value: icon, label: icon, name: names[icon] ?? icon }))} />;
}
