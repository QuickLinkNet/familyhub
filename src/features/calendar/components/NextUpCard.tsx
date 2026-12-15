import { AccessTimeRounded, LocationOnRounded } from '@mui/icons-material';
import { CardActionArea, Chip, Stack, Typography } from '@mui/material';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import type { CalendarEvent } from '../types/calendar';
import { timeFormatter } from '../utils/calendarDates';

interface NextUpCardProps { event: CalendarEvent; onOpen: () => void; }

function countdown(event: CalendarEvent) {
  const minutes = Math.max(0, Math.round((new Date(event.startsAt).getTime() - Date.now()) / 60000));
  if (minutes < 1) return 'Jetzt';
  if (minutes < 60) return `in ${minutes} Min`;
  if (minutes < 1440) return `in ${Math.round(minutes / 60)} Std.`;
  return `morgen ${timeFormatter.format(new Date(event.startsAt))}`;
}

export function NextUpCard({ event, onOpen }: NextUpCardProps) {
  const title = event.isPrivate ? 'Privater Termin' : event.title;
  return <CardActionArea className="fh-calendar-next-card" onClick={onOpen} aria-label={`${title}, ${timeFormatter.format(new Date(event.startsAt))}`}>
    <Stack spacing={1.1}>
      <Typography className="fh-calendar-eyebrow">Als Nächstes</Typography>
      <Typography component="h2" className="fh-calendar-side-title">{title}</Typography>
      <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap">
        <AccessTimeRounded fontSize="small" />
        <Typography variant="body2">{timeFormatter.format(new Date(event.startsAt))} – {timeFormatter.format(new Date(event.endsAt))}</Typography>
        {event.location && <><LocationOnRounded fontSize="small" /><Typography variant="body2" noWrap>{event.location}</Typography></>}
      </Stack>
      <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
        <Stack direction="row" spacing={-0.5}>
          {event.members.slice(0, 5).map(member => <MemberAvatar key={member.id} name={member.name} color={member.color} title={member.name} sx={{ width: 30, height: 30, fontSize: 11, border: '2px solid currentColor' }} />)}
        </Stack>
        <Chip label={countdown(event)} size="small" />
      </Stack>
    </Stack>
  </CardActionArea>;
}
