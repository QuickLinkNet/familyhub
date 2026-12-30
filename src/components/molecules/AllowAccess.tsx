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
  const [refused, setRefused] = useState(false);
  // Auf den Geräten der Kinder entscheiden die Eltern über Mikrofon und Kamera.
  if (!isAdult || !canAskAgain(part)) return <AllowSteps part={part} last={last} />;
  return (
    <div className="fh-allow">
      <AllowButton part={part} onAllowed={onAllowed} onRefused={() => setRefused(true)} />
      {refused && <><p>Das hat nicht geklappt. So geht es von Hand:</p><AllowSteps part={part} last={last} /></>}
    </div>
  );
}
