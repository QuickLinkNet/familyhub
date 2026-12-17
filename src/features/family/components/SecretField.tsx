import { FormField } from '../../../components/molecules/FormField';
import { SecretInput } from '../../../components/molecules/SecretInput';

interface SecretFieldProps {
  isChild: boolean;
  editing: boolean;
  required: boolean;
  value: string;
  error: string | null;
  onChange: (value: string) => void;
}

/** PIN für Kinder, Passwort für Erwachsene. */
export function SecretField({ isChild, editing, required, value, error, onChange }: SecretFieldProps) {
  const kind = isChild ? 'PIN' : 'Passwort';
  return (
    <FormField label={editing ? `${isChild ? 'Neue' : 'Neues'} ${kind}` : kind} htmlFor="member-secret">
      <SecretInput
        id="member-secret"
        kind={kind}
        placeholder={required ? 'mindestens 8 Zeichen' : editing ? 'bleibt wie bisher' : 'freiwillig'}
        value={value}
        error={Boolean(error)}
        helperText={error}
        onChange={event => onChange(isChild ? event.target.value.replace(/\D/g, '') : event.target.value)}
        inputProps={{ maxLength: isChild ? 8 : 128, inputMode: isChild ? 'numeric' : undefined }}
      />
    </FormField>
  );
}
