import { CloseRounded } from '@mui/icons-material';
import { IconButton } from '@mui/material';
import type { Trailer } from '../types/cinema';

/** Der Trailer lädt erst nach dem Antippen, bei YouTube im Modus ohne Cookies. */
export function TrailerFrame({ trailer, title, onClose }: { trailer: Trailer; title: string; onClose: () => void }) {
  return (
    <div className="fh-trailer">
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${trailer.key}?autoplay=1&rel=0&hl=de`}
        title={`Trailer: ${title}`}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
      <IconButton aria-label="Trailer schließen" onClick={onClose}><CloseRounded /></IconButton>
    </div>
  );
}
