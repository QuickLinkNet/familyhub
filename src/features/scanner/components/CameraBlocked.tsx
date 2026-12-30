import { NoPhotographyOutlined } from '@mui/icons-material';
import { Button } from '@mui/material';
import { AllowSteps } from '../../../components/molecules/AllowSteps';

interface CameraBlockedProps { reason: 'denied' | 'missing' | 'failed'; onRetry: () => void }

/** „Ohne Kamera kein Piep.“ Mit den Schritten für genau dieses Gerät. */
export function CameraBlocked({ reason, onRetry }: CameraBlockedProps) {
  return (
    <div className="fh-camera-blocked" role="alert">
      <NoPhotographyOutlined />
      <h2>Ohne Kamera kein <em>Piep.</em></h2>
      {reason === 'denied'
        ? <AllowSteps part="Kamera" last="Am bequemsten scannst du mit dem Handy." />
        : <p>{reason === 'missing' ? 'Dieses Gerät hat keine Kamera, oder eine andere App benutzt sie gerade.' : 'Der Strichcode-Leser konnte nicht geladen werden. Prüfe kurz das Netz.'}</p>}
      <Button onClick={onRetry}>Noch einmal versuchen</Button>
    </div>
  );
}
