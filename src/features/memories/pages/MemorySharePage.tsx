import { useParams } from 'react-router-dom';
import { GateOffline, GateWaiting } from '../../../components/organisms/GateMessage';
import { sharedMemoryMediaUrl } from '../api/memoryApi';
import { GuestFrame } from '../components/GuestFrame';
import { SharedAlbum } from '../components/SharedAlbum';
import { ShareGone } from '../components/ShareGone';
import { SharePinCard } from '../components/SharePinCard';
import { useMemoryShare, useUnlockMemoryShare } from '../hooks/useMemories';
import { useSharePin } from '../hooks/useSharePin';

/** Ein einzelnes geteiltes Album. */
export function MemorySharePage() {
  const { token = '' } = useParams<{ token: string }>();
  const view = useMemoryShare(token);
  const pin = useSharePin(token, view, useUnlockMemoryShare());
  const album = view.data?.event;

  if (view.isLoading) return <GateWaiting guest>Deine Post wird geholt.</GateWaiting>;
  if (pin.gone) return <ShareGone />;
  if (pin.offline) return <GateOffline guest onRetry={() => void view.refetch()} />;
  if (!album) return <SharePinCard pin={pin} />;
  return <GuestFrame tagline="Ein geteiltes Album"><SharedAlbum album={album} mediaUrl={(id, size) => sharedMemoryMediaUrl(token, id, size)} /></GuestFrame>;
}
