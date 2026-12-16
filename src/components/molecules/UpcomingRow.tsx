import { GroupRounded } from '@mui/icons-material';
import { Box, ButtonBase } from '@mui/material';
import { daysBetween, localDate } from '../../utils/dates';
import { DateTile } from '../atoms/DateTile';
import { MemberAvatar } from '../atoms/MemberAvatar';

interface UpcomingRowProps {
  date: string;
  title: string;
  note?: string;
  person?: { name?: string | null; color?: string | null } | null;
  onOpen?: () => void;
}

/** Kommendes mit Datumskachel. Ab einer Woche steht der Monat statt des Wochentags. */
export function UpcomingRow({ date, title, note, person, onOpen }: UpcomingRowProps) {
  const content = (
    <>
      <DateTile date={date} showMonth={daysBetween(localDate(), date) > 7} />
      <span><strong>{title}</strong>{note && <small>{note}</small>}</span>
      {person ? <MemberAvatar name={person.name ?? '?'} color={person.color} title={person.name ?? undefined} /> : <GroupRounded aria-label="Alle" />}
    </>
  );
  return onOpen ? <ButtonBase className="fh-upcoming" onClick={onOpen}>{content}</ButtonBase> : <Box className="fh-upcoming">{content}</Box>;
}
