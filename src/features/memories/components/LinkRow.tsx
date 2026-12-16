import { CloseRounded, ContentCopyRounded, LinkRounded, LockOutlined } from '@mui/icons-material';
import { Button, ButtonBase, IconButton } from '@mui/material';
import { useState } from 'react';
import { useCopy } from '../../../hooks/useCopy';

interface LinkRowProps {
  title: string;
  note: string;
  hasPin: boolean;
  active: boolean;
  /** Fehlt, wenn der Server die Adresse nicht mehr herausgibt. */
  url?: string | null;
  onOpen?: () => void;
  onEnd: () => Promise<unknown>;
}

/** Ein geteilter Link. Beenden fragt direkt in der Zeile nach und gilt dann sofort. */
export function LinkRow({ title, note, hasPin, active, url, onOpen, onEnd }: LinkRowProps) {
  const { copied, copy } = useCopy();
  const [ending, setEnding] = useState(false);
  const [error, setError] = useState(false);
  const end = async () => {
    try {
      await onEnd();
    } catch {
      setError(true);
    }
    setEnding(false);
  };
  const text = ending
    ? <span><strong>Link beenden?</strong><small>Gilt dann sofort nicht mehr.</small></span>
    : <span><strong>{title}</strong><small>{error ? 'Beenden hat nicht geklappt.' : copied ? 'Kopiert' : note}</small></span>;
  return (
    <li className={`fh-link-row${active ? '' : ' is-ended'}`}>
      <i aria-hidden="true">{hasPin ? <LockOutlined /> : <LinkRounded />}</i>
      {onOpen && active && !ending ? <ButtonBase onClick={onOpen} aria-label={`${title}, Freigabe ändern`}>{text}</ButtonBase> : text}
      {active && (ending ? <>
        <Button size="small" autoFocus onClick={() => setEnding(false)}>Behalten</Button>
        <Button size="small" color="error" variant="outlined" onClick={() => void end()}>Beenden</Button>
      </> : <>
        {url && <IconButton aria-label={`${title} kopieren`} onClick={() => void copy(url)}><ContentCopyRounded /></IconButton>}
        <IconButton aria-label={`${title} beenden`} onClick={() => setEnding(true)}><CloseRounded /></IconButton>
      </>)}
    </li>
  );
}
