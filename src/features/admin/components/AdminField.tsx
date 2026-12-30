import { Button } from '@mui/material';
import type { RunAction } from '../../../hooks/useActionFeedback';
import type { AdminData } from '../hooks/useAdminStatus';
import type { AdminField as Field } from '../types/field';
import { AdminPanel } from './AdminPanel';
import { BackupPanel } from './BackupPanel';
import { CallRelayPanel } from './CallRelayPanel';
import { CalendarLinksPanel } from './CalendarLinksPanel';
import { GooglePanel } from './GooglePanel';
import { HolidayPanel } from './HolidayPanel';
import { PushPanel } from './PushPanel';
import { WallPanel } from './WallPanel';

interface AdminFieldProps { field: Field; data: AdminData; now: Date; run: RunAction; onRetry: () => void }

/** Das gewählte Feld, oder ein Hinweis, falls genau seine Daten fehlen. */
export function AdminField({ field, data, now, run, onRetry }: AdminFieldProps) {
  const props = { field, now, run };
  if (field.id === 'google' && data.google) return <GooglePanel {...props} data={data.google} />;
  if (field.id === 'links' && data.links) return <CalendarLinksPanel {...props} data={data.links} />;
  if (field.id === 'ferien' && data.holidays) return <HolidayPanel {...props} data={data.holidays} />;
  if (field.id === 'nachrichten' && data.push) return <PushPanel {...props} data={data.push} />;
  if (field.id === 'anrufe' && data.relay) return <CallRelayPanel {...props} data={data.relay} />;
  if (field.id === 'wand' && data.wall) return <WallPanel {...props} data={data.wall} />;
  if (field.id === 'sicherung' && data.backups) return <BackupPanel {...props} data={data.backups} />;
  return (
    <AdminPanel field={field} sentence="Dieses Feld antwortet gerade nicht." actions={<Button variant="contained" onClick={onRetry}>Nochmal</Button>}>
      <p className="fh-panel-note">Die anderen Felder gehen weiter wie gewohnt.</p>
    </AdminPanel>
  );
}
