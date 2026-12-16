import type { ReactNode } from 'react';
import { Stack, Typography } from '@mui/material';

/** Abschnittskopf in Versalien mit Anzahl, rechts optional ein Hinweis. */
export function SectionHeading({ title, count, children }: { title: string; count?: number; children?: ReactNode }) {
  return (
    <Stack className="fh-section-heading" direction="row" alignItems="center" justifyContent="space-between" gap={1}>
      <Typography component="h2">{title}{count !== undefined && <small>{count}</small>}</Typography>
      {children}
    </Stack>
  );
}
