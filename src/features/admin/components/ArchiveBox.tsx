import { FileDownloadOutlined } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useRef } from 'react';
import { archiveDownloadUrl } from '../api/backupApi';
import type { RestoreTarget } from '../hooks/useRestore';
import { PanelPart } from './AdminPanel';
import { TickList } from './TickList';

interface ArchiveBoxProps { locked: boolean; onPick: (target: RestoreTarget) => void }

function PickButton({ kind, accept, label, locked, onPick }: ArchiveBoxProps & { kind: 'file' | 'archive'; accept: string; label: string }) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <input ref={input} hidden type="file" accept={accept} aria-label={label} onChange={event => { const file = event.target.files?.[0]; if (file) onPick({ kind, file }); event.target.value = ''; }} />
      <Button variant="outlined" disabled={locked} onClick={() => input.current?.click()}>{label}</Button>
    </>
  );
}

/** Der Familienstand in einer Datei, für Umzug und Notfall. Album-Medien kommen aus der MediaBackupBox. */
export function ArchiveBox(props: ArchiveBoxProps) {
  return (
    <>
      <PanelPart title="Komplettarchiv" text="Für Umzug und Notfall, der Familienstand in einer Datei." />
      <TickList items={[{ text: 'Alle Familiendaten' }, { text: 'Wandfotos und Rezeptfotos' }, { text: 'Verbindungsschlüssel' }, { text: 'Albumfotos und Videos extra sichern', state: 'warn' }]} />
      <Button fullWidth variant="outlined" startIcon={<FileDownloadOutlined />} href={archiveDownloadUrl()} download>Archiv herunterladen</Button>
      <div className="fh-button-pair">
        <PickButton {...props} kind="archive" accept=".familyhub,.zip,application/zip" label="Archiv einspielen" />
        <PickButton {...props} kind="file" accept=".sqlite,application/vnd.sqlite3" label="Sicherung einspielen" />
      </div>
      <p className="fh-panel-note is-small">Einspielen ersetzt den heutigen Stand. Die Dateien wie ein Passwort verwahren.</p>
    </>
  );
}
