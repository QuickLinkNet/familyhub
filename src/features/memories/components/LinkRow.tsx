import { CloseRounded, ContentCopyRounded, LinkRounded, LockOutlined } from '@mui/icons-material';
import { Button, ButtonBase, IconButton } from '@mui/material';
import { useCopy } from '../../../hooks/useCopy';
import { useEndLink } from '../hooks/useEndLink';
import type { ShareLink } from '../types/memory';

interface LinkRowProps {
  title: string;
  note: string;
  link: ShareLink;
  /** Ändern, bei abgelaufenen Links verlängern. */
  onOpen: () => void;
  onEnd: () => Promise<unknown>;
}

/** Ein geteilter Link als Zeile. */
export function LinkRow({ title, note, link: { active, hasPin, revokedAt, url }, onOpen, onEnd }: LinkRowProps) {
  const { copied, copy } = useCopy();
  const end = useEndLink(onEnd);
  const text = end.asking
    ? <span><strong>Link beenden?</strong><small>Gilt dann sofort nicht mehr.</small></span>
    : <span><strong>{title}</strong><small>{end.failed ? 'Beenden hat nicht geklappt.' : copied ? 'Kopiert' : note}</small></span>;
  return (
    <li className={`fh-link-row${active ? '' : ' is-ended'}`}>
      <i aria-hidden="true">{hasPin ? <LockOutlined /> : <LinkRounded />}</i>
      {active && !end.asking ? <ButtonBase onClick={onOpen} aria-label={`${title}, Freigabe ändern`}>{text}</ButtonBase> : text}
      {!active && !revokedAt && <Button size="small" aria-label={`${title}, verlängern`} onClick={onOpen}>Verlängern</Button>}
      {active && (end.asking ? <>
        <Button size="small" autoFocus onClick={end.keep}>Behalten</Button>
        <Button size="small" color="error" variant="outlined" onClick={() => void end.confirm()}>Beenden</Button>
      </> : <>
        {url && <IconButton aria-label={`${title} kopieren`} onClick={() => void copy(url)}><ContentCopyRounded /></IconButton>}
        <IconButton aria-label={`${title} beenden`} onClick={end.ask}><CloseRounded /></IconButton>
      </>)}
    </li>
  );
}
