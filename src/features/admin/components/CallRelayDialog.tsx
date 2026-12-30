import { LockOutlined, OpenInNewRounded } from '@mui/icons-material';
import { Button, TextField } from '@mui/material';
import { useState } from 'react';
import { FormField } from '../../../components/molecules/FormField';
import { SecretInput } from '../../../components/molecules/SecretInput';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { errorMessage } from '../../../utils/errorMessage';
import { useConnectCallRelay } from '../hooks/useCallRelay';

const dashboard = 'https://dash.cloudflare.com/?to=/:account/realtime/turn';

/** Zugang zu Cloudflare. Der Schlüssel wird geprüft, verschlüsselt gespeichert und nie wieder angezeigt. */
export function CallRelayDialog({ onClose }: { onClose: () => void }) {
  const [keyId, setKeyId] = useState('');
  const [token, setToken] = useState('');
  const connect = useConnectCallRelay();
  const isReady = keyId.trim() !== '' && token.trim() !== '' && !connect.isPending;
  const save = () => { if (isReady) connect.mutate({ keyId: keyId.trim(), token: token.trim() }, { onSuccess: onClose }); };
  return (
    <ResponsiveDialog
      open
      eyebrow="Einmal einrichten"
      title="Anrufe von unterwegs"
      onClose={onClose}
      onSubmit={save}
      error={connect.isError ? errorMessage(connect.error, 'Der Schlüssel konnte nicht geprüft werden.') : null}
      actions={<><Button onClick={onClose}>Abbrechen</Button><Button type="submit" variant="contained" disabled={!isReady}>{connect.isPending ? 'Wird geprüft …' : 'Prüfen und speichern'}</Button></>}
    >
      <ol className="fh-source-steps">
        <li>Bei Cloudflare ein Konto anlegen oder anmelden.</li>
        <li>„Realtime“ und dann „TURN Server“ öffnen und dort einen Schlüssel erstellen, nicht unter „Serverless SFU“.</li>
        <li>Schlüssel-ID und Geheimnis hier einfügen. Cloudflare zeigt das Geheimnis nur einmal.</li>
      </ol>
      <Button variant="outlined" fullWidth startIcon={<OpenInNewRounded />} href={dashboard} target="_blank" rel="noreferrer">Cloudflare öffnen</Button>
      <FormField label="Schlüssel-ID (Key ID)" htmlFor="relay-key"><TextField id="relay-key" fullWidth autoComplete="off" value={keyId} onChange={event => setKeyId(event.target.value)} /></FormField>
      <FormField label="Geheimnis (Secret)" htmlFor="relay-token"><SecretInput id="relay-token" kind="Geheimnis" value={token} onChange={event => setToken(event.target.value)} /></FormField>
      <p className="fh-form-hint"><LockOutlined aria-hidden="true" /> Wird verschlüsselt auf eurem Server gespeichert.</p>
    </ResponsiveDialog>
  );
}
