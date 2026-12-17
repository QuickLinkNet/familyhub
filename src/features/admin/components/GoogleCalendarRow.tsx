import { SyncRounded } from '@mui/icons-material';
import type { RunAction } from '../../../hooks/useActionFeedback';
import { useSyncGoogleCalendar, useToggleGoogleCalendar } from '../hooks/useGoogleCalendar';
import type { GoogleCalendarConnection } from '../types/googleCalendar';
import { syncNote } from '../utils/syncNote';
import { RowButton } from './RowButton';
import { SourceRow } from './SourceRow';

export function GoogleCalendarRow({ source, now, run }: { source: GoogleCalendarConnection['calendars'][number]; now: Date; run: RunAction }) {
  const toggle = useToggleGoogleCalendar();
  const sync = useSyncGoogleCalendar();
  const kind = source.isPrimary ? 'Hauptkalender' : source.writable ? null : 'nur lesen';
  return (
    <SourceRow
      color={source.color}
      name={source.name}
      note={[source.isActive && kind, syncNote(source, now)].filter(Boolean).join(' · ')}
      warn={source.isActive && source.lastSyncStatus === 'ERROR'}
      active={toggle.isPending ? toggle.variables.isActive : source.isActive}
      pending={toggle.isPending}
      onToggle={isActive => void run(() => toggle.mutateAsync({ id: source.id, isActive }), { failure: `„${source.name}“ ließ sich nicht umschalten.` })}
      actions={source.isActive && <RowButton label={`${source.name} abgleichen`} hint="Abgleichen" busy={sync.isPending} onClick={() => void run(() => sync.mutateAsync(source.id), { success: `„${source.name}“ ist auf dem neuesten Stand.`, failure: `„${source.name}“ ließ sich nicht abgleichen.` })}><SyncRounded /></RowButton>}
    />
  );
}
