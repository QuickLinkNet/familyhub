import { useEffect } from 'react';
import { CheckRounded, ContentCopyRounded, ErrorOutlineRounded, InfoOutlined, LoginRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { Link } from 'react-router-dom';
import { DoorTitle } from '../../../components/atoms/DoorTitle';
import { DoorStep } from '../../../components/molecules/DoorStep';
import { useCopy } from '../../../hooks/useCopy';
import { firstName } from '../../../utils/callName';
import { isAppleMobile } from '../../../utils/deviceLabel';
import type { AuthUser } from '../../auth/types/auth';
import { usePwaInstallation } from '../../wall/hooks/usePwaInstallation';
import { prepareHomeScreenIcon, startAddress } from '../utils/homeScreenIcon';
import { KeyPicture } from './KeyPicture';

/** „Nie wieder PIN!“: das eigene Symbol auf den Startbildschirm legen. */
export function StartIcon({ person, startKey }: { person: AuthUser; startKey: string }) {
  const name = firstName(person.name);
  const { installed } = usePwaInstallation();
  const { copied, failed, copy } = useCopy();
  const apple = isAppleMobile();

  useEffect(() => prepareHomeScreenIcon(name), [name]);

  return (
    <>
      <KeyPicture person={person} />
      <DoorTitle accent="PIN!" focus>Nie wieder</DoorTitle>
      <p className="fh-door-lead">Leg dein eigenes Symbol auf den Startbildschirm. Ein Tipp darauf, und du bist drin.</p>
      <ul className="fh-door-list is-tasks">
        <DoorStep number={1} title={apple ? 'Auf „Teilen“ tippen' : 'Oben rechts auf ⋮ tippen'} note={apple ? 'Das Viereck mit dem Pfeil nach oben' : 'Das Menü des Browsers'} />
        <DoorStep number={2} title={apple ? '„Zum Home-Bildschirm“' : '„Zum Startbildschirm hinzufügen“'} note="Liegt dort schon ein altes FamilyHub, lösche es vorher" />
        <DoorStep number={3} title={`Ab jetzt über „${name}“ öffnen`} note="Das klappt auch, wenn der Browser alles vergisst" />
      </ul>
      {installed && <p className="fh-door-note"><InfoOutlined /><span>Hier fehlt das Browsermenü. Kopiere den Link und öffne ihn im Browser.</span></p>}
      {failed && <p className="fh-door-note is-error" role="alert"><ErrorOutlineRounded /><span>Kopieren geht hier nicht. Du findest den Link in der Adresszeile.</span></p>}
      <Button className="fh-door-cta" variant="contained" component={Link} to="/" replace startIcon={<LoginRounded />}>Weiter zu FamilyHub</Button>
      <Button className="fh-door-quiet" startIcon={copied ? <CheckRounded /> : <ContentCopyRounded />} onClick={() => void copy(window.location.origin + startAddress(startKey))}>{copied ? 'Kopiert' : 'Link kopieren'}</Button>
    </>
  );
}
