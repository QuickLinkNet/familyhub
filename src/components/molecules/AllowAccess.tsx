import { Button } from '@mui/material';
import { useState } from 'react';
import { useCurrentUser } from '../../features/auth/hooks/useCurrentUser';
import { canAskAgain, type MediaPart } from '../../utils/mediaAccess';
import { AllowButton } from '../atoms/AllowButton';
import { AllowSteps } from './AllowSteps';

interface AllowAccessProps {
  part: MediaPart;
  onAllowed: () => void;
  /** Letzter Rat am Computer. */
  last?: string;
}

/** Kamera oder Mikrofon ist gesperrt: direkt hier wieder erlauben. Kann der Browser das nicht oder klappt es nicht, stehen da die Schritte von Hand. */
export function AllowAccess({ part, onAllowed, last }: AllowAccessProps) {
  const { isAdult } = useCurrentUser();
  const [needsHelp, setNeedsHelp] = useState(false);
  // Auf den Geräten der Kinder entscheiden die Eltern über Mikrofon und Kamera.
  if (!isAdult || !canAskAgain(part)) return <AllowSteps part={part} last={last} />;
  return (
    <div className="fh-allow">
      <AllowButton part={part} onAllowed={onAllowed} onRefused={() => setNeedsHelp(true)} />
      {/* Manche Handys lehnen ab, ohne es zu melden. Deshalb kommt man auch selbst zu den Schritten. */}
      {needsHelp ? <><p>So geht es von Hand:</p><AllowSteps part={part} last={last} asked /></> : <Button size="small" color="inherit" onClick={() => setNeedsHelp(true)}>Klappt nicht?</Button>}
    </div>
  );
}
