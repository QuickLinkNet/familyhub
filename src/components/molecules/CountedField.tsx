import { InputAdornment, TextField } from '@mui/material';
import { FormField } from './FormField';

interface CountedFieldProps {
  id: string;
  label: string;
  value: string;
  maxLength: number;
  onChange: (value: string) => void;
  optional?: boolean;
  multiline?: boolean;
  autoFocus?: boolean;
  placeholder?: string;
}

/** Textfeld mit Beschriftung darüber und Zähler. */
export function CountedField({ id, label, value, maxLength, onChange, optional = false, multiline = false, autoFocus = false, placeholder }: CountedFieldProps) {
  return (
    <FormField label={label} optional={optional} htmlFor={id}>
      <TextField
        id={id}
        fullWidth
        required={!optional}
        autoFocus={autoFocus}
        multiline={multiline}
        minRows={multiline ? 2 : undefined}
        placeholder={placeholder}
        value={value}
        onChange={event => onChange(event.target.value)}
        slotProps={{
          htmlInput: { maxLength },
          input: multiline ? undefined : { endAdornment: <InputAdornment position="end">{value.length}/{maxLength}</InputAdornment> },
        }}
      />
    </FormField>
  );
}
