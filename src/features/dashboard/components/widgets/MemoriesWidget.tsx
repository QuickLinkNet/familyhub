import { PhotoLibraryRounded } from '@mui/icons-material';
import { Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { WidgetCard } from '../../../../components/molecules/WidgetCard';
import { formatDay } from '../../../../utils/dates';
import { memoryMediaUrl } from '../../../memories/api/memoryApi';
import { useMemoryEvents } from '../../../memories/hooks/useMemories';
import { pickLookback } from '../../../memories/utils/lookback';

export function MemoriesWidget({ now }: { now: Date }) {
  const memories = useMemoryEvents();
  const withPictures = (memories.data ?? []).filter(event => event.pictureIds.length);
  const main = pickLookback(withPictures, now);
  const pictures = main ? [main.event, ...withPictures.filter(event => event.id !== main.event.id).slice(0, 2)] : [];
  return (
    <WidgetCard title="Erinnerungen" icon={<PhotoLibraryRounded />} link={{ to: '/memories', label: 'Alben' }} query={memories}>
      {!main ? <Typography className="fh-widget-empty">Hier erscheint euer erstes Album mit Bildern.</Typography> : <>
        <div className={`fh-memory-grid has-${pictures.length}`}>{pictures.map(event => <Link key={event.id} to={`/memories/${event.id}`}><img src={memoryMediaUrl(event.pictureIds[0], 480)} alt={event.title} loading="lazy" /></Link>)}</div>
        <Typography className="fh-memory-caption"><strong>{main.label}</strong><span>{main.event.title} · {formatDay(main.event.eventDate, { month: 'short', year: 'numeric' })}</span></Typography>
      </>}
    </WidgetCard>
  );
}
