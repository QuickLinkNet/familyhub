import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { GateOffline, GateWaiting } from '../../../components/organisms/GateMessage';
import { DoorCard, GuestScope } from '../../../components/templates/DoorPage';
import { useCountdown } from '../../../hooks/useCountdown';
import { ApiError } from '../../../services/apiClient';
import { errorMessage } from '../../../utils/errorMessage';
import { FingerEnrollment } from '../../auth/components/FingerEnrollment';
import { useFingerOffer } from '../../auth/hooks/usePasskeys';
import { JoinDone } from '../components/JoinDone';
import { JoinExpired } from '../components/JoinExpired';
import { JoinKey } from '../components/JoinKey';
import { useInvitationPreview, useRedeemMobileInvitation } from '../hooks/useCompanion';

const isGone = (cause: unknown) => cause instanceof ApiError && [404, 410].includes(cause.status);
/** So lange gilt ein Schlüssel höchstens. */
const keyMinutes = 10;

/** Ein Handy mit dem Schlüssel aus dem QR-Code verbinden. Das Token erscheint nirgends auf der Seite. */
export function JoinPage() {
  const token = useSearchParams()[0].get('token')?.trim() ?? '';
  const preview = useInvitationPreview(token);
  const redeem = useRedeemMobileInvitation();
  const { minutes, soon, expired } = useCountdown(preview.data?.expiresAt, keyMinutes);
  const profile = preview.data?.profile;
  const offerFinger = useFingerOffer();
  const [enrolling, setEnrolling] = useState(false);

  if (preview.isLoading) return <GateWaiting guest>Dein Schlüssel wird geprüft.</GateWaiting>;
  if (enrolling && profile) return <GuestScope><FingerEnrollment name={profile.name} onDone={() => setEnrolling(false)} /></GuestScope>;
  if (redeem.isSuccess && profile) return <DoorCard guest noIndex><JoinDone profile={profile} /></DoorCard>;
  const gone = token === '' || isGone(redeem.error) || isGone(preview.error) || (expired && !redeem.isPending);
  if (gone) return <DoorCard guest noIndex><JoinExpired /></DoorCard>;
  if (!profile) return <GateOffline guest onRetry={() => void preview.refetch()} />;
  return (
    <DoorCard guest noIndex>
      <JoinKey
        profile={profile}
        minutes={minutes}
        expiresSoon={soon}
        pending={redeem.isPending}
        error={redeem.isError ? errorMessage(redeem.error, 'Das hat nicht geklappt. Prüfe deine Internetverbindung und versuche es noch einmal.') : null}
        onJoin={deviceLabel => redeem.mutate({ token, deviceLabel }, { onSuccess: () => setEnrolling(offerFinger()) })}
      />
    </DoorCard>
  );
}
