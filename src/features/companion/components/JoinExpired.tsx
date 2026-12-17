import { InfoOutlined } from '@mui/icons-material';
import { Button } from '@mui/material';
import { Link } from 'react-router-dom';
import { DoorTitle } from '../../../components/atoms/DoorTitle';
import { KeyPicture } from './KeyPicture';

/** Abgelaufen, schon benutzt oder ohne Schlüssel in der Adresse. */
export function JoinExpired() {
  return (
    <>
      <KeyPicture />
      <DoorTitle accent="nicht mehr." focus>Der Schlüssel passt</DoorTitle>
      <p className="fh-door-lead" role="status">Der Link ist abgelaufen oder wurde schon benutzt. Bitte jemanden aus der Familie um einen neuen.</p>
      <p className="fh-door-note"><InfoOutlined /><span>In FamilyHub unter <strong>Familie</strong> auf <strong>Handy verbinden</strong> tippen. Der neue Link gilt 10 Minuten.</span></p>
      <Button className="fh-door-quiet" component={Link} to="/login">Zur Anmeldung</Button>
    </>
  );
}
