import { Checkbox, FormControlLabel } from '@mui/material';

interface KeepSignedInProps {
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}

/** Häkchen „Angemeldet bleiben“ beim Anmelden. */
export function KeepSignedIn({ checked, disabled, onChange }: KeepSignedInProps) {
  return <FormControlLabel className="fh-keep-signed-in" label="Angemeldet bleiben" control={<Checkbox checked={checked} disabled={disabled} onChange={event => onChange(event.target.checked)} />} />;
}
