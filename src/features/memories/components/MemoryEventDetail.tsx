import { ArrowBackRounded, FileUploadRounded, ImageRounded, LinkRounded } from '@mui/icons-material';
import { Alert, Box, Button, Card, CardContent, CircularProgress, Stack, Typography } from '@mui/material';
import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { memoryMediaUrl } from '../api/memoryApi';
import { useDeleteMemoryMedia, useSetMemoryEventCover, useUploadMemoryMedia } from '../hooks/useMemories';
import type { MemoryEventDetails } from '../types/memory';
import { MemoryLightbox } from './MemoryLightbox';
import { MemoryMediaFilters, type MemoryMediaFilter } from './MemoryMediaFilters';
import { MemoryMediaTile } from './MemoryMediaTile';

interface MemoryEventDetailProps { event: MemoryEventDetails; canManage: boolean; onEdit: () => void; onDelete: () => void; onShare: () => void; }

function formatDate(value: string): string { return new Intl.DateTimeFormat('de-DE', { dateStyle: 'long' }).format(new Date(`${value}T12:00:00`)); }

export function MemoryEventDetail({ event, canManage, onEdit, onDelete, onShare }: MemoryEventDetailProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const upload = useUploadMemoryMedia();
  const remove = useDeleteMemoryMedia();
  const setCover = useSetMemoryEventCover();
  const [filter, setFilter] = useState<MemoryMediaFilter>('ALL');
  const [lightboxMediaId, setLightboxMediaId] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [coverError, setCoverError] = useState<string | null>(null);
  const cover = event.media.find(media => media.id === event.coverMediaId && media.kind === 'IMAGE');
  const filteredMedia = useMemo(() => filter === 'ALL' ? event.media : event.media.filter(media => media.kind === filter), [event.media, filter]);
  const counts = useMemo(() => ({ all: event.media.length, images: event.media.filter(media => media.kind === 'IMAGE').length, videos: event.media.filter(media => media.kind === 'VIDEO').length }), [event.media]);

  const handleFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploadError(null);
    for (const file of Array.from(files)) {
      try { await upload.mutateAsync({ eventId: event.id, file }); }
      catch (error) { setUploadError(error instanceof Error ? error.message : 'Eine Datei konnte nicht hochgeladen werden.'); }
    }
  };
  const handleDeleteMedia = (mediaId: string) => {
    if (!window.confirm('Diese Erinnerung wirklich löschen?')) return;
    remove.mutate(mediaId, { onSuccess: () => { if (lightboxMediaId === mediaId) setLightboxMediaId(null); } });
  };
  const handleSetCover = (mediaId: string | null) => {
    setCoverError(null);
    setCover.mutate({ id: event.id, mediaId }, { onError: error => setCoverError(error.message) });
  };

  return (
    <Stack spacing={{ xs: 2.5, md: 3 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'stretch', sm: 'center' }} gap={2}>
        <Button component={Link} to="/memories" startIcon={<ArrowBackRounded />} sx={{ alignSelf: 'flex-start' }}>Alle Erinnerungen</Button>
        {canManage && <Stack direction="row" gap={1} alignSelf={{ xs: 'flex-start', sm: 'auto' }}><Button onClick={onShare} startIcon={<LinkRounded />}>Album freigeben</Button><Button onClick={onEdit}>Bearbeiten</Button><Button color="error" onClick={onDelete}>Event löschen</Button></Stack>}
      </Stack>
      {cover && <Box component="img" src={memoryMediaUrl(cover.id)} alt={`Titelbild für ${event.title}`} sx={{ width: '100%', aspectRatio: { xs: '4 / 3', md: '16 / 7' }, objectFit: 'cover', borderRadius: 2, display: 'block' }} />}
      <Box><Typography component="h1" variant="h3" sx={{ fontSize: { xs: '2.15rem', md: '3.1rem' } }}>{event.title}</Typography><Typography color="text.secondary" mt={0.5}>{formatDate(event.eventDate)}{event.description ? ` · ${event.description}` : ''}</Typography></Box>
      <Card variant="outlined"><CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ xs: 'stretch', sm: 'center' }} justifyContent="space-between" gap={2}>
          <Stack direction="row" alignItems="center" gap={1.5}><FileUploadRounded color="secondary" /><Box><Typography fontWeight={700}>Erinnerungen hinzufügen</Typography><Typography variant="body2" color="text.secondary">Fotos und Videos bleiben im Original erhalten.</Typography></Box></Stack>
          <Button component="label" variant="contained" startIcon={upload.isPending ? <CircularProgress size={18} color="inherit" /> : <FileUploadRounded />} disabled={upload.isPending}>Dateien auswählen<input ref={inputRef} hidden type="file" accept="image/*,video/*" multiple capture="environment" onChange={input => { void handleFiles(input.target.files); input.target.value = ''; }} /></Button>
        </Stack>
        {uploadError && <Alert severity="error" sx={{ mt: 2 }}>{uploadError}</Alert>}
      </CardContent></Card>
      {event.media.length === 0
        ? <Card variant="outlined"><CardContent sx={{ py: 7, textAlign: 'center' }}><ImageRounded color="disabled" sx={{ fontSize: 56 }} /><Typography variant="h6" mt={1}>Noch keine Erinnerungen</Typography><Typography color="text.secondary">Fügt die ersten Fotos oder Videos von diesem Event hinzu.</Typography></CardContent></Card>
        : <>
          <MemoryMediaFilters value={filter} counts={counts} onChange={setFilter} />
          {filteredMedia.length === 0
            ? <Card variant="outlined"><CardContent sx={{ py: 5, textAlign: 'center' }}><Typography color="text.secondary">In dieser Ansicht gibt es noch keine Medien.</Typography></CardContent></Card>
            : <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(3, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' }, gap: { xs: 1.25, md: 2 } }}>
              {filteredMedia.map(media => <MemoryMediaTile key={media.id} media={media} isCover={media.id === event.coverMediaId} canManage={canManage} onOpen={setLightboxMediaId} onDelete={handleDeleteMedia} onSetCover={handleSetCover} />)}
            </Box>}
          {coverError && <Alert severity="error">{coverError}</Alert>}
          <MemoryLightbox open={lightboxMediaId !== null} media={filteredMedia} initialMediaId={lightboxMediaId} onClose={() => setLightboxMediaId(null)} />
        </>}
    </Stack>
  );
}
