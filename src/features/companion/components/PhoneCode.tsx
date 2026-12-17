import { CheckRounded, ContentCopyRounded, IosShareRounded, RefreshRounded } from '@mui/icons-material';
import { Alert, Button, Skeleton } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { QRCodeSVG } from 'qrcode.react';
import { useCopy } from '../../../hooks/useCopy';
import { useNow } from '../../../hooks/useNow';
import { errorMessage } from '../../../utils/errorMessage';
import type { useMobileInvitation } from '../hooks/useCompanion';

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/** QR-Code mit ablaufender Zeit. Die Adresse steht nirgends als Text. */
export function PhoneCode({ name, invitation, onDone }: { name: string; invitation: ReturnType<typeof useMobileInvitation>; onDone: () => void }) {
  const now = useNow(1000);
  const { copied, failed, copy } = useCopy();
  const { data, error, isFetching, refetch } = invitation;
  if (error && !isFetching) {
    return <Alert severity="error" action={<Button onClick={() => void refetch()}>Nochmal versuchen</Button>}>{errorMessage(error, 'Der Code konnte nicht erstellt werden.')}</Alert>;
  }
  if (!data || isFetching) return <Skeleton variant="rounded" className="fh-phone-code" aria-label="Code wird erstellt" />;
  const seconds = Math.max(0, Math.ceil((new Date(data.expiresAt).getTime() - now.getTime()) / 1000));
  const expired = seconds === 0;
  const minutes = Math.ceil(seconds / 60);
  return (
    <>
      <div className={`fh-phone-code${expired ? ' is-expired' : ''}`}>
        <QRCodeSVG value={data.url} size={228} level="M" title={`QR-Code, der ${name} auf einem Handy anmeldet`} />
        {expired && <Button variant="contained" startIcon={<RefreshRounded />} onClick={() => void refetch()}>Neuen Code anzeigen</Button>}
      </div>
      <p className="fh-phone-hint">
        <strong>{expired ? 'Der Code ist abgelaufen' : 'Mit der Handykamera scannen'}</strong>
        <span aria-hidden="true">{expired ? 'Hol dir einfach einen neuen.' : `Gilt einmal und noch ${clock(seconds)} Minuten.`}</span>
        <span style={visuallyHidden} aria-live="polite">{expired ? 'Der Code ist abgelaufen.' : `Gilt noch ${minutes} ${minutes === 1 ? 'Minute' : 'Minuten'}.`}</span>
      </p>
      {failed && <Alert severity="error">Der Link konnte nicht kopiert werden.</Alert>}
      <div className="fh-phone-actions">
        <Button variant="outlined" disabled={expired} startIcon={copied ? <CheckRounded /> : <ContentCopyRounded />} onClick={() => void copy(data.url)}>{copied ? 'Kopiert' : 'Link kopieren'}</Button>
        {typeof navigator.share === 'function' && (
          <Button variant="outlined" disabled={expired} startIcon={<IosShareRounded />} onClick={() => void navigator.share({ title: 'FamilyHub verbinden', text: `${name} mit FamilyHub verbinden`, url: data.url }).catch(() => undefined)}>Teilen</Button>
        )}
        <Button variant="contained" onClick={onDone}>Fertig</Button>
      </div>
    </>
  );
}
