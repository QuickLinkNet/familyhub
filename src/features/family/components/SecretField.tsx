import { VisibilityOffOutlined, VisibilityOutlined } from '@mui/icons-material';
import { IconButton, InputAdornment, TextField } from '@mui/material';
import { useState } from 'react';
import { FormField } from '../../../components/molecules/FormField';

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
  const [visible, setVisible] = useState(false);
  const kind = isChild ? 'PIN' : 'Passwort';
  return (
    <FormField label={editing ? `${isChild ? 'Neue' : 'Neues'} ${kind}` : kind} htmlFor="member-secret">
      <TextField
        id="member-secret"
        fullWidth
        type={visible ? 'text' : 'password'}
        autoComplete="new-password"
        placeholder={required ? 'mindestens 8 Zeichen' : editing ? 'bleibt wie bisher' : 'freiwillig'}
        value={value}
        error={Boolean(error)}
        helperText={error}
        onChange={event => onChange(isChild ? event.target.value.replace(/\D/g, '') : event.target.value)}
        slotProps={{
          htmlInput: { maxLength: isChild ? 8 : 128, inputMode: isChild ? 'numeric' : undefined },
          input: { endAdornment: <InputAdornment position="end"><IconButton edge="end" aria-label={`${kind} ${visible ? 'verbergen' : 'anzeigen'}`} onClick={() => setVisible(!visible)}>{visible ? <VisibilityOffOutlined /> : <VisibilityOutlined />}</IconButton></InputAdornment> },
        }}
      />
    </FormField>
  );
}
