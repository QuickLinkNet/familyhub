import { BedtimeOutlined } from '@mui/icons-material';
import { TextField } from '@mui/material';
import { useState } from 'react';
import { FormField } from '../../../components/molecules/FormField';
import { PanelCard } from '../../../components/molecules/PanelCard';
import { SwitchRow } from '../../../components/molecules/SwitchRow';
import type { AutoSavePreferences } from '../hooks/useAutoSavePreferences';
import { QuietHoursDial } from './QuietHoursDial';

/** Ruhezeit als Uhr und als Felder. Gleicher Beginn und Ende wird gezeigt, aber nicht gesendet. */
export function QuietHoursCard({ preferences: { values, change } }: { preferences: AutoSavePreferences }) {
  const [unsent, setUnsent] = useState<{ start: string; end: string } | null>(null);
  const { start, end } = unsent ?? { start: values.quietHoursStart, end: values.quietHoursEnd };
  const on = values.quietHoursEnabled;
  const set = (part: { start?: string; end?: string }) => {
    const next = { start, end, ...part };
    if (!next.start || !next.end) return;
    if (next.start === next.end) { setUnsent(next); return; }
    setUnsent(null);
    change({ quietHoursStart: next.start, quietHoursEnd: next.end }, { bundle: true });
  };
  const field = (id: string, label: string, value: string, onChange: (value: string) => void) => (
    <FormField label={label} htmlFor={id}>
      <TextField id={id} fullWidth type="time" disabled={!on} value={value} error={unsent !== null} onChange={event => onChange(event.target.value)} />
    </FormField>
  );
  return (
    <PanelCard title="Ruhezeit" icon={<BedtimeOutlined />}>
      <div className="fh-quiet">
        <QuietHoursDial start={start} end={end} disabled={!on} onChange={set} />
        <div className="fh-quiet-fields">
          <SwitchRow title="Keine Nachrichten" note="Hinweise bleiben in FamilyHub sichtbar." checked={on} onChange={quietHoursEnabled => change({ quietHoursEnabled })} />
          <div>
            {field('quiet-start', 'Von', start, value => set({ start: value }))}
            {field('quiet-end', 'Bis', end, value => set({ end: value }))}
          </div>
          {unsent && <p className="fh-field-error" role="alert">Beginn und Ende müssen unterschiedlich sein.</p>}
        </div>
      </div>
    </PanelCard>
  );
}
