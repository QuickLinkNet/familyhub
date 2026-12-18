import { DeleteOutlineRounded, FileUploadOutlined, PlayArrowRounded, StarBorderRounded, StarRounded } from '@mui/icons-material';
import { ButtonBase, IconButton } from '@mui/material';
import { ChoiceChips } from '../../../components/molecules/ChoiceChips';
import { memoryMediaUrl } from '../api/memoryApi';
import type { MediaKind, useMediaFilter } from '../hooks/useAlbumView';
import type { MediaUrl, MemoryMedia } from '../types/memory';
import { mediaWord } from '../utils/albumText';
import { MediaImage } from './PhotoPrint';

type Filter = ReturnType<typeof useMediaFilter>;

/** Nur Eltern dürfen verwalten. Ohne dieses Objekt zeigt das Raster keine Knöpfe. */
export interface MediaManagement {
  coverId: string | null;
  onCover: (media: MemoryMedia) => void;
  onDelete: (media: MemoryMedia) => void;
}

interface MediaGridProps {
  filter: Filter;
  onOpen: (id: string) => void;
  manage?: MediaManagement;
  /** Erste Kachel am Handy. */
  onAdd?: () => void;
  mediaUrl?: MediaUrl;
}

export function MediaFilter({ filter: { all, kind, setKind } }: { filter: Filter }) {
  const count = (wanted: MediaKind) => (wanted === 'ALL' ? all : all.filter(item => item.kind === wanted)).length;
  return (
    <ChoiceChips<MediaKind>
      className="fh-segment fh-media-filter"
      label="Was soll zu sehen sein?"
      value={kind}
      onChange={setKind}
      options={[{ value: 'ALL', label: <>Alle <i>{count('ALL')}</i></> }, { value: 'IMAGE', label: <>Fotos <i>{count('IMAGE')}</i></> }, { value: 'VIDEO', label: <>Videos <i>{count('VIDEO')}</i></> }]}
    />
  );
}

/** Fotos und Videos als quadratische Kacheln. Auch für die öffentlichen Freigaben. */
export function MediaGrid({ filter: { visible }, onOpen, manage, onAdd, mediaUrl = memoryMediaUrl }: MediaGridProps) {
  return (
    <div className="fh-media-grid">
      {onAdd && <ButtonBase className="fh-media-add fh-only-mobile" onClick={onAdd}><FileUploadOutlined />Hinzufügen</ButtonBase>}
      {visible.map((item, index) => {
        const isCover = item.id === manage?.coverId;
        const word = mediaWord(item);
        return (
          <div key={item.id} className="fh-media-tile">
            <ButtonBase focusRipple aria-label={`${word} ${index + 1} von ${visible.length} öffnen`} onClick={() => onOpen(item.id)}>
              {item.kind === 'IMAGE' ? <MediaImage src={mediaUrl(item.id, 480)} /> : <><video src={`${mediaUrl(item.id)}#t=0.1`} muted playsInline preload="metadata" tabIndex={-1} /><span className="fh-media-play"><PlayArrowRounded /></span></>}
            </ButtonBase>
            {isCover && <span className="fh-media-cover"><StarRounded /> Titelbild</span>}
            {manage && (
              <div className="fh-media-actions">
                {item.kind === 'IMAGE' && <IconButton aria-pressed={isCover} aria-label={`${word} ${index + 1} als Titelbild`} onClick={() => manage.onCover(item)}>{isCover ? <StarRounded /> : <StarBorderRounded />}</IconButton>}
                <IconButton color="error" aria-label={`${word} ${index + 1} löschen`} onClick={() => manage.onDelete(item)}><DeleteOutlineRounded /></IconButton>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
