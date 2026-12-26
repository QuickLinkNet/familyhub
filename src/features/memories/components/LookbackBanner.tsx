import { ChevronRightRounded } from '@mui/icons-material';
import { Link } from 'react-router-dom';
import { memoryMediaUrl } from '../api/memoryApi';
import type { MemoryEvent } from '../types/memory';
import { longDate, memoriesLabel } from '../utils/albumText';
import { CoverPicture } from './PhotoPrint';

export function LookbackBanner({ lookback: { event, label } }: { lookback: { event: MemoryEvent; label: string } }) {
  const [cover, ...below] = event.pictureIds;
  return (
    <Link className="fh-banner fh-lookback" to={`/memories/${event.id}`} state={{ fromAlbums: true }}>
      <CoverPicture src={cover ? memoryMediaUrl(cover, 1600) : null} below={below.map(id => memoryMediaUrl(id, 480))} />
      <span className="fh-banner-text">
        <small>{label}<i> · </i><span>{longDate(event.eventDate)}</span></small>
        <strong>{event.title}</strong>
        {event.description && <span>{event.description}</span>}
        <span className="fh-banner-button">{memoriesLabel(event.mediaCount)} <ChevronRightRounded /></span>
      </span>
    </Link>
  );
}
