import { VisibilityOffOutlined, VisibilityOutlined } from '@mui/icons-material';
import { IconButton, InputAdornment, TextField, type TextFieldProps } from '@mui/material';
import { useState } from 'react';

type SecretInputProps = Omit<TextFieldProps, 'type' | 'slotProps'> & {
  /** Wie das Geheimnis heißt, etwa „PIN“. */
  kind: string;
  inputProps?: { maxLength?: number; inputMode?: 'numeric' };
};

/** Verdecktes Eingabefeld mit Auge zum Anzeigen. */
export function SecretInput({ kind, inputProps, ...field }: SecretInputProps) {
  const [visible, setVisible] = useState(false);
  return (
    <TextField
      fullWidth
      autoComplete="new-password"
      {...field}
      type={visible ? 'text' : 'password'}
      slotProps={{
        htmlInput: inputProps,
        input: { endAdornment: <InputAdornment position="end"><IconButton edge="end" aria-label={`${kind} ${visible ? 'verbergen' : 'anzeigen'}`} onClick={() => setVisible(!visible)}>{visible ? <VisibilityOffOutlined /> : <VisibilityOutlined />}</IconButton></InputAdornment> },
      }}
    />
  );
}
