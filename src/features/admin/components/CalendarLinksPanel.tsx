import { AddRounded, EditOutlined, LockOutlined, SyncRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useState } from 'react';
import { ConfirmDialog } from '../../../components/organisms/ConfirmDialog';
import type { RunAction } from '../../../hooks/useActionFeedback';
import { memberColors } from '../../../theme/memberPalette';
import { useDeleteCalendarSource, useSyncCalendarSource, useUpdateCalendarSource } from '../hooks/useCalendarSources';
import type { CalendarSource } from '../types/calendarSource';
import type { FieldPanelProps } from '../types/field';
import { syncNote } from '../utils/syncNote';
import { AdminPanel, PanelPart } from './AdminPanel';
import { CalendarLinkForm } from './CalendarLinkForm';
import { RowButton } from './RowButton';
import { SourceRow } from './SourceRow';

function LinkRow({ source, now, run, onEdit }: { source: CalendarSource; now: Date; run: RunAction; onEdit: () => void }) {
  const update = useUpdateCalendarSource();
  const sync = useSyncCalendarSource();
  const { id, name, color } = source;
  return (
    <SourceRow
      color={color}
      name={name}
      note={syncNote(source, now)}
      warn={source.isActive && source.lastSyncStatus === 'ERROR'}
      active={update.isPending ? update.variables.input.isActive : source.isActive}
      pending={update.isPending}
      onToggle={isActive => void run(() => update.mutateAsync({ id, input: { name, color, isActive } }), { failure: `„${name}“ ließ sich nicht umschalten.` })}
      actions={<>
        {source.isActive && <RowButton label={`${name} abgleichen`} hint="Abgleichen" busy={sync.isPending} onClick={() => void run(() => sync.mutateAsync(id), { success: `„${name}“ ist auf dem neuesten Stand.`, failure: `„${name}“ ließ sich nicht abgleichen.` })}><SyncRounded /></RowButton>}
        <RowButton label={`${name} bearbeiten`} hint="Bearbeiten" onClick={onEdit}><EditOutlined /></RowButton>
      </>}
    />
  );
}

export function CalendarLinksPanel({ field, data, now, run }: FieldPanelProps<CalendarSource[]>) {
  const [editing, setEditing] = useState<CalendarSource | 'new' | null>(null);
  const [removing, setRemoving] = useState<CalendarSource | null>(null);
  const remove = useDeleteCalendarSource();
  const used = new Set(data.map(source => source.color));
  return (
    <>
      <AdminPanel
        field={field}
        sentence="Fremde Kalender anzeigen. Ändern kann man sie hier nicht."
        actions={<Button variant="contained" startIcon={<AddRounded />} onClick={() => setEditing('new')}>Link hinzufügen</Button>}
        side={<>
          <PanelPart title="Gut zu wissen" text="Die Adresse bekommst du beim Anbieter des Kalenders, meist unter „Kalender integrieren“." />
          <p className="fh-form-hint"><LockOutlined aria-hidden="true" /> Die Adressen sind geheim und werden verschlüsselt gespeichert.</p>
        </>}
      >
        {data.length > 0
          ? <ul className="fh-source-rows">{data.map(source => <LinkRow key={source.id} source={source} now={now} run={run} onEdit={() => setEditing(source)} />)}</ul>
          : <p className="fh-panel-note">Noch kein Kalender verlinkt. Gut für Müllabfuhr, Verein oder Schule.</p>}
      </AdminPanel>
      {editing && (
        <CalendarLinkForm
          source={editing === 'new' ? null : editing}
          freeColor={memberColors.find(color => !used.has(color)) ?? memberColors[0]}
          onClose={() => setEditing(null)}
          onSaved={name => { setEditing(null); void run(async () => undefined, { success: `„${name}“ ist gespeichert.`, failure: '' }); }}
          onRemove={() => { if (editing !== 'new') setRemoving(editing); setEditing(null); }}
        />
      )}
      {removing && (
        <ConfirmDialog
          eyebrow="Kalender-Links"
          title={`„${removing.name}“ entfernen?`}
          text="Die Termine verschwinden aus FamilyHub. Beim Anbieter bleibt alles, wie es ist."
          confirmLabel={remove.isPending ? 'Entfernt …' : 'Entfernen'}
          pending={remove.isPending}
          onClose={() => setRemoving(null)}
          onConfirm={() => void run(() => remove.mutateAsync(removing.id), { success: `„${removing.name}“ ist entfernt.`, failure: 'Der Kalender ließ sich nicht entfernen.' }).then(() => setRemoving(null))}
        />
      )}
    </>
  );
}
