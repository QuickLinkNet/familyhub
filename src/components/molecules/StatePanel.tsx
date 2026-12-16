import type { ReactNode } from 'react';
import { Button, Stack, Typography } from '@mui/material';

interface StatePanelProps {
  emoji: string;
  title: string;
  description?: string;
  action?: ReactNode;
}

/** Leere Seite, „alles geschafft“ oder Fehler: Kachel, Titel, ein Satz, ein Knopf. */
export function StatePanel({ emoji, title, description, action }: StatePanelProps) {
  return (
    <Stack className="fh-state-panel" alignItems="center" justifyContent="center" role="status">
      <span className="fh-state-emoji" aria-hidden="true">{emoji}</span>
      <Typography component="h2">{title}</Typography>
      {description && <Typography>{description}</Typography>}
      {action}
    </Stack>
  );
}

export function LoadErrorPanel({ description, onRetry }: { description: string; onRetry: () => void }) {
  return <StatePanel emoji="🔌" title="Das hat nicht geklappt." description={description} action={<Button variant="contained" onClick={onRetry}>Nochmal versuchen</Button>} />;
}
