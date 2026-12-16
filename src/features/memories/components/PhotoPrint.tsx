import { ImageOutlined } from '@mui/icons-material';
import { useState, type ReactNode } from 'react';

/** Bild mit Platzhalter, wenn keines da ist oder die Datei fehlt. */
export function MediaImage({ src, alt = '', className }: { src: string | null; alt?: string; className?: string }) {
  const [broken, setBroken] = useState<string | null>(null);
  if (!src || broken === src) return <span className={`fh-no-photo${className ? ` ${className}` : ''}`}><ImageOutlined /></span>;
  return <img className={className} src={src} alt={alt} loading="lazy" decoding="async" onError={() => setBroken(src)} />;
}

/** Ein Abzug auf Fotopapier, auf Wunsch mit handgeschriebenem Titel. */
export function PhotoPrint({ src, children }: { src: string | null; children?: ReactNode }) {
  return (
    <span className="fh-print">
      <MediaImage src={src} />
      {children && <b>{children}</b>}
    </span>
  );
}

/** Hinten das Titelbild unscharf, vorne der ganze Abzug: So wird nie ein Gesicht abgeschnitten. */
export function CoverPicture({ src }: { src: string | null }) {
  return (
    <span className={`fh-photo-cover${src ? '' : ' is-plain'}`} aria-hidden="true">
      {src && <img src={src} alt="" decoding="async" />}
      <PhotoPrint src={src} />
    </span>
  );
}
