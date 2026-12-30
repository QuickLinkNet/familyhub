import { Button } from '@mui/material';
import { useEffect } from 'react';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import type { CallState } from '../engine/callCenter';
import { callCenter } from '../hooks/useCallCenter';
import { useCallPeople } from '../hooks/useCallPeople';
import { callFarewell } from '../utils/callText';
import { CallPeople } from './CallPeople';
import { MicrophoneBlocked } from './MicrophoneBlocked';

const waveMs = 2400;
/** Ein verpasster Anruf darf stehen bleiben, aber nicht bis morgen. */
const patienceMs = 5 * 60_000;

/** Nach dem Anruf: ein Winken oder was man jetzt tun kann. Kinder sehen gleich, wen sie sonst anrufen können. */
export function CallFarewell({ state }: { state: CallState }) {
  const { person, ending } = state;
  const { isAdult } = useCurrentUser();
  const people = useCallPeople().data ?? [];
  const isGoodbye = ending?.kind === 'finished';
  useEffect(() => {
    const timer = window.setTimeout(callCenter.dismiss, isGoodbye ? waveMs : patienceMs);
    return () => window.clearTimeout(timer);
  }, [isGoodbye]);
  const { title, note } = callFarewell(state);
  const others = isAdult || isGoodbye || !['declined', 'missed', 'refused'].includes(ending?.kind ?? '') ? [] : people.filter(other => other.id !== person?.id);
  const again = () => { callCenter.dismiss(); if (person) callCenter.call(person); };
  return (
    <div className="fh-call-farewell">
      {ending?.kind === 'blocked' ? <MicrophoneBlocked problem={ending.problem} /> : <p role="status"><strong>{title}</strong>{note && <span>{note}</span>}</p>}
      {others.length > 0 && <CallPeople people={others} />}
      {!isGoodbye && (
        <div className="fh-call-farewell-actions">
          <Button className="is-main" onClick={again}>{ending?.kind === 'missed' && !state.isOutgoing ? 'Zurückrufen' : 'Noch einmal'}</Button>
          <Button onClick={callCenter.dismiss}>Schließen</Button>
        </div>
      )}
    </div>
  );
}
