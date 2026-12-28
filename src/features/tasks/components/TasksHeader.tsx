import { AddRounded, CardGiftcardRounded, RepeatRounded, StarRounded, TuneRounded } from '@mui/icons-material';
import { Button, IconButton, Stack, useMediaQuery, useTheme } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { PageHeading } from '../../../components/molecules/PageHeading';

interface TasksHeaderProps {
  openCount: number;
  canManage: boolean;
  childStars?: number;
  onTask: () => void;
  onRoutine: () => void;
  onManage: () => void;
}

export function TasksHeader({ openCount, canManage, childStars, onTask, onRoutine, onManage }: TasksHeaderProps) {
  const navigate = useNavigate();
  const mobile = useMediaQuery(useTheme().breakpoints.down('sm'));
  const date = new Intl.DateTimeFormat('de-DE', mobile ? { weekday: 'short', day: 'numeric', month: 'short' } : { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  return (
    <PageHeading
      eyebrow={`Aufgaben · ${date} · ${openCount} Aufgaben offen`}
      eyebrowMobile={`${date} · ${openCount} offen`}
      title="Was ist"
      accent="heute dran?"
      menuActions={canManage ? [
        { label: 'Neue Routine', Icon: RepeatRounded, action: onRoutine },
        { label: 'Routinen verwalten', Icon: TuneRounded, action: onManage },
        { label: 'Schätze', Icon: CardGiftcardRounded, action: () => navigate('/rewards') },
      ] : undefined}
      actions={canManage ? (
        <>
          <Button className="fh-tasks-primary-action" variant="contained" startIcon={<AddRounded />} onClick={onTask}>Aufgabe</Button>
          <Button className="fh-tasks-secondary-action" variant="outlined" startIcon={<AddRounded />} onClick={onRoutine}>Routine</Button>
          <IconButton className="fh-only-wide" aria-label="Routinen verwalten" onClick={onManage}><TuneRounded /></IconButton>
        </>
      ) : (
        <Stack className="fh-tasks-stars-pill" direction="row" alignItems="center" gap={0.75} aria-label={`${childStars ?? 0} Sterne`}>
          <StarRounded /> <strong>{childStars ?? 0}</strong> <span>Sterne</span>
        </Stack>
      )}
    />
  );
}
