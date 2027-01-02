import { UndoToast } from '../../../components/molecules/UndoToast';
import type { FamilyMember } from '../../family/types/familyMember';
import { EventDialog } from './EventDialog';
import { EventPreview } from './EventPreview';
import type { CalendarEvent, FamilyCalendar } from '../types/calendar';
import { isMaskedEvent } from '../utils/privateEvent';

interface CalendarOverlaysProps {
  createDate: Date | null;
  selectedEvent: CalendarEvent | null;
  prefillEvent: CalendarEvent | null;
  previewEvent: CalendarEvent | null;
  canManage: boolean;
  calendars: FamilyCalendar[];
  members: FamilyMember[];
  currentUserId: string | null;
  deleteMessage: string | null;
  deleteSeconds: number;
  deleteError: string | null;
  onDeletePending: (event: CalendarEvent) => void;
  onUndoDelete: () => void;
  onClose: () => void;
  onEditPreview: () => void;
  onDuplicatePreview: () => void;
  onDeletePreview: (onlyThisDay: boolean) => void;
}

export function CalendarOverlays(props: CalendarOverlaysProps) {
  const { createDate, selectedEvent, prefillEvent, previewEvent, canManage, calendars, members, currentUserId, deleteMessage, deleteSeconds, deleteError, onDeletePending, onUndoDelete, onClose, onEditPreview, onDuplicatePreview, onDeletePreview } = props;
  return <>
    {(createDate !== null || (selectedEvent !== null && !isMaskedEvent(selectedEvent))) && canManage && <EventDialog event={selectedEvent} initialDate={createDate ?? new Date()} prefillEvent={prefillEvent} calendars={calendars.filter(calendar => calendar.writable)} members={members} currentUserId={currentUserId} onDeletePending={onDeletePending} onClose={onClose} />}
    <EventPreview event={previewEvent} canManage={canManage} onClose={onClose} onEdit={onEditPreview} onDuplicate={onDuplicatePreview} onDelete={onDeletePreview} />
    <UndoToast message={deleteMessage} seconds={deleteSeconds} onUndo={onUndoDelete} />
    <UndoToast message={deleteError} seconds={0} onUndo={() => undefined} error />
  </>;
}
