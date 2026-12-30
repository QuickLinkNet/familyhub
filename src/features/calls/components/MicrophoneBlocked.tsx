import { MicOffRounded } from '@mui/icons-material';
import type { MediaProblem } from '../../../utils/mediaAccess';
import { MicrophoneHelp } from './MicrophoneHelp';

/** Ohne Mikrofon geht kein Anruf. Ist es erlaubt, geht der Anruf gleich weiter. */
export function MicrophoneBlocked({ problem, onAllowed }: { problem: MediaProblem; onAllowed: () => void }) {
  return (
    <div className="fh-call-blocked" role="alert">
      <MicOffRounded />
      <h2>Das Mikrofon ist aus.</h2>
      <MicrophoneHelp problem={problem} onAllowed={onAllowed} />
    </div>
  );
}
