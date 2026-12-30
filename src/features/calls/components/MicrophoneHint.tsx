import { MicNoneRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useState } from 'react';
import { useMicrophonePermission } from '../../../hooks/useMicrophonePermission';
import { canAskAgain, type MediaProblem } from '../../../utils/mediaAccess';
import { closeMedia, openCallMedia } from '../engine/callMedia';
import { MicrophoneHelp } from './MicrophoneHelp';

/** Fragt in Ruhe vor dem ersten Anruf statt mitten im Klingeln. Ist es erlaubt, verschwindet der Hinweis von selbst. */
export function MicrophoneHint() {
  const permission = useMicrophonePermission();
  const [problem, setProblem] = useState<MediaProblem | null>(null);
  const [isAllowed, setAllowed] = useState(false);
  if (isAllowed || (permission !== 'prompt' && permission !== 'denied')) return null;
  const ask = async () => {
    const media = await openCallMedia(true);
    if (typeof media === 'string') { setProblem(media); return; }
    closeMedia(media);
    setAllowed(true);
  };
  // Der Knopf des Browsers fragt auch dann, wenn das Handy selbst noch sperrt. Der eigene bleibt für ältere Browser.
  const shown = problem ?? (permission === 'denied' || canAskAgain('Mikrofon') ? 'denied' : null);
  return (
    <aside className="fh-glass fh-call-hint">
      <MicNoneRounded />
      <p><strong>Darf FamilyHub Mikrofon und Kamera benutzen?</strong><span>Nur während ihr telefoniert.</span></p>
      {shown ? <MicrophoneHelp problem={shown} onAllowed={() => setAllowed(true)} /> : <Button variant="contained" onClick={() => void ask()}>Erlauben</Button>}
    </aside>
  );
}
