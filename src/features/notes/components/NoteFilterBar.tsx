import { FilterListRounded } from '@mui/icons-material';
import { AvatarGroup, Box, Chip, IconButton, Stack, Tooltip } from '@mui/material';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { noteIcons } from '../constants/noteOptions';
import { noteKind } from '../utils/notePresentation';
import type { FamilyNote } from '../types/familyNote';

export type NoteFilter = 'all' | 'important' | string;

interface NoteFilterBarProps {
  notes: FamilyNote[];
  selected: NoteFilter;
  selectedAuthor: string | null;
  onSelect: (filter: NoteFilter) => void;
  onSelectAuthor: (authorId: string | null) => void;
  onMobileFilter?: () => void;
}

export function NoteFilterBar({ notes, selected, selectedAuthor, onSelect, onSelectAuthor, onMobileFilter }: NoteFilterBarProps) {
  const important = notes.filter(note => note.isImportant).length;
  const kinds = noteIcons
    .map(icon => ({ icon, count: notes.filter(note => note.icon === icon).length }))
    .filter(item => item.count > 0);
  const authors = Array.from(new Map(notes.map(note => [note.createdBy.id, note.createdBy])).values());

  return (
    <Stack className="fh-notes-filter-bar" direction="row" alignItems="center" gap={1.5}>
      <Box className="fh-notes-filter-scroll" role="radiogroup" aria-label="Zettel filtern">
        <Chip className={selected === 'all' ? 'is-selected' : ''} label={`Alle ${notes.length}`} aria-pressed={selected === 'all'} onClick={() => onSelect('all')} />
        {important > 0 && (
          <Chip className={selected === 'important' ? 'is-selected' : ''} label={`📌 Wichtig ${important}`} aria-pressed={selected === 'important'} onClick={() => onSelect('important')} />
        )}
        {kinds.map(({ icon, count }) => (
          <Chip
            key={icon}
            className={selected === icon ? 'is-selected' : ''}
            label={`${icon} ${noteKind(icon)} ${count}`}
            aria-pressed={selected === icon}
            onClick={() => onSelect(icon)}
          />
        ))}
      </Box>
      <Stack className="fh-notes-authors" direction="row" alignItems="center" gap={1}>
        <Box component="span" className="fh-notes-authors-label">Von</Box>
        <AvatarGroup max={6} className="fh-notes-author-group">
          {authors.map(author => (
            <Tooltip key={author.id} title={author.name}>
              <Box
                component="button"
                className={selectedAuthor === author.id ? 'is-selected' : ''}
                aria-label={`Von ${author.name} filtern`}
                aria-pressed={selectedAuthor === author.id}
                onClick={() => onSelectAuthor(selectedAuthor === author.id ? null : author.id)}
              >
                <MemberAvatar name={author.name} color={author.color} />
              </Box>
            </Tooltip>
          ))}
        </AvatarGroup>
      </Stack>
      {onMobileFilter && (
        <IconButton className="fh-notes-mobile-filter" aria-label="Filter öffnen" onClick={onMobileFilter}>
          <FilterListRounded />
        </IconButton>
      )}
    </Stack>
  );
}
