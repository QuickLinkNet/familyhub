import { CallEndRounded, CallRounded, CameraswitchRounded, MicOffRounded, MicRounded, VideocamOffRounded, VideocamRounded } from '@mui/icons-material';
import type { CallState } from '../engine/callCenter';
import { callCenter } from '../hooks/useCallCenter';
import { isTouchDevice } from '../../../utils/deviceLabel';
import { CallKey } from './CallKey';

/** Die Tasten unten. Wenn es klingelt, sind es nur zwei große und die Kamera. */
export function CallControls({ phase, own }: Pick<CallState, 'phase' | 'own'>) {
  const camera = <CallKey icon={own.camera ? <VideocamRounded /> : <VideocamOffRounded />} label={own.camera ? 'Kamera an' : 'Kamera aus'} off={!own.camera} onClick={callCenter.toggleCamera} />;
  if (phase === 'incoming') {
    return (
      <div className="fh-call-keys is-incoming">
        <CallKey tone="leave" icon={<CallEndRounded />} label="Auflegen" onClick={callCenter.hangUp} />
        {camera}
        <CallKey tone="answer" icon={<CallRounded />} label="Annehmen" onClick={callCenter.answer} />
      </div>
    );
  }
  const isOpen = phase === 'ringing' || phase === 'connecting' || phase === 'talking';
  return (
    <div className="fh-call-keys">
      {isOpen && <CallKey icon={own.mic ? <MicRounded /> : <MicOffRounded />} label={own.mic ? 'Ton an' : 'Stumm'} off={!own.mic} onClick={callCenter.toggleMic} />}
      {isOpen && camera}
      {isOpen && own.camera && isTouchDevice() && <CallKey icon={<CameraswitchRounded />} label="Drehen" onClick={callCenter.flipCamera} />}
      <CallKey tone="leave" icon={<CallEndRounded />} label="Auflegen" onClick={callCenter.hangUp} />
    </div>
  );
}
