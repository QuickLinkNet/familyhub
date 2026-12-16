import { NotificationsActiveRounded } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { WidgetCard } from '../../../components/molecules/WidgetCard';
import { apiAssetUrl } from '../../../services/apiClient';
import { FamilyWidget } from '../../dashboard/components/widgets/FamilyWidget';
import { GoalWidget } from '../../dashboard/components/widgets/GoalWidget';
import { SchoolWidget } from '../../dashboard/components/widgets/SchoolWidget';
import type { FamilyMember } from '../../family/types/familyMember';
import { StickyNote } from '../../notes/components/StickyNote';
import { useFamilyNotes } from '../../notes/hooks/useFamilyNotes';
import type { WallCardId } from '../../preferences/types/profilePreferences';
import { ReminderList } from '../../reminders/components/ReminderList';
import type { ReminderBoard } from '../../reminders/types/reminder';
import type { WallSlide } from '../components/WallRotator';
import type { WallPresentation } from '../types/wallPresentation';
import { useRotatingWallPhoto } from './useWallPresentation';

interface WallSlidesInput {
  now: Date;
  cards: readonly WallCardId[];
  members: FamilyMember[];
  presentation?: WallPresentation;
  /** Fehlt während der Ruhezeit. */
  reminders?: ReminderBoard;
}

/** Karten, die sich im Wandmodus den Platz unten rechts teilen. */
export function useWallSlides({ now, cards, members, presentation, reminders }: WallSlidesInput): WallSlide[] {
  const notes = useFamilyNotes();
  const photo = useRotatingWallPhoto(presentation?.photos ?? []);
  const navigate = useNavigate();
  const latest = [...(notes.data ?? [])].sort((a, b) => Number(b.isImportant) - Number(a.isImportant) || b.createdAt.localeCompare(a.createdAt)).slice(0, 2);
  const slides = cards.flatMap((card): WallSlide[] => {
    switch (card) {
      case 'NOTES': return latest.map(note => ({ id: note.id, label: 'Zettel', content: <StickyNote note={note} onOpen={() => navigate('/notes')} /> }));
      case 'GOALS': return [{ id: card, label: 'Familienziel', content: <GoalWidget /> }];
      case 'SCHOOL': return [{ id: card, label: 'Schule', content: <SchoolWidget now={now} members={members} personId="" /> }];
      case 'FAMILY': return [{ id: card, label: 'Familie', content: <FamilyWidget members={members} /> }];
      case 'REMINDERS': return reminders?.items.length ? [{ id: card, label: 'Heute wichtig', content: <WidgetCard title="Heute wichtig" icon={<NotificationsActiveRounded />}><ReminderList items={reminders.items} compact limit={2} /></WidgetCard> }] : [];
      default: return [];
    }
  });
  if (photo) slides.push({ id: 'PHOTO', label: 'Foto', content: <img className="fh-wall-photo" src={apiAssetUrl(`/wall-photos/${photo.id}`)} alt="" /> });
  return slides;
}
