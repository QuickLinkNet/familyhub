import { CircularProgress } from '@mui/material';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { BackLink } from '../../../components/atoms/BackLink';
import { LoadErrorPanel } from '../../../components/molecules/StatePanel';
import { GateOffline, GateWaiting } from '../../../components/organisms/GateMessage';
import { sharedMemoryAlbumMediaUrl } from '../api/memoryApi';
import { GuestFrame } from '../components/GuestFrame';
import { SharedAlbum } from '../components/SharedAlbum';
import { SharedAlbumGrid } from '../components/SharedAlbumGrid';
import { ShareGone } from '../components/ShareGone';
import { SharePinCard } from '../components/SharePinCard';
import { useMemoryAlbumEvent, useMemoryAlbumShare, useUnlockMemoryAlbumShare } from '../hooks/useMemories';
import { isPinRequired, useSharePin } from '../hooks/useSharePin';
import type { MediaUrl } from '../types/memory';

/** Mehrere geteilte Alben. Das gewählte steht als `?album=` in der Adresse, damit „Zurück“ zur Liste führt. */
export function MemoryAlbumSharePage() {
  const { token = '' } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const fromAlbums = (useLocation().state as { fromAlbums?: boolean } | null)?.fromAlbums;
  const albumId = useSearchParams()[0].get('album');
  const view = useMemoryAlbumShare(token);
  const pin = useSharePin(token, view, useUnlockMemoryAlbumShare());
  const albums = view.data?.events;
  const album = useMemoryAlbumEvent(token, albums ? albumId : null);
  const mediaUrl: MediaUrl = (id, size) => sharedMemoryAlbumMediaUrl(token, id, size);
  const back = () => (fromAlbums ? navigate(-1) : navigate({ search: '' }, { replace: true }));

  if (view.isLoading) return <GateWaiting guest>Deine Post wird geholt.</GateWaiting>;
  if (pin.gone) return <ShareGone />;
  if (pin.offline) return <GateOffline guest onRetry={() => void view.refetch()} />;
  if (!albums || isPinRequired(album.error)) return <SharePinCard many pin={pin} />;
  if (!albumId) return <GuestFrame tagline="Geteilte Alben"><SharedAlbumGrid albums={albums} mediaUrl={mediaUrl} /></GuestFrame>;
  return (
    <GuestFrame tagline="Ein geteiltes Album">
      {album.data
        ? <SharedAlbum album={album.data} mediaUrl={mediaUrl} onBack={back} />
        : <>
          <BackLink to="?">Alle Alben</BackLink>
          {album.isError
            ? <LoadErrorPanel description="Dieses Album konnte nicht geladen werden." onRetry={() => void album.refetch()} />
            : <div className="fh-guest-empty"><CircularProgress aria-label="Album wird geladen" /></div>}
        </>}
    </GuestFrame>
  );
}
