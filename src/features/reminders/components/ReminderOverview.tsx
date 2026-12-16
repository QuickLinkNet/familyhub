import { NotificationsActiveRounded } from '@mui/icons-material';
import { Alert, Stack, Typography } from '@mui/material';
import type { ReminderBoard } from '../types/reminder';
import { ReminderList } from './ReminderList';

/** Schmale Leiste mit höchstens zwei dringenden Hinweisen. Alle weiteren stehen hinter der Glocke. */
export function ReminderOverview({ board, loading, error }: { board?: ReminderBoard; loading: boolean; error: boolean }) {
  if (error) return <Alert severity="warning">Das Familienradar ist gerade nicht erreichbar.</Alert>;
  const urgent = (board?.items ?? []).filter(item => item.urgency !== 'INFO');
  if (loading || !urgent.length) return null;
  return (
    <Stack className="fh-glass fh-slim-bar" component="section" aria-label="Heute wichtig" direction="row" alignItems="center" gap={1.5}>
      <NotificationsActiveRounded color="primary" />
      <Typography component="h2">Heute wichtig</Typography>
      <ReminderList items={urgent} compact limit={2} />
    </Stack>
  );
}
