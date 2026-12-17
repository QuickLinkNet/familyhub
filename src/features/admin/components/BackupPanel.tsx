import { FileDownloadOutlined, GppGoodOutlined, UndoRounded, WarningAmberRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useState } from 'react';
import { backupDownloadUrl } from '../api/backupApi';
import { useCreateBackup } from '../hooks/useBackups';
import { useRestore } from '../hooks/useRestore';
import type { BackupOverview } from '../types/backup';
import type { FieldPanelProps } from '../types/field';
import { backupNote } from '../utils/backupText';
import { BACKUP_LIMIT_DAYS, newestBackup } from '../utils/fieldStatus';
import { daysSince, momentLabel } from '../utils/timeText';
import { AdminPanel, PanelPart } from './AdminPanel';
import { ArchiveBox } from './ArchiveBox';
import { MediaBackupBox } from './MediaBackupBox';
import { RestoreDialog } from './RestoreDialog';
import { RowButton } from './RowButton';

const VISIBLE = 5;

function backupSentence(data: BackupOverview, now: Date) {
  const newest = newestBackup(data);
  if (!newest) return 'Noch keine Sicherung vorhanden.';
  const days = daysSince(newest.createdAt, now);
  if (days > BACKUP_LIMIT_DAYS) return `Die letzte Sicherung ist ${days} Tage alt. Zeit für eine neue.`;
  const [day, time] = momentLabel(newest.createdAt, now).split(', ');
  return `Zuletzt ${days < 2 ? day.toLowerCase() : `am ${day}`} um ${time} Uhr gesichert.`;
}

export function BackupPanel({ field, data, now, run }: FieldPanelProps<BackupOverview>) {
  const [showAll, setShowAll] = useState(false);
  const create = useCreateBackup();
  const restore = useRestore();
  const locked = data.pendingRestore;
  const rows = showAll ? data.backups : data.backups.slice(0, VISIBLE);
  return (
    <>
      <AdminPanel
        field={field}
        sentence={backupSentence(data, now)}
        actions={<Button variant="contained" startIcon={<GppGoodOutlined />} disabled={create.isPending} onClick={() => void run(() => create.mutateAsync(), { success: 'Die Sicherung ist geprüft und gespeichert.', failure: 'Die Sicherung hat nicht geklappt.' })}>{create.isPending ? 'Sichert …' : 'Jetzt sichern'}</Button>}
        notice={locked && <p className="fh-form-hint is-warning"><WarningAmberRounded aria-hidden="true" /> Ein alter Stand ist vorbereitet und wird beim nächsten Aufruf eingespielt.</p>}
        side={<ArchiveBox locked={locked} onPick={restore.open} />}
      >
        <PanelPart title="Letzte Sicherungen" text="Nur die Familiendaten, ohne Fotos. Gut, um einen Fehler zurückzudrehen." />
        {rows.length > 0 ? (
          <ul className="fh-source-rows">
            {rows.map(backup => {
              const moment = momentLabel(backup.createdAt, now);
              return (
                <li key={backup.id} className="fh-source-row" title={`Prüfsumme ${backup.checksumSha256.slice(0, 16)}`}>
                  <div><b>{moment}</b><small>{backupNote(backup)}</small></div>
                  <RowButton label={`Sicherung ${moment} herunterladen`} hint="Herunterladen" href={backupDownloadUrl(backup.id)}><FileDownloadOutlined /></RowButton>
                  <Button className="fh-restore-button" variant="outlined" startIcon={<UndoRounded />} aria-label={`Stand ${moment} zurückholen`} disabled={locked} onClick={() => restore.open({ kind: 'backup', backup })}><span>Zurückholen</span></Button>
                </li>
              );
            })}
          </ul>
        ) : <p className="fh-panel-note">Vor Updates sichert FamilyHub von allein. Leg trotzdem gleich eine erste an.</p>}
        {data.backups.length > VISIBLE && !showAll && <Button onClick={() => setShowAll(true)}>Alle {data.backups.length} anzeigen</Button>}
        <MediaBackupBox locked={locked} />
      </AdminPanel>
      {restore.target && <RestoreDialog target={restore.target} busy={restore.busy} error={restore.error} onClose={() => restore.open(null)} onConfirm={restore.confirm} />}
    </>
  );
}
