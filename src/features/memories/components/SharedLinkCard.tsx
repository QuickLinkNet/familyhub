import { CheckRounded, ContentCopyRounded, EditRounded, EventRounded, LinkOffRounded, LockOpenRounded, LockOutlined, VisibilityOutlined } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useCopy } from '../../../hooks/useCopy';
import { relativeMoment } from '../../../utils/dates';
import { memoryMediaUrl } from '../api/memoryApi';
import { useEndLink } from '../hooks/useEndLink';
import { linkValidity } from '../utils/albumText';
import type { SharedLink } from '../utils/sharedLinks';
import { PhotoPile } from './PhotoPrint';

interface SharedLinkCardProps {
  entry: SharedLink;
  onEdit: () => void;
  onEnd: () => Promise<unknown>;
}

/** Ein aktiver Link: was er zeigt, wie lange er gilt und wann ihn zuletzt jemand geöffnet hat. */
export function SharedLinkCard({ entry: { title, note, pictureIds, link }, onEdit, onEnd }: SharedLinkCardProps) {
  const { copied, failed, copy } = useCopy();
  const end = useEndLink(onEnd);
  const { url } = link;
  const problem = end.failed ? 'Beenden hat nicht geklappt.' : failed ? 'Kopieren geht hier nicht.' : null;
  return (
    <li className="fh-glass fh-share-card" aria-label={title}>
      <span className="fh-share-pile" aria-hidden="true"><PhotoPile sources={pictureIds.map(id => memoryMediaUrl(id, 480))} /></span>
      <div>
        <h2>{title}</h2>
        <p>{note}</p>
      </div>
      <ul className="fh-share-facts">
        <li><EventRounded />{link.expiresAt ? `Gilt ${linkValidity(link)}` : 'Gilt unbegrenzt'}</li>
        <li>{link.hasPin ? <><LockOutlined />Mit PIN</> : <><LockOpenRounded />Ohne PIN</>}</li>
        <li><VisibilityOutlined />{link.lastAccessedAt ? `Zuletzt geöffnet: ${relativeMoment(link.lastAccessedAt)}` : 'Noch nicht geöffnet'}</li>
      </ul>
      {end.asking ? (
        <footer>
          <p><strong>Link beenden?</strong> Er gilt dann sofort nicht mehr.</p>
          <Button variant="outlined" autoFocus onClick={end.keep}>Behalten</Button>
          <Button variant="outlined" color="error" onClick={() => void end.confirm()}>Beenden</Button>
        </footer>
      ) : (
        <footer>
          {problem && <p role="alert">{problem}</p>}
          {!url && <p>Alter Link: Seine Adresse lässt sich nicht mehr kopieren.</p>}
          {url && <Button variant="contained" startIcon={copied ? <CheckRounded /> : <ContentCopyRounded />} onClick={() => void copy(url)}>{copied ? 'Kopiert' : 'Kopieren'}</Button>}
          <Button variant="outlined" startIcon={<EditRounded />} onClick={onEdit}>Ändern</Button>
          <Button color="error" startIcon={<LinkOffRounded />} onClick={end.ask}>Beenden</Button>
        </footer>
      )}
    </li>
  );
}
