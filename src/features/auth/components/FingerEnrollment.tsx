import { FrontDoorPage } from '../../../components/templates/FrontDoorPage';
import { firstName } from '../../../utils/callName';
import { isAppleMobile } from '../../../utils/deviceLabel';
import { passkeyMessage, useAddPasskey } from '../hooks/usePasskeys';
import { rememberAtDoor } from '../utils/doorMemory';

/** „Dein Schlüssel, Jonas!“: einmal auflegen, ab dann öffnet der Finger die Tür. */
export function FingerEnrollment({ name, onDone }: { name: string; onDone: () => void }) {
  const add = useAddPasskey();
  const skip = () => {
    rememberAtDoor({ fingerDeclined: true });
    onDone();
  };
  return (
    <FrontDoorPage
      title="Dein Schlüssel,"
      accent={`${firstName(name)}!`}
      sign="finger"
      label={isAppleMobile() ? 'Einmal bestätigen' : 'Einmal auflegen'}
      busy={add.isPending}
      error={add.isError ? passkeyMessage(add.error) : null}
      onTouch={() => add.mutate(undefined, { onSuccess: onDone })}
    >
      <button type="button" className="fh-fd-link" onClick={skip}>Ohne Finger weiter</button>
    </FrontDoorPage>
  );
}
