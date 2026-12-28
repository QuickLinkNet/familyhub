import { AddRounded, CardGiftcardRounded, RepeatRounded, StarRounded, TuneRounded } from '@mui/icons-material';
import { Button, IconButton, Stack, useMediaQuery, useTheme } from '@mui/material';
import { PageHeading } from '../../../components/molecules/PageHeading';
import { ProfileMenu } from '../../../components/organisms/ProfileMenu';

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
    <PageHeading
      eyebrow={`Aufgaben · ${date} · ${openCount} Aufgaben offen`}
      eyebrowMobile={`${date} · ${openCount} offen`}
      title="Was ist"
      accent="heute dran?"
      actions={canManage ? (
        <>
          <Button className="fh-tasks-primary-action" variant="contained" startIcon={<AddRounded />} onClick={onTask}>Aufgabe</Button>
          <Button className="fh-tasks-secondary-action" variant="outlined" startIcon={<AddRounded />} onClick={onRoutine}>Routine</Button>
          {mobile ? <ProfileMenu label="Aufgaben und Profil" pageActions={[
            { label: 'Neue Routine', icon: <RepeatRounded fontSize="small" />, onSelect: onRoutine },
            { label: 'Routinen verwalten', icon: <TuneRounded fontSize="small" />, onSelect: onManage },
            { label: 'Schätze', icon: <CardGiftcardRounded fontSize="small" />, to: '/rewards' },
          ]} /> : <>
            <IconButton aria-label="Routinen verwalten" onClick={onManage}><TuneRounded /></IconButton>
            <ProfileMenu className="fh-not-desktop" />
          </>}
        </>
      ) : (
        <Stack className="fh-tasks-stars-pill" direction="row" alignItems="center" gap={0.75} aria-label={`${childStars ?? 0} Sterne`}>
          <StarRounded /> <strong>{childStars ?? 0}</strong> <span>Sterne</span>
        </Stack>
      )}
    />
  );
}
