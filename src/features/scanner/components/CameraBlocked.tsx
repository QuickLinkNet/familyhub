import { NoPhotographyOutlined } from '@mui/icons-material';
import { Button } from '@mui/material';
import { AllowAccess } from '../../../components/molecules/AllowAccess';

interface CameraBlockedProps { reason: 'denied' | 'missing' | 'failed'; onRetry: () => void }

/** „Ohne Kamera kein Piep.“ Ist sie erlaubt, geht das Scannen gleich weiter. */
export function CameraBlocked({ reason, onRetry }: CameraBlockedProps) {
  return (
    <div className="fh-camera-blocked" role="alert">
      <NoPhotographyOutlined />
      <h2>Ohne Kamera kein <em>Piep.</em></h2>
      {reason === 'denied'
        ? <AllowAccess part="Kamera" onAllowed={onRetry} last="Am bequemsten scannst du mit dem Handy." />
        : <p>{reason === 'missing' ? 'Dieses Gerät hat keine Kamera, oder eine andere App benutzt sie gerade.' : 'Der Strichcode-Leser konnte nicht geladen werden. Prüfe kurz das Netz.'}</p>}
      <Button onClick={onRetry}>Noch einmal versuchen</Button>
    </div>
  );
}
