import { PhotoLibraryRounded } from '@mui/icons-material';
import { Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { WidgetCard } from '../../../../components/molecules/WidgetCard';
import { formatDay, parseDay } from '../../../../utils/dates';
import { memoryMediaUrl } from '../../../memories/api/memoryApi';
import { useMemoryEvents } from '../../../memories/hooks/useMemories';
import type { MemoryEvent } from '../../../memories/types/memory';

const toleranceMs = 3.5 * 86_400_000;

/** Album vom gleichen Tag (±3 Tage) eines früheren Jahres, sonst das neueste. */
function pickMemory(events: MemoryEvent[], now: Date) {
  for (const event of events) {
    const date = parseDay(event.eventDate);
    const years = now.getFullYear() - date.getFullYear();
    const anniversary = new Date(now.getFullYear(), date.getMonth(), date.getDate(), 12);
    if (years > 0 && Math.abs(now.getTime() - anniversary.getTime()) < toleranceMs) {
      return { event, label: years === 1 ? 'Heute vor einem Jahr' : `Heute vor ${years} Jahren` };
    }
  }
  const event = [...events].sort((a, b) => b.eventDate.localeCompare(a.eventDate))[0];
  return event && { event, label: 'Zuletzt erlebt' };
}

export function MemoriesWidget({ now }: { now: Date }) {
  const memories = useMemoryEvents();
  const withCover = (memories.data ?? []).filter(event => event.coverMediaId);
  const main = pickMemory(withCover, now);
  const pictures = main ? [main.event, ...withCover.filter(event => event.id !== main.event.id).slice(0, 2)] : [];
  return (
    <WidgetCard title="Erinnerungen" icon={<PhotoLibraryRounded />} link={{ to: '/memories', label: 'Alben' }} query={memories}>
      {!main ? <Typography className="fh-widget-empty">Hier erscheint euer erstes Album mit Bildern.</Typography> : <>
        <div className={`fh-memory-grid has-${pictures.length}`}>{pictures.map(event => <Link key={event.id} to={`/memories/${event.id}`}><img src={memoryMediaUrl(event.coverMediaId!)} alt={event.title} loading="lazy" /></Link>)}</div>
        <Typography className="fh-memory-caption"><strong>{main.label}</strong><span>{main.event.title} · {formatDay(main.event.eventDate, { month: 'short', year: 'numeric' })}</span></Typography>
      </>}
    </WidgetCard>
  );
}
