import { MicOffRounded } from '@mui/icons-material';
import { AllowAccess } from '../../../components/molecules/AllowAccess';
import type { MediaProblem } from '../../../utils/mediaAccess';

/** Ohne Mikrofon geht kein Anruf. Ist es erlaubt, geht der Anruf gleich weiter. */
export function MicrophoneBlocked({ problem, onAllowed }: { problem: MediaProblem; onAllowed: () => void }) {
  return (
    <div className="fh-call-blocked" role="alert">
      <MicOffRounded />
      <h2>Das Mikrofon ist aus.</h2>
      {problem === 'denied' ? <AllowAccess part="Mikrofon" onAllowed={onAllowed} /> : <p>Dieses Gerät hat kein Mikrofon, oder eine andere App benutzt es gerade.</p>}
    </div>
  );
}
