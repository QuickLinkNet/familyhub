import { NoPhotographyOutlined } from '@mui/icons-material';
import { Button } from '@mui/material';
import { deviceKind, type DeviceKind } from '../../../utils/device';

const allowSteps: Record<DeviceKind, string[]> = {
  android: ['Tippe links neben der Adresse auf das Symbol.', 'Öffne „Berechtigungen“ und erlaube die Kamera.', 'In der App: Symbol lange drücken, „App-Info“, „Berechtigungen“.'],
  ios: ['Öffne die Einstellungen, dann „Apps“ und „Safari“.', 'Tippe auf „Kamera“ und wähle „Erlauben“.', 'Komm hierher zurück und versuche es noch einmal.'],
  desktop: ['Klicke links neben der Adresse auf das Symbol.', 'Schalte die Kamera auf „Zulassen“.', 'Am bequemsten scannst du mit dem Handy.'],
};

interface CameraBlockedProps { reason: 'denied' | 'missing' | 'failed'; onRetry: () => void }

/** „Ohne Kamera kein Piep.“ Mit den Schritten für genau dieses Gerät. */
export function CameraBlocked({ reason, onRetry }: CameraBlockedProps) {
  return (
    <div className="fh-camera-blocked" role="alert">
      <NoPhotographyOutlined />
      <h2>Ohne Kamera kein <em>Piep.</em></h2>
      {reason === 'denied'
        ? <ol>{allowSteps[deviceKind()].map(step => <li key={step}>{step}</li>)}</ol>
        : <p>{reason === 'missing' ? 'Dieses Gerät hat keine Kamera, oder eine andere App benutzt sie gerade.' : 'Der Strichcode-Leser konnte nicht geladen werden. Prüfe kurz das Netz.'}</p>}
      <Button onClick={onRetry}>Noch einmal versuchen</Button>
    </div>
  );
}
