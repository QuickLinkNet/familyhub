import { FileDownloadOutlined, FileUploadOutlined, WarningAmberRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useRef } from 'react';
import { MeterBar } from '../../../components/atoms/MeterBar';
import { mediaPartUrl } from '../api/mediaBackupApi';
import { useMediaBackup, useMediaRestore } from '../hooks/useMediaBackup';
import { mediaSummary, missingText, partNote, reportTicks } from '../utils/mediaText';
import { PanelPart } from './AdminPanel';
import { RowButton } from './RowButton';
import { TickList } from './TickList';

/** Albumfotos und Videos in Teilen sichern und fehlende Dateien zurückholen. */
export function MediaBackupBox({ locked }: { locked: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const media = useMediaBackup();
  const restore = useMediaRestore();
  const { data } = media;
  const { progress } = restore;
  const percent = progress.total > 0 ? Math.round((progress.sent / progress.total) * 100) : 0;
  return (
    <section className="fh-media-backup" aria-label="Albumfotos und Videos">
      <PanelPart title="Albumfotos und Videos" text={data ? mediaSummary(data) : media.isError ? 'Die Übersicht lädt gerade nicht.' : 'Wir zählen eure Fotos …'} />
      {media.isError && <Button variant="outlined" onClick={() => void media.refetch()}>Noch einmal versuchen</Button>}
      {data && data.missingCount > 0 && !restore.busy && <p className="fh-form-hint is-warning"><WarningAmberRounded aria-hidden="true" /> {missingText(data)}</p>}
      {data && data.parts.length > 0 && (
        <ul className="fh-source-rows">
          {data.parts.map((part, index) => {
            const title = data.parts.length === 1 ? 'Alle Dateien' : `Teil ${index + 1} von ${data.parts.length}`;
            return (
              <li key={part.from} className="fh-source-row">
                <div><b>{title}</b><small>{partNote(part)}</small></div>
                <RowButton label={`${title} herunterladen`} hint="Herunterladen" href={mediaPartUrl(part)}><FileDownloadOutlined /></RowButton>
              </li>
            );
          })}
        </ul>
      )}
      {restore.busy && (
        <div className="fh-media-progress" role="status">
          <MeterBar value={progress.sent} max={progress.total} label="Fortschritt beim Einspielen" />
          <p className="fh-panel-note is-small">{progress.parts > 1 ? `Teil ${progress.part} von ${progress.parts}, ` : ''}{percent < 100 ? `${percent} % übertragen.` : 'wird geprüft.'} Bitte das Fenster offen lassen.</p>
        </div>
      )}
      {restore.report && !restore.busy && <div role="status"><TickList items={reportTicks(restore.report)} /></div>}
      <input ref={input} hidden multiple type="file" accept=".zip,application/zip" aria-label="Teile einspielen" onChange={event => { const files = [...(event.target.files ?? [])]; event.target.value = ''; if (files.length > 0) restore.start(files); }} />
      <Button variant="outlined" startIcon={<FileUploadOutlined />} disabled={locked || restore.busy} onClick={() => input.current?.click()}>{restore.busy ? 'Spielt ein …' : 'Teile einspielen'}</Button>
      <p className="fh-panel-note is-small">Einspielen ergänzt nur, was fehlt. Beim Umzug zuerst das Komplettarchiv, dann diese Teile.</p>
    </section>
  );
}
