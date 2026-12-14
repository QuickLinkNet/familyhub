import { LockRounded, ShoppingBagRounded, CelebrationRounded } from '@mui/icons-material';
import { Button, Stack, Typography } from '@mui/material';

interface ShoppingEmptyStateProps {
  kind: 'no-list' | 'no-list-child' | 'all-done';
  onCreate?: () => void;
}

export function ShoppingEmptyState({ kind, onCreate }: ShoppingEmptyStateProps) {
  const noList = kind === 'no-list' || kind === 'no-list-child';
  return (
    <Stack className={`fh-shopping-empty-state is-${kind}`} alignItems="center" justifyContent="center" gap={1.5} role="status">
      {noList ? <ShoppingBagRounded className="fh-shopping-empty-icon" /> : <CelebrationRounded className="fh-shopping-empty-icon" />}
      <Typography component="h2">{noList ? 'Die Einkaufstasche ist noch leer.' : 'Alles im Wagen – stark!'}</Typography>
      <Typography color="text.secondary" align="center">
        {kind === 'no-list' && 'Legt eure erste gemeinsame Liste an – für den Wocheneinkauf, die Drogerie oder die nächste Feier.'}
        {kind === 'no-list-child' && 'Sobald es eine Liste gibt, kannst du hier alles eintragen, was fehlt.'}
        {kind === 'all-done' && 'Aktuell fehlt nichts. Neue Wünsche könnt ihr oben direkt ergänzen.'}
      </Typography>
      {kind === 'no-list' && onCreate && <Button variant="contained" onClick={onCreate}>Erste Liste anlegen</Button>}
      {kind === 'no-list-child' && <Typography className="fh-shopping-lock-hint"><LockRounded /> Eine Liste kann ein Elternteil anlegen.</Typography>}
    </Stack>
  );
}
