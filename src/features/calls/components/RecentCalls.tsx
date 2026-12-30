import { CallMadeRounded, CallMissedRounded, CallReceivedRounded, HistoryRounded } from '@mui/icons-material';
import { ButtonBase } from '@mui/material';
import { PanelCard } from '../../../components/molecules/PanelCard';
import { relativeMoment } from '../../../utils/dates';
import { callCenter } from '../hooks/useCallCenter';
import type { RecentCall } from '../types/call';
import { recentText } from '../utils/callText';
import { CallPicture } from './CallPicture';

/** Die letzten Anrufe. Ein Tipp ruft zurück. */
export function RecentCalls({ calls }: { calls: RecentCall[] }) {
  if (!calls.length) return null;
  return (
    <PanelCard title="Zuletzt" icon={<HistoryRounded />}>
      <ul className="fh-call-recent">
        {calls.map(call => {
          const isMissed = !call.isOutgoing && call.outcome === 'missed';
          return (
            <li key={call.id}>
              <ButtonBase className={isMissed ? 'is-missed' : undefined} aria-label={`${call.person.name}, ${recentText(call)}, ${relativeMoment(call.at)}. Zurückrufen`} onClick={() => callCenter.call(call.person)}>
                <CallPicture person={call.person} />
                <span><strong>{call.person.name}</strong><small>{isMissed ? <CallMissedRounded /> : call.isOutgoing ? <CallMadeRounded /> : <CallReceivedRounded />}{recentText(call)}</small></span>
                <time dateTime={call.at}>{relativeMoment(call.at)}</time>
              </ButtonBase>
            </li>
          );
        })}
      </ul>
    </PanelCard>
  );
}
