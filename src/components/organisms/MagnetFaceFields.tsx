import { cardAccent, type CardAccentId } from '../../theme/cardAccents';
import { ChoiceChips } from '../molecules/ChoiceChips';
import { CountedField } from '../molecules/CountedField';
import { FormField } from '../molecules/FormField';
import { IconPicker } from '../molecules/IconPicker';

/** Länger passt der Text nicht auf Karte oder Magnet. */
const maxTitle = 40;

interface MagnetFaceFieldsProps<G extends string, F extends { title: string; icon: string; group: G }> {
  face: F;
  onChange: (face: F) => void;
  label: string;
  placeholder: string;
  icons: readonly string[];
  groups: { key: G; label: string; icon: string; accent: CardAccentId }[];
}

/** Eine leere Karte oder einen leeren Magneten beschriften: Text, Bild, Farbgruppe. */
export function MagnetFaceFields<G extends string, F extends { title: string; icon: string; group: G }>({ face, onChange, label, placeholder, icons, groups }: MagnetFaceFieldsProps<G, F>) {
  return (
    <>
      <CountedField id="magnet-title" label={label} placeholder={placeholder} autoFocus maxLength={maxTitle} value={face.title} onChange={title => onChange({ ...face, title })} />
      <FormField label="Bild">
        <IconPicker icons={icons} value={face.icon} onChange={icon => onChange({ ...face, icon })} />
      </FormField>
      <FormField label="Farbgruppe">
        <ChoiceChips<G>
          className="fh-card-groups"
          label="Farbgruppe"
          value={face.group}
          onChange={group => onChange({ ...face, group })}
          options={groups.map(({ key, label: text, icon, accent }) => ({ value: key, label: text, icon: <span style={cardAccent(accent)} aria-hidden="true">{icon}</span> }))}
        />
      </FormField>
    </>
  );
}
