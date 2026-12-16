import { PushPinOutlined } from '@mui/icons-material';
import { Button, Chip, Stack, Typography } from '@mui/material';

interface NoteEmptyStateProps {
  filtered: boolean;
  filterLabel?: string;
  onCreate: (idea?: { title: string; icon: string }) => void;
  onReset?: () => void;
}

export function NoteEmptyState({ filtered, filterLabel, onCreate, onReset }: NoteEmptyStateProps) {
  if (filtered) {
    return (
      <Stack className="fh-note-empty fh-note-empty-filter" alignItems="center" gap={1.5} role="status">
        <Typography component="span" className="fh-note-empty-icon">🎉</Typography>
        <Typography variant="h5">Gerade keine Zettel zu „{filterLabel}“</Typography>
        <Typography color="text.secondary">Vielleicht steht bald etwas an?</Typography>
        <Button onClick={onReset}>Alle Zettel zeigen</Button>
      </Stack>
    );
  }

  return (
    <Stack className="fh-note-empty" alignItems="center" gap={1.5}>
      <Stack className="fh-note-ghost" alignItems="center" justifyContent="center">
        <Typography className="fh-note-ghost-text">Hallo!</Typography>
      </Stack>
      <Typography variant="h4">Noch hängt hier nichts.</Typography>
      <Typography color="text.secondary">Kurze Hinweise, liebe Grüße und alles, was niemand vergessen soll.</Typography>
      <Button variant="contained" startIcon={<PushPinOutlined />} onClick={() => onCreate()}>
        Ersten Zettel anpinnen
      </Button>
      <Stack direction="row" gap={1} flexWrap="wrap" justifyContent="center">
        <Chip label="🏫 Turnbeutel einpacken" onClick={() => onCreate({ title: 'Turnbeutel einpacken', icon: '🏫' })} />
        <Chip label="🛒 Kerzen kaufen" onClick={() => onCreate({ title: 'Kerzen kaufen', icon: '🛒' })} />
        <Chip label="❤️ Danke sagen" onClick={() => onCreate({ title: 'Danke sagen', icon: '❤️' })} />
      </Stack>
    </Stack>
  );
}
