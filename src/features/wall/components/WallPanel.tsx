import { Skeleton, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';

interface WallPanelProps {
  title: string;
  meta?: ReactNode;
  query: { isLoading: boolean; isError: boolean };
  className?: string;
  children: ReactNode;
}

/** Große Glasfläche im Wandmodus mit Titel, Laden und Fehler. */
export function WallPanel({ title, meta, query, className = '', children }: WallPanelProps) {
  return (
    <Stack className={`fh-glass fh-wall-panel ${className}`} component="section" aria-label={title}>
      <Stack direction="row" alignItems="center" gap={1.25}><Typography component="h2">{title}</Typography>{meta}</Stack>
      {query.isLoading ? <Skeleton variant="rounded" sx={{ flex: 1 }} /> : query.isError ? <Typography role="alert">Das konnte gerade nicht geladen werden.</Typography> : children}
    </Stack>
  );
}
