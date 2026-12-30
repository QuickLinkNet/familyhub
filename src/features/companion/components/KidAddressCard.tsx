import { CheckRounded, ContentCopyRounded, IosShareRounded } from '@mui/icons-material';
import { Alert, Button } from '@mui/material';
import { useCopy } from '../../../hooks/useCopy';
import { relativeMoment } from '../../../utils/dates';

/** Die Adresse groß und in Gruppen, damit man sie am Tablet auch abtippen kann. */
export function KidAddressCard({ url, usedAt }: { url: string; usedAt: string | null }) {
  const { copied, failed, copy } = useCopy();
  const keyStart = url.lastIndexOf('/') + 1;
  return (
    <div className="fh-kid-address">
      <p translate="no">{url.slice(0, keyStart)}<wbr /><strong>{url.slice(keyStart)}</strong></p>
      <small>{usedAt === null ? 'Noch nicht benutzt' : `Zuletzt benutzt: ${relativeMoment(usedAt)}`}</small>
      {failed && <Alert severity="error">Kopieren geht hier nicht. Markiere die Adresse mit dem Finger.</Alert>}
      <div className="fh-phone-actions">
        <Button variant="contained" startIcon={copied ? <CheckRounded /> : <ContentCopyRounded />} onClick={() => void copy(url)}><span aria-live="polite">{copied ? 'Kopiert' : 'Adresse kopieren'}</span></Button>
        {typeof navigator.share === 'function' && <Button variant="outlined" startIcon={<IosShareRounded />} onClick={() => void navigator.share({ url }).catch(() => undefined)}>Teilen</Button>}
      </div>
    </div>
  );
}
