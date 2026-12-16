import { PushPinRounded } from '@mui/icons-material';
import { Box, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { WidgetCard } from '../../../../components/molecules/WidgetCard';
import { StickyNote } from '../../../notes/components/StickyNote';
import { useFamilyNotes } from '../../../notes/hooks/useFamilyNotes';

export function NotesWidget() {
  const notes = useFamilyNotes();
  const navigate = useNavigate();
  const latest = [...(notes.data ?? [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 2);
  return (
    <WidgetCard title="Pinnwand" icon={<PushPinRounded />} link={{ to: '/notes?compose=1', label: 'Neuer Zettel' }} query={notes}>
      {latest.length === 0 && <Typography className="fh-widget-empty">Noch Platz für euren ersten Zettel.</Typography>}
      <Box className="fh-note-pair">{latest.map(note => <StickyNote key={note.id} note={note} variant="compact" onOpen={() => navigate('/notes')} />)}</Box>
    </WidgetCard>
  );
}
