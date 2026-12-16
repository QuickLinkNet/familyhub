import type { ReactNode } from 'react';
import { Stack, Typography } from '@mui/material';

interface PanelCardProps {
  title: string;
  icon: ReactNode;
  action?: ReactNode;
  children: ReactNode;
}

/** Glaskarte für die rechte Spalte einer Seite. */
export function PanelCard({ title, icon, action, children }: PanelCardProps) {
  return (
    <Stack className="fh-glass fh-panel-card" component="section" aria-label={title} gap={1.5}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography component="h2" className="fh-panel-title">{icon} {title}</Typography>
        {action}
      </Stack>
      {children}
    </Stack>
  );
}
