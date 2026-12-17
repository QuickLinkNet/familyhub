import type { ReactNode } from 'react';
import { Box, Typography } from '@mui/material';

interface FormFieldProps {
  label: string;
  optional?: boolean;
  /** Kleiner Hinweis neben der Beschriftung. */
  note?: string;
  /** Nur bei echten Eingabefeldern, Auswahlgruppen benennen sich selbst. */
  htmlFor?: string;
  children: ReactNode;
}

/** Beschriftung über einem Feld oder einer Auswahl. */
export function FormField({ label, optional = false, note, htmlFor, children }: FormFieldProps) {
  return (
    <Box className="fh-form-field">
      <Typography component={htmlFor ? 'label' : 'span'} {...(htmlFor ? { htmlFor } : {})}>{label}{optional && <small> optional</small>}{note && <small className="fh-form-note">{note}</small>}</Typography>
      {children}
    </Box>
  );
}
