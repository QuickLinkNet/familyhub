import { AddRounded } from '@mui/icons-material';
import { Box, Button, Skeleton } from '@mui/material';
import { useState } from 'react';
import { PageHeading } from '../../../components/molecules/PageHeading';
import { PersonFilter } from '../../../components/molecules/PersonFilter';
import { LoadErrorPanel, StatePanel } from '../../../components/molecules/StatePanel';
import { UploadTray } from '../../../components/molecules/UploadTray';
import { useCreateParam } from '../../../hooks/useCreateParam';
import { useHotkey } from '../../../hooks/useHotkey';
import { useUploadQueue } from '../../../hooks/useUploadQueue';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { useFamilyMembers } from '../../family/hooks/useFamilyMembers';
import { AddSongsDialog } from '../components/AddSongsDialog';
import { RecordPlayer } from '../components/RecordPlayer';
import { SongDialog } from '../components/SongDialog';
import { SongList } from '../components/SongList';
import { useSongs, useUploadSong } from '../hooks/useSongs';
import type { Song } from '../types/song';
import { songProblem } from '../utils/songFiles';
import { countSongs } from '../utils/songText';

/** Was ein Kind hört: seine Lieder und die für alle. */
const heardBy = (songs: Song[], kidId: string) => songs.filter(song => !song.memberIds.length || song.memberIds.includes(kidId));

export function MusicPage() {
  const { isAdult } = useCurrentUser();
  const songs = useSongs();
  const family = useFamilyMembers();
  const { mutateAsync: send } = useUploadSong();
  const upload = useUploadQueue<string[]>({ problem: songProblem, send: (file, memberIds) => send({ file, memberIds }) });
  const [kidId, setKidId] = useState('');
  const [dialog, setDialog] = useState<'add' | Song | null>(null);
  const kids = isAdult ? (family.data ?? []).filter(member => member.role === 'CHILD' && member.isActive) : [];
  const all = songs.data ?? [];
  const shown = kidId ? heardBy(all, kidId) : all;
  const ready = isAdult && songs.isSuccess;
  const add = () => setDialog('add');
  useHotkey('n', add, ready && !dialog);
  useCreateParam(ready, add);

  return (
    <Box className="fh-music">
      <PageHeading
        eyebrow={songs.data ? countSongs(all.length) : 'Musik'}
        title={isAdult ? 'Unsere' : 'Meine'}
        accent="Musik"
        actions={isAdult && <Button className="fh-compact-action" variant="contained" aria-label="Lieder hinzufügen" startIcon={<AddRounded />} onClick={add}><span>Lieder hinzufügen</span></Button>}
      />
      {songs.isError && <LoadErrorPanel description="Die Lieder konnten nicht geladen werden." onRetry={() => void songs.refetch()} />}
      {songs.isLoading && <Skeleton variant="rounded" height={420} aria-label="Lieder werden geladen" />}
      {songs.data && !all.length && (isAdult
        ? <StatePanel emoji="🎵" title="Noch keine Lieder" description="Holt die Lieder der Kinder hierher. Sie spielen sie dann selbst ab, am Handy und am Tablet." action={<Button variant="contained" startIcon={<AddRounded />} onClick={add}>Erste Lieder hinzufügen</Button>} />
        : <StatePanel emoji="🎵" title="Noch keine Lieder" description="Frag deine Eltern nach deinem ersten Lied." />)}
      {all.length > 0 && (
        <div className="fh-music-layout">
          <RecordPlayer songs={shown.length ? shown : all} />
          <div className="fh-music-songs">
            {kids.length > 1 && <PersonFilter label="Lieder von" people={kids} value={kidId} onChange={setKidId} countFor={id => (id ? heardBy(all, id) : all).length} />}
            {shown.length ? <SongList songs={shown} manage={isAdult ? { kids, onEdit: setDialog } : undefined} /> : <StatePanel emoji="🎵" title="Hier ist noch kein Lied." />}
          </div>
        </div>
      )}
      {dialog === 'add' && <AddSongsDialog kids={kids} kidId={kidId || undefined} onFiles={upload.add} onClose={() => setDialog(null)} />}
      {dialog && dialog !== 'add' && <SongDialog song={dialog} kids={kids} onClose={() => setDialog(null)} />}
      <UploadTray upload={upload} allDone="Alle Lieder sind da" />
    </Box>
  );
}
