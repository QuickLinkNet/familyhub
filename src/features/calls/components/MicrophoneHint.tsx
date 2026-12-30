import { MicNoneRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { AllowAccess } from '../../../components/molecules/AllowAccess';
import { useMicrophonePermission } from '../../../hooks/useMicrophonePermission';
import { closeMedia, openCallMedia } from '../engine/callMedia';

const nothing = () => undefined;

/** Fragt in Ruhe vor dem ersten Anruf statt mitten im Klingeln. Ist es erlaubt, verschwindet der Hinweis von selbst. */
export function MicrophoneHint() {
  const permission = useMicrophonePermission();
  if (permission !== 'prompt' && permission !== 'denied') return null;
  const ask = async () => {
    const media = await openCallMedia(true);
    if (typeof media !== 'string') closeMedia(media);
  };
  return (
    <aside className="fh-glass fh-call-hint">
      <MicNoneRounded />
      <p><strong>Darf FamilyHub Mikrofon und Kamera benutzen?</strong><span>Nur während ihr telefoniert.</span></p>
      {permission === 'prompt' ? <Button variant="contained" onClick={() => void ask()}>Erlauben</Button> : <AllowAccess part="Mikrofon" onAllowed={nothing} />}
    </aside>
  );
}
