import { DoorTitle } from '../../../components/atoms/DoorTitle';
import { DoorCard } from '../../../components/templates/DoorPage';
import { LetterPicture } from './LetterPicture';

/** Der Link ist abgelaufen, beendet oder war nie gültig. */
export function ShareGone() {
  return (
    <DoorCard guest noIndex>
      <LetterPicture />
      <DoorTitle accent="nicht mehr da.">Diese Post ist</DoorTitle>
      <p className="fh-door-lead">Der Link ist abgelaufen oder wurde beendet. Frag die Person, die ihn dir geschickt hat, nach einem neuen.</p>
    </DoorCard>
  );
}
