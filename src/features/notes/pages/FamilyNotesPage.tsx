import { CloseRounded, FilterListRounded, PushPinOutlined } from '@mui/icons-material';
import { Alert, Box, Button, Chip, Drawer, IconButton, Stack, Typography } from '@mui/material';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuthSession } from '../../auth/hooks/useAuth';
import { useFamilyNotes } from '../hooks/useFamilyNotes';
import { useDeferredFamilyNoteDelete } from '../hooks/useDeferredFamilyNoteDelete';
import { NoteBoard, NoteBoardSkeleton } from '../components/NoteBoard';
import { NoteComposerPanel } from '../components/NoteComposerPanel';
import { NoteDeleteDialog, NoteUndoToast } from '../components/NoteDeleteDialog';
import { NoteDetailSheet } from '../components/NoteDetailSheet';
import { NoteEmptyState } from '../components/NoteEmptyState';
import { NoteFilterBar, type NoteFilter } from '../components/NoteFilterBar';
import { noteKind } from '../utils/notePresentation';
import type { FamilyNote } from '../types/familyNote';

export function FamilyNotesPage() {
  const query = useFamilyNotes();
  const session = useAuthSession();
  const [params, setParams] = useSearchParams();
  const [composerOpen, setComposerOpen] = useState(false);
  const [editing, setEditing] = useState<FamilyNote | null>(null);
  const [detail, setDetail] = useState<FamilyNote | null>(null);
  const [deleting, setDeleting] = useState<FamilyNote | null>(null);
  const [createIdea, setCreateIdea] = useState<{ title: string; icon: string } | undefined>();
  const [hiddenIds, setHiddenIds] = useState<Set<string>>(new Set());
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const notes = query.data ?? [];
  const selected: NoteFilter = params.get('art') ?? 'all';
  const selectedAuthor = params.get('von');
  const user = session.data?.user;
  const canManage = (note: FamilyNote) => user?.role === 'ADMIN' || user?.role === 'PARENT' || note.createdBy.id === user?.id;
  const visibleNotes = useMemo(() => notes.filter(note => !hiddenIds.has(note.id)), [notes, hiddenIds]);
  const filteredNotes = useMemo(
    () => visibleNotes.filter(note => {
      const matchesFilter = selected === 'all' || (selected === 'important' ? note.isImportant : note.icon === selected);
      return matchesFilter && (!selectedAuthor || note.createdBy.id === selectedAuthor);
    }),
    [visibleNotes, selected, selectedAuthor]
  );

  const restoreHidden = useCallback((id: string) => setHiddenIds(current => {
    const next = new Set(current);
    next.delete(id);
    return next;
  }), []);
  const deferredDelete = useDeferredFamilyNoteDelete(restoreHidden);
  const { error: deleteError, clearError } = deferredDelete;

  useEffect(() => {
    if (!deleteError) return undefined;
    const timeout = window.setTimeout(clearError, 8000);
    return () => window.clearTimeout(timeout);
  }, [clearError, deleteError]);

  useEffect(() => {
    if (params.get('compose') !== '1') return;
    setComposerOpen(true);
    const next = new URLSearchParams(params);
    next.delete('compose');
    setParams(next, { replace: true });
  }, [params, setParams]);

  const setFilter = (filter: NoteFilter) => {
    const next = new URLSearchParams(params);
    if (filter === 'all') next.delete('art');
    else next.set('art', filter);
    setParams(next, { replace: true });
  };
  const setAuthor = (author: string | null) => {
    const next = new URLSearchParams(params);
    if (author) next.set('von', author);
    else next.delete('von');
    setParams(next, { replace: true });
  };
  const openCreate = (idea?: { title: string; icon: string }) => {
    setEditing(null);
    setCreateIdea(idea);
    setComposerOpen(true);
  };
  const openEdit = (note: FamilyNote) => {
    setDetail(null);
    setEditing(note);
    setComposerOpen(true);
  };
  const requestDelete = (note: FamilyNote) => {
    setComposerOpen(false);
    setDetail(null);
    setDeleting(note);
  };
  const confirmDelete = () => {
    if (!deleting) return;
    setHiddenIds(current => new Set(current).add(deleting.id));
    deferredDelete.request(deleting);
    setDeleting(null);
  };
  const closeComposer = () => {
    setComposerOpen(false);
    setEditing(null);
    setCreateIdea(undefined);
  };
  const selectedLabel = selected === 'important' ? 'Wichtig' : selected === 'all' ? '' : noteKind(selected);

  return (
    <Box className="fh-notes-page">
      <Stack className="fh-notes-heading" direction="row" justifyContent="space-between" alignItems="flex-end" gap={2}>
        <Box>
          <Typography className="fh-notes-eyebrow">
            Pinnwand · {visibleNotes.length} Zettel
            {visibleNotes.some(note => note.isImportant) ? ` · ${visibleNotes.filter(note => note.isImportant).length} wichtig` : ''}
          </Typography>
          <Typography component="h1" className="fh-notes-title">
            <span className="fh-notes-title-desktop">Was soll heute <em>niemand vergessen?</em></span>
            <span className="fh-notes-title-mobile">Nicht <em>vergessen!</em></span>
          </Typography>
        </Box>
        <Button className="fh-notes-create" variant="contained" startIcon={<PushPinOutlined />} onClick={() => openCreate()}>
          <span>Zettel anpinnen</span>
        </Button>
        <IconButton className="fh-notes-heading-filter" aria-label="Filter öffnen" onClick={() => setMobileFiltersOpen(true)}>
          <FilterListRounded />
        </IconButton>
      </Stack>
      <NoteFilterBar notes={visibleNotes} selected={selected} selectedAuthor={selectedAuthor} onSelect={setFilter} onSelectAuthor={setAuthor} />
      <Box className={`fh-notes-board-area ${composerOpen ? 'is-composer-open' : ''}`}>
        <Box className="fh-notes-board-column">
          {query.isLoading && <NoteBoardSkeleton />}
          {query.isError && <Alert severity="error" action={<Button onClick={() => query.refetch()}>Nochmal</Button>}>Die Pinnwand konnte nicht geladen werden.</Alert>}
          {!query.isLoading && !query.isError && filteredNotes.length === 0 && (
            <NoteEmptyState filtered={visibleNotes.length > 0} filterLabel={selectedLabel} onCreate={openCreate} onReset={() => { setFilter('all'); setAuthor(null); }} />
          )}
          {!query.isLoading && !query.isError && filteredNotes.length > 0 && (
            <NoteBoard notes={filteredNotes} canManage={canManage} panelOpen={composerOpen} onOpen={setDetail} onEdit={openEdit} onDelete={requestDelete} />
          )}
        </Box>
        <NoteComposerPanel open={composerOpen} note={editing} defaultTitle={createIdea?.title} defaultIcon={createIdea?.icon} onClose={closeComposer} onRequestDelete={requestDelete} />
      </Box>
      <NoteDetailSheet
        note={detail}
        canManage={detail ? canManage(detail) : false}
        onClose={() => setDetail(null)}
        onEdit={() => detail && openEdit(detail)}
        onDelete={() => detail && requestDelete(detail)}
      />
      <NoteDeleteDialog note={deleting} onCancel={() => setDeleting(null)} onConfirm={confirmDelete} />
      <NoteUndoToast title={deferredDelete.pending?.title ?? null} seconds={deferredDelete.seconds} errorMessage={deferredDelete.error} onUndo={deferredDelete.undo} onPauseChange={deferredDelete.setPaused} />
      <MobileNoteFilterDrawer
        open={mobileFiltersOpen}
        selected={selected}
        notes={visibleNotes}
        onClose={() => setMobileFiltersOpen(false)}
        onSelect={filter => {
          setFilter(filter);
          setMobileFiltersOpen(false);
        }}
      />
    </Box>
  );
}

interface MobileNoteFilterDrawerProps {
  open: boolean;
  selected: NoteFilter;
  notes: FamilyNote[];
  onClose: () => void;
  onSelect: (filter: NoteFilter) => void;
}
function MobileNoteFilterDrawer({ open, selected, notes, onClose, onSelect }: MobileNoteFilterDrawerProps) {
  const important = notes.filter(note => note.isImportant).length;
  const kinds = [...new Set(notes.map(note => note.icon))];
  return (
    <Drawer anchor="bottom" open={open} onClose={onClose} className="fh-notes-mobile-filter-drawer">
      <Stack className="fh-notes-mobile-filter-content" gap={1}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="h5">Filter</Typography>
          <IconButton onClick={onClose} aria-label="Filter schließen"><CloseRounded /></IconButton>
        </Stack>
        <Stack direction="row" flexWrap="wrap" gap={1}>
          <Chip className={selected === 'all' ? 'is-selected' : ''} label={`Alle ${notes.length}`} onClick={() => onSelect('all')} />
          {important > 0 && <Chip className={`fh-note-filter-important${selected === 'important' ? ' is-selected' : ''}`} icon={<PushPinOutlined />} label={`Wichtig ${important}`} onClick={() => onSelect('important')} />}
          {kinds.map(icon => <Chip key={icon} className={selected === icon ? 'is-selected' : ''} label={`${icon} ${noteKind(icon)} ${notes.filter(note => note.icon === icon).length}`} onClick={() => onSelect(icon)} />)}
        </Stack>
      </Stack>
    </Drawer>
  );
}
