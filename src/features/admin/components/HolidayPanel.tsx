import { SyncRounded } from '@mui/icons-material';
import { Button, Link } from '@mui/material';
import { useState } from 'react';
import { SwitchRow } from '../../../components/molecules/SwitchRow';
import { ConfirmDialog } from '../../../components/organisms/ConfirmDialog';
import { useConfigureHolidays, useRemoveHolidays, useSyncHolidays } from '../hooks/useHolidays';
import type { FieldPanelProps } from '../types/field';
import type { HolidayStatus } from '../types/holiday';
import { isSchoolHoliday, startLabel } from '../utils/holidayText';
import { AdminPanel, PanelPart } from './AdminPanel';
import { HolidayForm } from './HolidayForm';

export function HolidayPanel({ field, data, now, run }: FieldPanelProps<HolidayStatus>) {
  const [dialog, setDialog] = useState<'form' | 'remove' | null>(null);
  const configure = useConfigureHolidays();
  const sync = useSyncHolidays();
  const remove = useRemoveHolidays();
  const region = data.regionName ?? '';
  const shown = configure.isPending ? configure.variables : data;
  const kinds = [data.schoolEnabled && 'Schulferien', data.publicEnabled && 'Feiertage'].filter(Boolean).join(' und ');
  const toggle = (change: Partial<Pick<HolidayStatus, 'publicEnabled' | 'schoolEnabled'>>) => {
    const input = { subdivisionCode: data.subdivisionCode ?? '', publicEnabled: data.publicEnabled, schoolEnabled: data.schoolEnabled, ...change };
    if (!input.publicEnabled && !input.schoolEnabled) return setDialog('remove');
    return void run(() => configure.mutateAsync(input), { failure: 'Das ließ sich nicht umschalten.' });
  };
  return (
    <>
      <AdminPanel
        field={field}
        sentence={data.configured ? `${region} · ${kinds}` : 'Bundesland wählen, den Rest macht FamilyHub.'}
        actions={data.configured ? <>
          <Button variant="outlined" startIcon={<SyncRounded />} disabled={sync.isPending} onClick={() => void run(() => sync.mutateAsync(undefined), { success: 'Ferien und Feiertage sind aktuell.', failure: 'Der Anbieter antwortet gerade nicht. Der letzte Stand bleibt.' })}>{sync.isPending ? 'Lädt …' : 'Aktualisieren'}</Button>
          <Button variant="contained" onClick={() => setDialog('form')}>Ändern</Button>
        </> : <Button variant="contained" onClick={() => setDialog('form')}>Einrichten</Button>}
        side={<>
          {data.configured && <>
            <PanelPart title="Im Kalender zeigen" />
            <SwitchRow title="Schulferien" note={region} checked={shown.schoolEnabled} disabled={configure.isPending} onChange={schoolEnabled => toggle({ schoolEnabled })} />
            <SwitchRow title="Gesetzliche Feiertage" note={region} checked={shown.publicEnabled} disabled={configure.isPending} onChange={publicEnabled => toggle({ publicEnabled })} />
          </>}
          <p className="fh-panel-note is-small">Übertragen werden nur Bundesland, Sprache und Zeitraum. Quelle: <Link href={data.attributionUrl} target="_blank" rel="noreferrer">OpenHolidays</Link>.</p>
        </>}
      >
        {data.configured ? <>
          <PanelPart title="Als Nächstes" />
          {data.nextEvents.length > 0
            ? <ul className="fh-holidays">{data.nextEvents.map(event => <li key={`${event.startsAt}-${event.title}`}><time>{startLabel(event, now)}</time><b>{event.title}</b><span className={isSchoolHoliday(event) ? 'is-school' : undefined}>{isSchoolHoliday(event) ? 'Ferien' : 'Feiertag'}</span></li>)}</ul>
            : <p className="fh-panel-note">Gerade steht nichts an.</p>}
        </> : <>
          <PanelPart title="Das bringt es" />
          <p className="fh-panel-note">Schulferien und Feiertage stehen automatisch im Familienkalender. Jedes Jahr, ohne Abtippen.</p>
        </>}
      </AdminPanel>
      {dialog === 'form' && <HolidayForm status={data} now={now} onClose={() => setDialog(null)} onSaved={() => setDialog(null)} onRemove={() => setDialog('remove')} />}
      {dialog === 'remove' && (
        <ConfirmDialog
          eyebrow="Ferien"
          title="Ferien ganz entfernen?"
          text="Ferien und Feiertage verschwinden aus dem Kalender. Eure eigenen Termine bleiben."
          confirmLabel={remove.isPending ? 'Entfernt …' : 'Entfernen'}
          pending={remove.isPending}
          onClose={() => setDialog(null)}
          onConfirm={() => void run(() => remove.mutateAsync(undefined), { success: 'Ferien und Feiertage sind entfernt.', failure: 'Das ließ sich nicht entfernen.' }).then(() => setDialog(null))}
        />
      )}
    </>
  );
}
