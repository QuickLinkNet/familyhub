import { Button, Link } from '@mui/material';
import { useState } from 'react';
import { FormField } from '../../../components/molecules/FormField';
import { SecretInput } from '../../../components/molecules/SecretInput';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { errorMessage } from '../../../utils/errorMessage';
import { useConnectSource, useDisconnectSource } from '../hooks/useCinema';
import { useCinemaRoom } from '../hooks/useCinemaRoom';

const link = (href: string, text: string) => <Link href={href} target="_blank" rel="noreferrer">{text}</Link>;

/** Zugang zu TMDB. Der Schlüssel wird geprüft, verschlüsselt gespeichert und nie wieder angezeigt. */
export function SourceDialog({ onClose }: { onClose: () => void }) {
  const { overview: { connected }, run } = useCinemaRoom();
  const connect = useConnectSource();
  const disconnect = useDisconnectSource();
  const [token, setToken] = useState('');
  const save = () => connect.mutate(token.trim(), { onSuccess: onClose });
  const remove = async () => { if (await run(() => disconnect.mutateAsync(), { success: 'Die Filmdatenbank ist getrennt. Eure Liste bleibt.', failure: 'Das hat nicht geklappt.' })) onClose(); };
  return (
    <ResponsiveDialog
      open
      eyebrow="Einmal einrichten"
      title={connected ? 'Filmdatenbank ist verbunden' : 'Filmdatenbank verbinden'}
      onClose={onClose}
      onSubmit={save}
      error={connect.error && errorMessage(connect.error, 'Der Schlüssel konnte nicht geprüft werden.')}
      actions={<>
        {connected && <Button className="is-start" color="error" disabled={disconnect.isPending} onClick={() => void remove()}>Trennen</Button>}
        <Button onClick={onClose}>Abbrechen</Button>
        <Button type="submit" variant="contained" disabled={!token.trim() || connect.isPending}>{connect.isPending ? 'Wird geprüft …' : 'Prüfen und speichern'}</Button>
      </>}
    >
      <ol className="fh-source-steps">
        <li>Bei {link('https://www.themoviedb.org/signup', 'themoviedb.org')} ein kostenloses Konto anlegen.</li>
        <li>In den Kontoeinstellungen den {link('https://www.themoviedb.org/settings/api', 'Bereich API')} öffnen und einen Zugang für private Nutzung anfordern.</li>
        <li>Den „API-Lesezugriffstoken“ oder den API-Schlüssel kopieren und hier einfügen.</li>
      </ol>
      <FormField label={connected ? 'Neuer Schlüssel' : 'Schlüssel'} htmlFor="cinema-token">
        <SecretInput id="cinema-token" kind="Schlüssel" value={token} onChange={event => setToken(event.target.value)} />
      </FormField>
      <p className="fh-cine-hint">Er wird verschlüsselt auf eurem Server gespeichert und nie wieder angezeigt.</p>
    </ResponsiveDialog>
  );
}
