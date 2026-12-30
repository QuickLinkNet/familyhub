import { MicOffRounded } from '@mui/icons-material';
import { AllowSteps } from '../../../components/molecules/AllowSteps';
import type { MediaProblem } from '../../../utils/mediaAccess';

/** Ohne Mikrofon geht kein Anruf. Mit den Schritten für genau dieses Gerät. */
export function MicrophoneBlocked({ problem }: { problem: MediaProblem }) {
  return (
    <div className="fh-call-blocked" role="alert">
      <MicOffRounded />
      <h2>Das Mikrofon ist aus.</h2>
      {problem === 'denied' ? <AllowSteps part="Mikrofon" /> : <p>Dieses Gerät hat kein Mikrofon, oder eine andere App benutzt es gerade.</p>}
    </div>
  );
}
