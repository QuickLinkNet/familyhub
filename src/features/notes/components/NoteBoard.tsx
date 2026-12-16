import { Box, Skeleton, useMediaQuery, useTheme } from '@mui/material';
import type { FamilyNote } from '../types/familyNote';
import { StickyNote } from './StickyNote';

interface NoteBoardProps {
  notes: FamilyNote[];
  canManage: (note: FamilyNote) => boolean;
  panelOpen: boolean;
  onOpen: (note: FamilyNote) => void;
  onEdit: (note: FamilyNote) => void;
  onDelete: (note: FamilyNote) => void;
}

export function NoteBoard({ notes, canManage, panelOpen, onOpen, onEdit, onDelete }: NoteBoardProps) {
  const mobile = useMediaQuery(useTheme().breakpoints.down('sm'));
  return (
    <Box
      className={`fh-note-board ${panelOpen ? 'is-panel-open' : ''}`}
      role="list"
      aria-label="Pinnwand-Zettel"
    >
      {notes.map(note => (
        <Box key={note.id} role="listitem">
          <StickyNote
            note={note}
            canManage={canManage(note)}
            variant={mobile ? 'compact' : 'regular'}
            onOpen={mobile ? () => onOpen(note) : undefined}
            onEdit={() => onEdit(note)}
            onDelete={() => onDelete(note)}
          />
        </Box>
      ))}
    </Box>
  );
}

export function NoteBoardSkeleton() {
  return (
    <Box className="fh-note-board" aria-label="Pinnwand wird geladen">
      {[0, 1, 2, 3, 4].map(index => (
        <Box key={index} className="fh-note-skeleton">
          <Skeleton variant="rounded" width={32} height={32} />
          <Skeleton variant="text" width="64%" />
          <Skeleton variant="text" width="88%" />
          <Skeleton variant="text" width="75%" />
          <Skeleton variant="text" width="50%" />
        </Box>
      ))}
    </Box>
  );
}
