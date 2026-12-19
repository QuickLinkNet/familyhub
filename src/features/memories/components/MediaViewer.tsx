import { ChevronLeftRounded, ChevronRightRounded, CloseRounded, DeleteOutlineRounded, PlayArrowRounded, StarBorderRounded, StarRounded } from '@mui/icons-material';
import { Button, ButtonBase, Dialog, IconButton } from '@mui/material';
import { useEffect, useRef, type KeyboardEvent } from 'react';
import { memoryMediaUrl } from '../api/memoryApi';
import type { MediaUrl, MemoryMedia } from '../types/memory';
import { mediaWord } from '../utils/albumText';
import type { MediaManagement } from './MediaGrid';
import { MediaImage } from './PhotoPrint';

interface MediaViewerProps {
  title: string;
  media: MemoryMedia[];
  activeId: string;
  onMove: (id: string) => void;
  onClose: () => void;
  manage?: MediaManagement;
  mediaUrl?: MediaUrl;
}

const swipeDistance = 48;

/** Vollbild, immer dunkel. Blättert am Ende von vorn weiter. Auch für die öffentlichen Freigaben. */
export function MediaViewer({ title, media, activeId, onMove, onClose, manage, mediaUrl = memoryMediaUrl }: MediaViewerProps) {
  const touchStart = useRef<number | null>(null);
  const strip = useRef<HTMLDivElement>(null);
  const index = Math.max(0, media.findIndex(item => item.id === activeId));
  const active = media[index];
  useEffect(() => { strip.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' }); }, [activeId]);
  if (!active) return null;

  const move = (step: number) => onMove(media[(index + step + media.length) % media.length].id);
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowLeft') move(-1);
    if (event.key === 'ArrowRight') move(1);
  };
  const onTouchEnd = (x: number) => {
    const distance = x - (touchStart.current ?? x);
    touchStart.current = null;
    if (Math.abs(distance) > swipeDistance) move(distance > 0 ? -1 : 1);
  };
  const isCover = active.id === manage?.coverId;
  return (
    <Dialog open fullScreen onClose={onClose} onKeyDown={onKeyDown} aria-label={`${title}, Vollbild`} PaperProps={{ className: 'fh-viewer' }}>
      <header>
        <p><strong>{title}</strong><small aria-live="polite">{index + 1} von {media.length} · {active.name}</small></p>
        {manage && active.kind === 'IMAGE' && <Button className="fh-compact-action" aria-pressed={isCover} aria-label="Als Titelbild" startIcon={isCover ? <StarRounded /> : <StarBorderRounded />} onClick={() => manage.onCover(active)}><span>Titelbild</span></Button>}
        {manage && <IconButton aria-label={`${mediaWord(active)} löschen`} onClick={() => manage.onDelete(active)}><DeleteOutlineRounded /></IconButton>}
        <IconButton autoFocus aria-label="Schließen" onClick={onClose}><CloseRounded /></IconButton>
      </header>
      <div className="fh-viewer-stage" onTouchStart={event => { touchStart.current = event.touches.length === 1 ? event.touches[0].clientX : null; }} onTouchEnd={event => onTouchEnd(event.changedTouches[0].clientX)}>
        {active.kind === 'IMAGE'
          ? <MediaImage key={active.id} src={mediaUrl(active.id, 1600)} alt={`Foto ${index + 1} von ${media.length}`} />
          : <video key={active.id} src={mediaUrl(active.id)} controls playsInline preload="metadata" />}
        {media.length > 1 && <>
          <IconButton className="is-back" aria-label="Vorherige Erinnerung" onClick={() => move(-1)}><ChevronLeftRounded /></IconButton>
          <IconButton className="is-next" aria-label="Nächste Erinnerung" onClick={() => move(1)}><ChevronRightRounded /></IconButton>
        </>}
      </div>
      {media.length > 1 && (
        <div className="fh-viewer-strip" ref={strip}>
          {media.map((item, position) => (
            <ButtonBase key={item.id} aria-label={`${mediaWord(item)} ${position + 1}`} aria-current={item.id === active.id || undefined} onClick={() => onMove(item.id)}>
              {item.kind === 'IMAGE' ? <MediaImage src={mediaUrl(item.id, 480)} /> : <PlayArrowRounded />}
            </ButtonBase>
          ))}
        </div>
      )}
    </Dialog>
  );
}
