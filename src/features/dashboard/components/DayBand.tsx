import { GroupRounded } from '@mui/icons-material';
import { Avatar, Box, ButtonBase } from '@mui/material';
import type { CSSProperties } from 'react';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { resolveMemberColor } from '../../../theme/memberPalette';
import { useElementWidth } from '../../../hooks/useElementWidth';
import type { CalendarEvent } from '../../calendar/types/calendar';
import { eventPhase, eventTime, eventTimeRange } from '../../calendar/utils/eventTiming';
import { bandLanes, bandRange, labelHours, type BandPerson } from '../utils/dayBand';

interface DayBandProps {
  events: CalendarEvent[];
  people: BandPerson[];
  now: Date;
  dayStart: Date;
  onOpen: (event: CalendarEvent) => void;
}

const timeLabelWidth = 85;

/** Tagesband: je Person eine Spur mit ihren Terminen und der Jetzt-Linie. */
export function DayBand({ events, people, now, dayStart, onOpen }: DayBandProps) {
  const { ref, width } = useElementWidth<HTMLDivElement>();
  const { start, end } = bandRange(events, dayStart);
  const hourWidth = Math.max(20, width / (end - start));
  const position = (hour: number) => `${((hour - start) / (end - start)) * 100}%`;
  const nowHour = now.getHours() + now.getMinutes() / 60;
  const showNow = nowHour >= start && nowHour <= end;
  return (
    <Box className="fh-day-band">
      <Box ref={ref} className="fh-day-band-scale" aria-hidden="true">
        {Array.from({ length: end - start + 1 }, (_, index) => start + index).filter(hour => !showNow || Math.abs(hour - nowHour) > 0.75).map(hour => <span key={hour} style={{ left: position(hour) }}>{hour}</span>)}
        {showNow && <strong style={{ left: position(nowHour) }}>Jetzt {eventTime(now.toISOString())}</strong>}
      </Box>
      {bandLanes(events, people, dayStart, now, hourWidth).map(({ person, items, rows }) => (
        <Box key={person?.id ?? 'all'} className="fh-day-lane">
          <span className="fh-day-person">{person ? <MemberAvatar name={person.name} color={person.color} /> : <Avatar><GroupRounded /></Avatar>}{person?.name ?? 'Alle'}</span>
          <Box className="fh-day-track" style={{ '--rows': rows, '--hours': end - start, '--lane-color': person ? resolveMemberColor(person) : 'var(--fh-primary)' } as CSSProperties}>
            {items.map(({ event, start: from, end: to, row }) => (
              <ButtonBase
                key={event.id}
                className={`fh-day-chip is-${eventPhase(event, now)}`}
                style={{ left: position(from), width: `${((Math.min(to, end) - from) / (end - start)) * 100}%`, '--row': row } as CSSProperties}
                aria-label={`${event.title}, ${eventTimeRange(event)}`}
                title={`${event.title} · ${eventTimeRange(event)}`}
                onClick={() => onOpen(event)}
              >
                <span>{event.title}</span>{(to - from) * hourWidth > labelHours(event.title, hourWidth) * hourWidth + timeLabelWidth && <small>{eventTime(event.startsAt)}–{eventTime(event.endsAt)}</small>}
              </ButtonBase>
            ))}
          </Box>
        </Box>
      ))}
      {showNow && <span className="fh-day-now" aria-hidden="true"><i style={{ left: position(nowHour) }} /></span>}
    </Box>
  );
}
