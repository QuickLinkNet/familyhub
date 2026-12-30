import { AllowAccess } from '../../../components/molecules/AllowAccess';
import type { MediaProblem } from '../../../utils/mediaAccess';

/** Warum es ohne Mikrofon nicht weitergeht und was jetzt hilft. */
export function MicrophoneHelp({ problem, onAllowed }: { problem: MediaProblem; onAllowed: () => void }) {
  if (problem === 'denied') return <AllowAccess part="Mikrofon" onAllowed={onAllowed} />;
  return <p>Dieses Gerät hat kein Mikrofon, oder eine andere App benutzt es gerade.</p>;
}
