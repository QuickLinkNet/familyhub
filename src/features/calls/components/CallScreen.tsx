import { MicOffRounded } from '@mui/icons-material';
import { Dialog } from '@mui/material';
import { useNow } from '../../../hooks/useNow';
import { paletteAccent } from '../../../theme/paletteAccent';
import { callCenter, useCallState } from '../hooks/useCallCenter';
import { callStatus, talkTime } from '../utils/callText';
import { CallControls } from './CallControls';
import { CallFarewell } from './CallFarewell';
import { CallPicture } from './CallPicture';
import { CallVideo } from './CallVideo';
import { MicrophoneBlocked } from './MicrophoneBlocked';

function CallClock({ since }: { since: number }) {
  const now = useNow(1000).getTime();
  return <>{talkTime(Math.max(0, now - since) / 1000)}</>;
}

/** Der Anruf über der ganzen Seite, egal wo man gerade ist, auch im Spiel und im Wandmodus. */
export function CallScreen() {
  const state = useCallState();
  const { phase, person, since, local, remote, own, other } = state;
  if (!person) return null;
  const isTalking = phase === 'talking';
  const hasPicture = isTalking && other.camera && remote !== null;
  const status = callStatus(state);
  return (
    <Dialog open fullScreen disableEscapeKeyDown aria-label={phase === 'incoming' ? `${person.name} ruft dich an` : `Anruf mit ${person.name}`} PaperProps={{ className: `fh-call is-${phase}${hasPicture ? ' has-picture' : ''}`, style: paletteAccent(person.color).css }}>
      {remote && <CallVideo stream={remote} className="fh-call-remote" hidden={!hasPicture} />}
      <div className="fh-call-middle">
        <div className="fh-call-portrait"><i aria-hidden="true" /><i aria-hidden="true" /><i aria-hidden="true" /><CallPicture person={person} /></div>
        <header>
          <h1>{person.name}</h1>
          {phase !== 'over' && <p role={isTalking ? undefined : 'status'}>{status || (since !== null && <CallClock since={since} />)}</p>}
          {isTalking && !other.mic && <span className="fh-call-mute"><MicOffRounded /> stumm</span>}
        </header>
        {state.problem && <MicrophoneBlocked problem={state.problem} onAllowed={callCenter.answer} />}
        {phase === 'over' && <CallFarewell state={state} />}
      </div>
      {local && own.camera && <CallVideo stream={local} className="fh-call-own" isOwn mirrored={state.facing === 'user'} />}
      {phase !== 'over' && <CallControls phase={phase} own={own} />}
    </Dialog>
  );
}
