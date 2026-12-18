import { LockRounded } from '@mui/icons-material';
import { Skeleton } from '@mui/material';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { PanelCard } from '../../../components/molecules/PanelCard';
import { taskEmoji } from '../utils/taskEmoji';
import { timelineNote, type TimelineEntry } from '../utils/kidTimeline';

interface KidDayTimelineProps {
  entries: TimelineEntry[];
  evening: boolean;
  loading: boolean;
  /** „Morgen: Samstag, keine Schule“ */
  tomorrow: { title: string; free: boolean };
  /** Farben der Familie, damit Avatare wie überall aussehen. */
  colorOf: (memberId: string) => string | null;
}

function Row({ entry, colorOf }: { entry: TimelineEntry; colorOf: KidDayTimelineProps['colorOf'] }) {
  const note = timelineNote(entry);
  return (
    <li className={`fh-kid-event is-${entry.state}${entry.masked ? ' is-private' : ''}`}>
      <time>{entry.time}</time>
      {entry.masked ? <LockRounded className="fh-kid-event-icon" aria-hidden="true" /> : <span className="fh-kid-event-icon" aria-hidden="true">{taskEmoji(entry.title, '📌')}</span>}
      <div><strong>{entry.title}</strong>{note && <small>{note}</small>}</div>
      {entry.companion && <MemberAvatar name={entry.companion.name} color={colorOf(entry.companion.id) ?? entry.companion.color} aria-hidden="true" />}
    </li>
  );
}

/** Termine des Tages. Vergangene blass, laufender „Jetzt“, nächster „Als Nächstes“. */
export function KidDayTimeline({ entries, evening, loading, tomorrow, colorOf }: KidDayTimelineProps) {
  return (
    <div className="fh-kid-plan">
      <PanelCard title={evening ? 'Heute Abend' : 'Mein Tag'} icon={<span aria-hidden="true">📅</span>}>
        {loading && [0, 1, 2].map(row => <Skeleton key={row} variant="rounded" height={56} />)}
        {!loading && entries.length === 0 && <p className="fh-kid-muted">{evening ? 'Heute steht nichts mehr an.' : 'Heute keine Termine. Zeit zum Spielen!'}</p>}
        {!loading && entries.length > 0 && <ol className="fh-kid-events">{entries.map(entry => <Row key={entry.id} entry={entry} colorOf={colorOf} />)}</ol>}
        <p className="fh-kid-tomorrow-line">Morgen: {tomorrow.title}{tomorrow.free && <span aria-hidden="true"> 🎉</span>}</p>
      </PanelCard>
    </div>
  );
}
