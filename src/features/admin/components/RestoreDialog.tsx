import { GppGoodOutlined, WarningAmberRounded } from '@mui/icons-material';
import { Backdrop, Button, CircularProgress, Portal, TextField } from '@mui/material';
import { useState } from 'react';
import { FormField } from '../../../components/molecules/FormField';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { formatDay } from '../../../utils/dates';
import type { RestoreTarget } from '../hooks/useRestore';
import { fileSize } from '../utils/backupText';

interface RestoreDialogProps { target: RestoreTarget; busy: boolean; error: string | null; onClose: () => void; onConfirm: () => void }

/** Letzte Rückfrage vor dem Überschreiben. Der Knopf geht erst nach dem eingetippten Wort. */
export function RestoreDialog({ target, busy, error, onClose, onConfirm }: RestoreDialogProps) {
  const [typed, setTyped] = useState('');
  const archive = target.kind === 'archive';
  const word = archive ? 'ARCHIV WIEDERHERSTELLEN' : 'WIEDERHERSTELLEN';
  const ready = typed === word && !busy;
  return (
    <>
      <ResponsiveDialog
        open
        width={540}
        eyebrow={archive ? 'Komplettarchiv' : 'Sicherung'}
        title={target.kind === 'backup' ? 'Stand zurückholen?' : archive ? 'Archiv einspielen?' : 'Sicherung einspielen?'}
        error={error}
        onClose={busy ? () => undefined : onClose}
        onSubmit={() => { if (ready) onConfirm(); }}
        actions={<>
          <Button variant="outlined" disabled={busy} onClick={onClose}>Abbrechen</Button>
          <Button type="submit" variant="contained" disabled={!ready}>{target.kind === 'backup' ? 'Zurückholen' : 'Einspielen'}</Button>
        </>}
      >
        {target.kind === 'backup'
          ? <p className="fh-dialog-text">FamilyHub sieht danach wieder aus wie am <b>{formatDay(new Date(target.backup.createdAt), { day: 'numeric', month: 'long' })} um {formatDay(new Date(target.backup.createdAt), { hour: '2-digit', minute: '2-digit' })} Uhr</b>. Alles, was seitdem dazukam, ist weg.</p>
          : <p className="fh-dialog-text"><b>{target.file.name}</b> ({fileSize(target.file.size)}) ersetzt den heutigen Stand{archive ? ', auch Wandfotos, Rezeptfotos und Verbindungsschlüssel' : ''}. Die Datei wird vorher geprüft.</p>}
        <p className="fh-form-hint"><GppGoodOutlined aria-hidden="true" /> Die heutigen Familiendaten werden vorher automatisch gesichert.</p>
        {archive && <p className="fh-form-hint is-warning"><WarningAmberRounded aria-hidden="true" /> Albumfotos und Videos sind nicht im Archiv. Spiel danach ihre Teile ein.</p>}
        <FormField label={`Zur Sicherheit: ${word} eintippen`} htmlFor="restore-word"><TextField id="restore-word" fullWidth autoFocus autoComplete="off" value={typed} onChange={event => setTyped(event.target.value)} /></FormField>
      </ResponsiveDialog>
      <Portal><Backdrop open={busy} className="fh-restoring" role="status"><CircularProgress /><h2>Wir holen den Stand zurück …</h2><p>Bitte das Fenster offen lassen.</p></Backdrop></Portal>
    </>
  );
}
