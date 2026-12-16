import { CheckRounded, CloseRounded, FileUploadOutlined, WarningAmberRounded } from '@mui/icons-material';
import { Button, IconButton } from '@mui/material';
import { MeterBar } from '../../../components/atoms/MeterBar';
import type { MediaUpload, UploadItem } from '../hooks/useMediaUpload';

const labels: Record<UploadItem['status'], string> = { waiting: 'wartet', uploading: 'lädt …', done: 'fertig', failed: 'Hat nicht geklappt' };

/** Ablage unten rechts mit dem Stand jeder Datei. */
export function UploadTray({ upload: { items, busy, retry, close } }: { upload: MediaUpload }) {
  if (!items.length) return null;
  const done = items.filter(item => item.status === 'done').length;
  return (
    <section className="fh-upload-tray" role="status" aria-label="Hochladen">
      <header>
        <p><strong>{done} von {items.length} hochgeladen</strong><small>{busy ? 'Bitte die Seite offen lassen' : done === items.length ? 'Alles ist im Album' : 'Nicht alles hat geklappt'}</small></p>
        <IconButton aria-label={busy ? 'Wartende Dateien abbrechen' : 'Schließen'} onClick={close}><CloseRounded /></IconButton>
      </header>
      <MeterBar value={done} max={items.length} label="Hochgeladene Dateien" />
      <ul>
        {items.map(item => (
          <li key={item.id} className={`is-${item.status}`}>
            {item.status === 'done' ? <CheckRounded /> : item.status === 'failed' ? <WarningAmberRounded /> : <FileUploadOutlined />}
            <span>{item.file.name}</span>
            <small role={item.status === 'failed' ? 'alert' : undefined}>{item.reason ?? labels[item.status]}</small>
          </li>
        ))}
      </ul>
      {!busy && items.some(item => item.canRetry) && <Button variant="contained" onClick={retry}>Nochmal versuchen</Button>}
    </section>
  );
}
