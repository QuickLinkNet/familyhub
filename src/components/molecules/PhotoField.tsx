import { AddPhotoAlternateOutlined, DeleteOutlineRounded } from '@mui/icons-material';
import { Button, ButtonBase, CircularProgress, IconButton } from '@mui/material';
import { useRef, useState, type DragEvent } from 'react';
import { UndoToast } from './UndoToast';
import { photoAccept } from '../../utils/shrinkImage';
import type { PhotoDraft } from '../../hooks/usePhotoDraft';

interface PhotoFieldProps {
  photo: PhotoDraft;
  /** Was auf dem Foto zu sehen ist. */
  alt: string;
}

/** Ein Foto im Formular: klicken, hineinziehen, ändern, entfernen. Am Handy fragt das System nach Kamera oder Galerie. */
export function PhotoField({ photo, alt }: PhotoFieldProps) {
  const picker = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const pick = () => picker.current?.click();
  const drop = (event: DragEvent) => {
    event.preventDefault();
    setOver(false);
    const file = event.dataTransfer.files[0];
    if (file) void photo.choose(file);
  };
  return (
    <div className={`fh-photo-field${over ? ' is-over' : ''}`} onDragOver={event => { event.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={drop}>
      <input ref={picker} hidden type="file" accept={photoAccept} onChange={event => { const file = event.target.files?.[0]; if (file) void photo.choose(file); event.target.value = ''; }} />
      {photo.url
        ? <div className="fh-photo-field-frame">
          <img src={photo.url} alt={alt} />
          <Button startIcon={<AddPhotoAlternateOutlined />} disabled={photo.busy} onClick={pick}>Foto ändern</Button>
          <IconButton aria-label="Foto entfernen" onClick={photo.remove}><DeleteOutlineRounded /></IconButton>
        </div>
        : <ButtonBase className="fh-photo-field-empty" disabled={photo.busy} onClick={pick}>
          {photo.busy ? <CircularProgress size={34} aria-label="Foto wird vorbereitet" /> : <AddPhotoAlternateOutlined />}
          <strong>Foto hinzufügen</strong>
          <small><span className="fh-only-wide">oder hierher ziehen · </span>JPG, PNG, WebP</small>
        </ButtonBase>}
      {photo.error && <p className="fh-field-error" role="alert">{photo.error}</p>}
      {photo.removal.pending && <UndoToast message="Foto entfernt" seconds={photo.removal.seconds} onUndo={photo.removal.undo} onPauseChange={photo.removal.setPaused} />}
    </div>
  );
}
