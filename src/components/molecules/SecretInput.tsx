import { VisibilityOffOutlined, VisibilityOutlined } from '@mui/icons-material';
import { IconButton, InputAdornment, TextField, type TextFieldProps } from '@mui/material';
import { useState } from 'react';

type SecretInputProps = Omit<TextFieldProps, 'type' | 'slotProps'> & {
  /** Wie das Geheimnis heißt, etwa „PIN“. */
  kind: string;
  inputProps?: { maxLength?: number; inputMode?: 'numeric' };
};

/**
 * Hält Passwort-Vorschläge des Browsers und bekannter Passwort-Manager fern: Sie würden über der Seite aufklappen
 * und fremde Zugänge zeigen. Das Feld bleibt `type="password"`, sonst lesen Screenreader den Inhalt vor.
 */
export const noSecretSuggestions = {
  autoComplete: 'new-password',
  autoCapitalize: 'off',
  spellCheck: false,
  'data-1p-ignore': 'true',
  'data-bwignore': 'true',
  'data-lpignore': 'true',
  'data-form-type': 'other',
} as const;

/** Verdecktes Eingabefeld mit Auge zum Anzeigen. */
export function SecretInput({ kind, inputProps, ...field }: SecretInputProps) {
  const [visible, setVisible] = useState(false);
  return (
    <TextField
      fullWidth
      {...field}
      type={visible ? 'text' : 'password'}
      slotProps={{
        htmlInput: { ...noSecretSuggestions, ...inputProps },
        input: { endAdornment: <InputAdornment position="end"><IconButton edge="end" aria-label={`${kind} ${visible ? 'verbergen' : 'anzeigen'}`} onClick={() => setVisible(!visible)}>{visible ? <VisibilityOffOutlined /> : <VisibilityOutlined />}</IconButton></InputAdornment> },
      }}
    />
  );
}
