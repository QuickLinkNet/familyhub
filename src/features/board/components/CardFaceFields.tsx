import { MagnetFaceFields } from '../../../components/organisms/MagnetFaceFields';
import { SwitchRow } from '../../../components/molecules/SwitchRow';
import { cardGroups, cardIcons } from '../constants/cardGroups';
import type { CardFace } from '../types/board';

/** Beschriften einer leeren Karte: Text, Bild, Farbgruppe, vertraulich. */
export function CardFaceFields({ face, onChange }: { face: CardFace; onChange: (face: CardFace) => void }) {
  return (
    <>
      <MagnetFaceFields face={face} onChange={onChange} label="Was steht auf der Karte?" placeholder="Zum Beispiel: Hühner füttern" icons={cardIcons} groups={cardGroups} />
      <SwitchRow title="Vertraulich" note="Nur ihr und das Kind seht die Karte. Sie hängt nie am Wandbildschirm." checked={face.isPrivate} onChange={isPrivate => onChange({ ...face, isPrivate })} />
    </>
  );
}
