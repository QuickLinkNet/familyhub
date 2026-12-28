import { FileUploadOutlined } from '@mui/icons-material';
import { Box, Button, Skeleton } from '@mui/material';
import { useEffect, useRef, useState, type DragEvent } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { DeferredToast } from '../../../components/molecules/DeferredToast';
import { LoadErrorPanel, StatePanel } from '../../../components/molecules/StatePanel';
import { UploadTray } from '../../../components/molecules/UploadTray';
import { useHotkey } from '../../../hooks/useHotkey';
import { useUploadQueue } from '../../../hooks/useUploadQueue';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { AlbumBanner } from '../components/AlbumBanner';
import { AlbumForm } from '../components/AlbumForm';
import { AlbumLinkDialog } from '../components/AlbumLinkDialog';
import { DeleteAlbumDialog } from '../components/DeleteAlbumDialog';
import { MediaFilter, MediaGrid, type MediaManagement } from '../components/MediaGrid';
import { MediaViewer } from '../components/MediaViewer';
import { useAlbumView } from '../hooks/useAlbumView';
import { useUploadMemoryMedia } from '../hooks/useMemories';
import type { MemoryMedia } from '../types/memory';
import { mediaWord } from '../utils/albumText';
import { uploadAccept, uploadProblem } from '../utils/uploadRules';

export function AlbumPage() {
  const { eventId = '' } = useParams<{ eventId: string }>();
  const fromAlbums = Boolean((useLocation().state as { fromAlbums?: boolean } | null)?.fromAlbums);
  const navigate = useNavigate();
  const { isAdult } = useCurrentUser();
  const view = useAlbumView(eventId);
  const { mutateAsync: send } = useUploadMemoryMedia();
  const upload = useUploadQueue<string>({ problem: uploadProblem, send: (file, album) => send({ eventId: album, file }) });
  const picker = useRef<HTMLInputElement>(null);
  const [dialog, setDialog] = useState<'edit' | 'share' | 'delete' | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const { album, media, filter, coverId, pictureId, removing } = view;
  const { visible } = filter;

  useEffect(() => { window.scrollTo(0, 0); }, [eventId]);
  // Zurück im Verlauf stellt Jahresfilter und Scrollposition wieder her.
  const back = () => (fromAlbums ? navigate(-1) : navigate('/memories'));
  const pick = () => picker.current?.click();
  useHotkey('n', pick, Boolean(album) && !dialog && !openId);

  const remove = (item: MemoryMedia) => {
    if (openId) {
      const index = visible.findIndex(entry => entry.id === item.id);
      setOpenId((visible[index + 1] ?? visible[index - 1])?.id ?? null);
    }
    removing.request(item);
  };
  const manage: MediaManagement | undefined = isAdult ? { coverId, onCover: item => void view.toggleCover(item), onDelete: remove } : undefined;
  const drop = (event: DragEvent) => {
    event.preventDefault();
    upload.add(event.dataTransfer.files, eventId);
  };

  if (view.isError) {
    return <Box className="fh-album-page"><Button className="fh-album-back" onClick={back}>Alle Alben</Button><LoadErrorPanel description="Das Album konnte nicht geladen werden." onRetry={() => void view.refetch()} /></Box>;
  }
  if (!album) {
    return <Box className="fh-album-page" aria-label="Album wird geladen"><Skeleton className="fh-banner" variant="rounded" /><div className="fh-media-grid">{Array.from({ length: 12 }, (_, index) => <Skeleton key={index} variant="rounded" />)}</div></Box>;
  }
  return (
    <Box className="fh-album-page" onDragOver={event => event.preventDefault()} onDrop={drop}>
      <AlbumBanner album={album} pictureId={pictureId} canManage={isAdult} onBack={back} onShare={() => setDialog('share')} onEdit={() => setDialog('edit')} onDelete={() => { removing.flush(); setDialog('delete'); }} />
      <input ref={picker} hidden type="file" multiple accept={uploadAccept} onChange={event => { upload.add(event.target.files ?? [], eventId); event.target.value = ''; }} />
      {media.length === 0 ? (
        <StatePanel emoji="📷" title="Noch keine Fotos" description="Legt die ersten Fotos oder Videos in dieses Album. Das können alle in der Familie." action={<Button variant="contained" startIcon={<FileUploadOutlined />} onClick={pick}>Fotos hinzufügen</Button>} />
      ) : <>
        <div className="fh-media-bar">
          <MediaFilter filter={filter} />
          <span className="fh-only-wide"><Button variant="contained" startIcon={<FileUploadOutlined />} onClick={pick}>Fotos hinzufügen</Button></span>
        </div>
        {visible.length ? null : <StatePanel emoji={filter.kind === 'VIDEO' ? '🎬' : '📷'} title={`Hier gibt es noch keine ${filter.kind === 'VIDEO' ? 'Videos' : 'Fotos'}.`} />}
        <MediaGrid filter={filter} manage={manage} onOpen={setOpenId} onAdd={pick} />
      </>}
      {openId && <MediaViewer title={album.title} media={visible} activeId={openId} manage={manage} onMove={setOpenId} onClose={() => setOpenId(null)} />}
      {dialog === 'edit' && <AlbumForm album={album} onClose={() => setDialog(null)} />}
      {dialog === 'share' && <AlbumLinkDialog album={album} onClose={() => setDialog(null)} />}
      {dialog === 'delete' && <DeleteAlbumDialog album={album} pictureId={pictureId} count={media.length} onClose={() => setDialog(null)} onDeleted={() => navigate('/memories', { replace: true })} />}
      <UploadTray upload={upload} allDone="Alles ist im Album" />
      <DeferredToast deferred={{ ...removing, error: removing.error ?? view.coverError }} message={removing.pending && `${mediaWord(removing.pending)} gelöscht`} />
    </Box>
  );
}
