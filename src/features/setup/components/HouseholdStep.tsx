import { MenuItem, TextField } from '@mui/material';
import { DoorTitle } from '../../../components/atoms/DoorTitle';
import { FormField } from '../../../components/molecules/FormField';
import { locales } from '../data/locales';
import type { SetupDraft } from '../hooks/useSetupDraft';
import { TimezoneField } from './TimezoneField';

interface HouseholdStepProps {
  draft: SetupDraft;
  /** Beim Zurückgehen springt der Fokus auf den Titel, beim ersten Öffnen ins Feld. */
  focusTitle: boolean;
}

/** Schritt 1: Name, Sprache, Uhrzeit. */
export function HouseholdStep({ draft, focusTitle }: HouseholdStepProps) {
  const { household, householdErrors: errors, setHousehold } = draft;
  return (
    <>
      <DoorTitle accent="einzieht!" focus={focusTitle}>Schön, dass ihr</DoorTitle>
      <p className="fh-door-lead">Wie heißt euer Zuhause? Der Name steht gleich auf dem Schild über der Tür.</p>
      <FormField label="Name eures Zuhauses" htmlFor="setup-household">
        <TextField
          id="setup-household"
          fullWidth
          autoFocus={!focusTitle}
          autoComplete="off"
          placeholder="Familie Sonnenberg"
          value={household.name}
          error={Boolean(errors.name)}
          helperText={errors.name}
          onChange={event => setHousehold({ name: event.target.value })}
          onBlur={() => { if (household.name) draft.check('household'); }}
          slotProps={{ htmlInput: { maxLength: 80 } }}
        />
      </FormField>
      <div className="fh-form-pair">
        <FormField label="Sprache" htmlFor="setup-locale">
          <TextField id="setup-locale" select fullWidth value={household.locale} onChange={event => setHousehold({ locale: event.target.value })} slotProps={{ select: { SelectDisplayProps: { 'aria-label': 'Sprache' } } }}>
            {locales.map(locale => <MenuItem key={locale.value} value={locale.value}>{locale.label}</MenuItem>)}
          </TextField>
        </FormField>
        <TimezoneField value={household.timezone} error={errors.timezone} onChange={timezone => setHousehold({ timezone })} />
      </div>
    </>
  );
}
