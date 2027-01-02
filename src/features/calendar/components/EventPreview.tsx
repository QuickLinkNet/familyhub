import { CloseRounded, DeleteOutlineRounded, EditRounded, LockRounded, PlaceRounded, ContentCopyRounded } from '@mui/icons-material';
import { Box, Button, Chip, DialogActions, DialogContent, DialogTitle, Drawer, IconButton, Popover, Stack, Typography, useMediaQuery, useTheme } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { RepeatRemoval } from '../../../components/molecules/RepeatRemoval';
import type { CalendarEvent } from '../types/calendar';
import { fullDayFormatter, timeFormatter } from '../utils/calendarDates';
import { allDayLabel } from '../utils/eventTiming';
import { isMaskedEvent } from '../utils/privateEvent';

interface EventPreviewProps {
  event: CalendarEvent | null;
  canManage: boolean;
  onClose: () => void;
  onEdit: () => void;
  onDuplicate: () => void;
  /** `true`: Nur dieser Tag einer Serie fällt aus. */
  onDelete: (onlyThisDay: boolean) => void;
}

function dateLabel(event: CalendarEvent) {
  if (event.allDay) return [fullDayFormatter.format(new Date(event.startsAt)), event.dayPart && allDayLabel(event)].filter(Boolean).join(' · ');
  return `${fullDayFormatter.format(new Date(event.startsAt))} · ${timeFormatter.format(new Date(event.startsAt))}–${timeFormatter.format(new Date(event.endsAt))}`;
}

export function EventPreview({ event, canManage, onClose, onEdit, onDuplicate, onDelete }: EventPreviewProps) {
  const theme = useTheme();
  const mobile = useMediaQuery(theme.breakpoints.down('sm'));
  const titleRef = useRef<HTMLHeadingElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const [asking, setAsking] = useState(false);
  useEffect(() => {
    setAsking(false);
    if (!event) {
      triggerRef.current = null;
      return;
    }
    triggerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    titleRef.current?.focus();
  }, [event]);
  if (!event) return null;
  const readOnly = event.editable === false || event.source === 'EXTERNAL' || event.source === 'GOOGLE' || event.source === 'BIRTHDAY';
  const masked = isMaskedEvent(event);
  const title = event.title;
  const content = (
    <>
      <DialogTitle id="calendar-preview-title" className="fh-calendar-preview-title">
        <Box><Typography className="fh-calendar-eyebrow">{event.calendar.name}</Typography><Typography component="h2" id="calendar-preview-heading" ref={titleRef} tabIndex={-1} className="fh-calendar-side-title">{title}</Typography></Box>
        <IconButton aria-label="Vorschau schließen" onClick={onClose}><CloseRounded /></IconButton>
      </DialogTitle>
      <DialogContent dividers>
        <Stack spacing={1.5}>
          <Typography>{dateLabel(event)}</Typography>
          {event.location && !masked && <Stack direction="row" gap={1} alignItems="center"><PlaceRounded fontSize="small" color="action" /><Typography>{event.location}</Typography></Stack>}
          {event.isPrivate && <Stack direction="row" gap={1} alignItems="center"><LockRounded fontSize="small" color="action" /><Typography>{masked ? `Privat: Details sieht nur ${event.createdBy?.name ?? 'die anlegende Person'}.` : 'Privater Termin – nur du siehst die Details'}</Typography></Stack>}
          {event.isSurprise && event.editable && <Typography>🎁 Überraschung: Kinder und der Wandbildschirm sehen nur „Überraschung“.</Typography>}
          {!masked && event.description && <Typography color="text.secondary" whiteSpace="pre-wrap">{event.description}</Typography>}
          <Stack direction="row" gap={0.75} flexWrap="wrap">{event.members.map(member => <Chip key={member.id} avatar={<MemberAvatar name={member.name} color={member.color} />} label={member.name} />)}</Stack>
          {readOnly && !masked && <Typography color="text.secondary">Dieser Kalender ist schreibgeschützt.</Typography>}
        </Stack>
      </DialogContent>
      {canManage && !readOnly && !masked && (
        <DialogActions sx={{ justifyContent: 'space-between' }}>
          {asking
            ? <RepeatRemoval allLabel="Alle Termine" onKeep={() => setAsking(false)} onDay={() => onDelete(true)} onAll={() => onDelete(false)} />
            : <>
              <Button color="error" startIcon={<DeleteOutlineRounded />} onClick={() => (event.recurrence ? setAsking(true) : onDelete(false))}>Löschen</Button>
              <Stack direction="row" gap={1}><Button startIcon={<ContentCopyRounded />} onClick={onDuplicate}>Duplizieren</Button><Button variant="contained" startIcon={<EditRounded />} onClick={onEdit}>Bearbeiten</Button></Stack>
            </>}
        </DialogActions>
      )}
    </>
  );
  const handleClose = () => {
    const trigger = triggerRef.current;
    onClose();
    requestAnimationFrame(() => trigger?.focus());
  };
  const anchor = triggerRef.current ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
  return mobile
    ? <Drawer anchor="bottom" open onClose={handleClose} PaperProps={{ className: 'fh-calendar-preview-sheet', role: 'dialog', 'aria-labelledby': 'calendar-preview-title' }}>{content}</Drawer>
    : <Popover open anchorEl={anchor} onClose={handleClose} anchorOrigin={{ vertical: 'center', horizontal: 'right' }} transformOrigin={{ vertical: 'center', horizontal: 'left' }} slotProps={{ paper: { className: 'fh-calendar-preview-popover', role: 'dialog', 'aria-labelledby': 'calendar-preview-title' } }}>{content}</Popover>;
}
