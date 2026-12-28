import { LibraryMusicOutlined } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useRef, useState } from 'react';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import type { FamilyMember } from '../../family/types/familyMember';
import { songAccept } from '../utils/songFiles';
import { listenersToSave, SongListeners } from './SongListeners';

interface AddSongsDialogProps {
  kids: FamilyMember[];
  /** Kind, dessen Lieder gerade zu sehen sind. */
  kidId?: string;
  onFiles: (files: FileList, memberIds: string[]) => void;
  onClose: () => void;
}

/** Erst für wen, dann die Dateien. Hochgeladen wird im Hintergrund. */
export function AddSongsDialog({ kids, kidId, onFiles, onClose }: AddSongsDialogProps) {
  const picker = useRef<HTMLInputElement>(null);
  const [listeners, setListeners] = useState(kidId ? [kidId] : kids.map(kid => kid.id));
  return (
    <ResponsiveDialog
      open
      width={520}
      eyebrow="Musik"
      title="Lieder hinzufügen"
      onClose={onClose}
      actions={<>
        <Button onClick={onClose}>Abbrechen</Button>
        <Button autoFocus variant="contained" startIcon={<LibraryMusicOutlined />} onClick={() => picker.current?.click()}>Dateien auswählen</Button>
      </>}
    >
      <input ref={picker} hidden type="file" multiple accept={songAccept} onChange={event => {
        if (!event.target.files?.length) return;
        onFiles(event.target.files, listenersToSave(kids, listeners));
        onClose();
      }} />
      <SongListeners kids={kids} value={listeners} onChange={setListeners} />
      <ol className="fh-song-steps" aria-label="So kommt ein Lied aus Suno hierher">
        <li>In Suno beim Lied auf <b>⋯</b> tippen</li>
        <li><b>Download</b> und dann <b>MP3</b> wählen</li>
        <li>Hier die Dateien auswählen, auch mehrere auf einmal</li>
      </ol>
    </ResponsiveDialog>
  );
}
