import { ChevronRightRounded } from '@mui/icons-material';
import { Skeleton, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface WidgetCardProps {
  title: string;
  icon: ReactNode;
  /** Kleine Info neben dem Titel. */
  meta?: ReactNode;
  link?: { to: string; label: string };
  query?: { isLoading: boolean; isError: boolean };
  children: ReactNode;
}

/** Karte auf der Übersicht: Symbolkachel, Titel, Link – mit eingebautem Laden und Fehler. */
export function WidgetCard({ title, icon, meta, link, query, children }: WidgetCardProps) {
  return (
    <Stack className="fh-glass fh-widget" component="section" aria-label={title}>
      <Stack className="fh-widget-head" direction="row" alignItems="center" gap={1.25}>
        <span className="fh-widget-icon" aria-hidden="true">{icon}</span>
        <Typography component="h2">{title}</Typography>
        {meta && <span className="fh-widget-meta">{meta}</span>}
        {link && <Link to={link.to}>{link.label}<ChevronRightRounded /></Link>}
      </Stack>
      {query?.isLoading
        ? <Stack gap={1}>{[0, 1, 2].map(row => <Skeleton key={row} variant="rounded" height={36} />)}</Stack>
        : query?.isError
          ? <Typography className="fh-widget-empty" role="alert">Das konnte gerade nicht geladen werden.</Typography>
          : children}
    </Stack>
  );
}
