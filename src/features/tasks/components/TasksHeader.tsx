import { AddRounded, MoreHorizRounded, StarRounded } from '@mui/icons-material';
import { Box, Button, IconButton, Stack, Typography, useMediaQuery, useTheme } from '@mui/material';

interface TasksHeaderProps {
  openCount: number;
  canManage: boolean;
  childStars?: number;
  onTask: () => void;
  onRoutine: () => void;
  onManage: () => void;
}

export function TasksHeader({ openCount, canManage, childStars, onTask, onRoutine, onManage }: TasksHeaderProps) {
  const mobile = useMediaQuery(useTheme().breakpoints.down('sm'));
  const date = new Intl.DateTimeFormat('de-DE', mobile ? { weekday: 'short', day: 'numeric', month: 'short' } : { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  return (
    <Stack className="fh-tasks-header" direction="row" justifyContent="space-between" alignItems="flex-end" gap={2}>
      <Box minWidth={0}>
        <Typography className="fh-tasks-eyebrow">Aufgaben · {date} · {openCount} Aufgaben offen</Typography>
        <Typography component="h1" className="fh-tasks-title">Was ist <em>heute dran?</em></Typography>
      </Box>
      {canManage ? (
        <Stack className="fh-tasks-header-actions" direction="row" gap={1} alignItems="center">
          <Button className="fh-tasks-primary-action" variant="contained" startIcon={<AddRounded />} onClick={onTask}>Aufgabe</Button>
          <Button className="fh-tasks-secondary-action" variant="outlined" startIcon={<AddRounded />} onClick={onRoutine}>Routine</Button>
          <IconButton aria-label="Weitere Aufgabenaktionen" onClick={onManage}><MoreHorizRounded /></IconButton>
        </Stack>
      ) : (
        <Stack className="fh-tasks-stars-pill" direction="row" alignItems="center" gap={0.75} aria-label={`${childStars ?? 0} Sterne`}>
          <StarRounded /> <strong>{childStars ?? 0}</strong> <span>Sterne</span>
        </Stack>
      )}
    </Stack>
  );
}
