import { ArrowBackRounded, DeleteOutlineRounded, EditRounded, FileUploadRounded, ImageRounded, MovieRounded } from '@mui/icons-material';
import { Alert, Box, Button, Card, CardContent, CircularProgress, IconButton, Stack, Typography } from '@mui/material';
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { memoryMediaUrl } from '../api/memoryApi';
import { useDeleteMemoryMedia, useUploadMemoryMedia } from '../hooks/useMemories';
import type { MemoryEventDetails } from '../types/memory';

interface MemoryEventDetailProps { event: MemoryEventDetails; canManage: boolean; onEdit: () => void; onDelete: () => void; }
function formatDate(value: string): string { return new Intl.DateTimeFormat('de-DE', { dateStyle: 'long' }).format(new Date(`${value}T12:00:00`)); }
function formatSize(bytes: number): string { return bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`; }

export function MemoryEventDetail({ event, canManage, onEdit, onDelete }: MemoryEventDetailProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const upload = useUploadMemoryMedia();
  const remove = useDeleteMemoryMedia();
  const [uploadError, setUploadError] = useState<string | null>(null);
  const handleFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploadError(null);
    for (const file of Array.from(files)) {
      try { await upload.mutateAsync({ eventId: event.id, file }); }
      catch (error) { setUploadError(error instanceof Error ? error.message : 'Eine Datei konnte nicht hochgeladen werden.'); }
    }
  };
  return (
    <Stack spacing={{ xs: 2.5, md: 3 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'stretch', sm: 'center' }} gap={2}>
        <Button component={Link} to="/memories" startIcon={<ArrowBackRounded />} sx={{ alignSelf: 'flex-start' }}>Alle Erinnerungen</Button>
        {canManage && <Stack direction="row" gap={1} alignSelf={{ xs: 'flex-start', sm: 'auto' }}><Button startIcon={<EditRounded />} onClick={onEdit}>Bearbeiten</Button><Button color="error" startIcon={<DeleteOutlineRounded />} onClick={onDelete}>Event löschen</Button></Stack>}
      </Stack>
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
        : <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(3, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' }, gap: { xs: 1.25, md: 2 } }}>
          {event.media.map(media => <Card key={media.id} variant="outlined" sx={{ overflow: 'hidden' }}>
            <Box sx={{ aspectRatio: '1 / 1', bgcolor: 'action.hover', position: 'relative' }}>
              {media.kind === 'IMAGE' ? <Box component="img" src={memoryMediaUrl(media.id)} alt={media.name} loading="lazy" sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : <Box component="video" src={memoryMediaUrl(media.id)} controls preload="metadata" sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
              {canManage && <IconButton aria-label={`${media.name} löschen`} size="small" color="error" onClick={() => remove.mutate(media.id)} sx={{ position: 'absolute', top: 8, right: 8, bgcolor: 'background.paper', '&:hover': { bgcolor: 'background.paper' } }}><DeleteOutlineRounded /></IconButton>}
            </Box>
            <Stack direction="row" alignItems="center" gap={0.75} px={1.25} py={1}>{media.kind === 'IMAGE' ? <ImageRounded fontSize="small" color="action" /> : <MovieRounded fontSize="small" color="action" />}<Typography variant="caption" noWrap title={media.name}>{media.name} · {formatSize(media.size)}</Typography></Stack>
          </Card>)}
        </Box>}
    </Stack>
  );
}
