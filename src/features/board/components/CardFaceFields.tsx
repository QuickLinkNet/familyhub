import { ChoiceChips } from '../../../components/molecules/ChoiceChips';
import { CountedField } from '../../../components/molecules/CountedField';
import { FormField } from '../../../components/molecules/FormField';
import { IconPicker } from '../../../components/molecules/IconPicker';
import { SwitchRow } from '../../../components/molecules/SwitchRow';
import { cardAccent } from '../../../theme/cardAccents';
import { cardGroups, cardIcons } from '../constants/cardGroups';
import type { CardFace, CardGroupKey } from '../types/board';

/** Länger passt der Text nicht in zwei Zeilen auf den Kartenstreifen. */
const maxTitle = 40;

/** Beschriften einer leeren Karte: Text, Bild, Farbgruppe, vertraulich. */
export function CardFaceFields({ face, onChange }: { face: CardFace; onChange: (face: CardFace) => void }) {
  return (
    <>
      <CountedField id="board-card-title" label="Was steht auf der Karte?" placeholder="Zum Beispiel: Hühner füttern" autoFocus maxLength={maxTitle} value={face.title} onChange={title => onChange({ ...face, title })} />
      <FormField label="Bild">
        <IconPicker icons={cardIcons} value={face.icon} onChange={icon => onChange({ ...face, icon })} />
      </FormField>
      <FormField label="Farbgruppe">
        <ChoiceChips<CardGroupKey>
          className="fh-card-groups"
          label="Farbgruppe"
          value={face.group}
          onChange={group => onChange({ ...face, group })}
          options={cardGroups.map(({ key, label, icon, accent }) => ({ value: key, label, icon: <span style={cardAccent(accent)} aria-hidden="true">{icon}</span> }))}
        />
      </FormField>
      <SwitchRow title="Vertraulich" note="Nur ihr und das Kind seht die Karte. Sie hängt nie am Wandbildschirm." checked={face.isPrivate} onChange={isPrivate => onChange({ ...face, isPrivate })} />
    </>
  );
}
