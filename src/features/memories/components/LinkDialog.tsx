import { AddRounded, LinkRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useState, type ReactNode } from 'react';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { errorMessage } from '../../../utils/errorMessage';
import type { ShareLink, ShareLinkInput } from '../types/memory';
import { linkValidity } from '../utils/albumText';
import { LinkFields, NewLinkCard, validPin } from './LinkFields';

interface LinkDialogProps {
  eyebrow: string;
  /** Überschrift beim Erstellen. */
  title: string;
  /** Vorhandenen Link ändern oder verlängern, sonst einen neuen erstellen. */
  link: ShareLink | null;
  duration: string;
  createLabel: string;
  /** Aus, solange die eigene Auswahl darüber noch unvollständig ist. */
  ready?: boolean;
  onSend: (input: ShareLinkInput) => Promise<ShareLink>;
  onClose: () => void;
  /** Eigene Auswahl über Dauer und PIN. */
  children?: ReactNode;
  /** Unter dem Formular, zum Beispiel die Links dieses Albums. */
  footer?: ReactNode;
}

/** Ein Formular für alle Links: erstellen, ändern, verlängern. Beim Wechsel des Links braucht es einen neuen `key`. */
export function LinkDialog({ eyebrow, title, link, duration: preset, createLabel, ready = true, onSend, onClose, children, footer }: LinkDialogProps) {
  const [duration, setDuration] = useState(link?.active ? '' : preset);
  const [pin, setPin] = useState('');
  const [removePin, setRemovePin] = useState(false);
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [heading, label] = !link ? [title, createLabel] : link.active ? ['Freigabe ändern', 'Speichern'] : ['Link verlängern', 'Verlängern'];

  const save = async () => {
    if (pending || url) return;
    setError(null);
    setPending(true);
    try {
      const saved = await onSend({ pin, removePin, ...(duration && { expiresIn: duration }) });
      if (link) onClose();
      else setUrl(saved.url);
      setPin('');
    } catch (cause) {
      setError(errorMessage(cause, 'Der Link konnte nicht gespeichert werden.'));
    }
    setPending(false);
  };

  return (
    <ResponsiveDialog
      open
      width={640}
      eyebrow={eyebrow}
      title={heading}
      error={error}
      onClose={onClose}
      onSubmit={() => void save()}
      actions={url ? <Button variant="outlined" onClick={onClose}>Fertig</Button> : <>
        <Button onClick={onClose}>Abbrechen</Button>
        <Button variant="contained" type="submit" startIcon={<LinkRounded />} disabled={pending || !ready || !validPin(pin)}>{pending ? 'Wird gespeichert …' : label}</Button>
      </>}
    >
      {url ? <>
        <NewLinkCard url={url} note="Ihr findet ihn jederzeit wieder unter „Geteilte Links“." />
        <Button type="button" startIcon={<AddRounded />} onClick={() => setUrl(null)}>Weiteren Link erstellen</Button>
      </> : <>
        {children}
        <LinkFields duration={duration} pin={pin} onDuration={setDuration} onPin={value => { setPin(value); setRemovePin(false); }} current={link?.active ? linkValidity(link) : undefined} pinLabel={link?.hasPin ? 'Neue PIN' : 'PIN'} />
        {link?.hasPin && <Button type="button" color={removePin ? 'warning' : 'primary'} aria-pressed={removePin} onClick={() => { setRemovePin(!removePin); setPin(''); }}>{removePin ? 'PIN wird beim Speichern entfernt' : 'PIN entfernen'}</Button>}
      </>}
      {footer}
    </ResponsiveDialog>
  );
}
