import { DeleteOutlineRounded, ImageRounded, MovieRounded, StarRounded } from '@mui/icons-material';
import { Box, Card, Chip, IconButton, Stack, Typography } from '@mui/material';
import type { KeyboardEvent } from 'react';
import { memoryMediaUrl } from '../api/memoryApi';
import type { MemoryMedia } from '../types/memory';

interface MemoryMediaTileProps {
  media: MemoryMedia;
  isCover: boolean;
  canManage: boolean;
  onOpen: (mediaId: string) => void;
  onDelete: (mediaId: string) => void;
  onSetCover: (mediaId: string | null) => void;
  mediaUrl?: (mediaId: string) => string;
}

function formatSize(bytes: number): string {
  return bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function MemoryMediaTile({ media, isCover, canManage, onOpen, onDelete, onSetCover, mediaUrl = memoryMediaUrl }: MemoryMediaTileProps) {
  const open = () => onOpen(media.id);
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); }
  };
  return (
    <Card variant="outlined" sx={{ overflow: 'hidden' }}>
      <Box
        role="button"
        tabIndex={0}
        aria-label={`${media.name} öffnen`}
        onClick={open}
        onKeyDown={handleKeyDown}
        sx={{ aspectRatio: '1 / 1', bgcolor: 'action.hover', position: 'relative', cursor: 'pointer', '&:focus-visible': { outline: '2px solid', outlineColor: 'secondary.main', outlineOffset: '-2px' } }}
      >
        {media.kind === 'IMAGE'
          ? <Box component="img" src={mediaUrl(media.id)} alt={media.name} loading="lazy" sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          : <Box component="video" src={mediaUrl(media.id)} muted preload="metadata" aria-label={media.name} sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
        <Stack direction="row" gap={0.75} sx={{ position: 'absolute', top: 8, left: 8, right: 8, justifyContent: 'space-between', pointerEvents: 'none' }}>
          {isCover && <Chip size="small" icon={<StarRounded />} label="Titelbild" sx={{ bgcolor: 'background.paper' }} />}
          {canManage && <Stack direction="row" gap={0.5} sx={{ pointerEvents: 'auto', ml: 'auto' }}>
            {media.kind === 'IMAGE' && <IconButton size="small" aria-label={isCover ? 'Titelbild entfernen' : 'Als Titelbild festlegen'} onClick={event => { event.stopPropagation(); onSetCover(isCover ? null : media.id); }} sx={{ bgcolor: 'background.paper', '&:hover': { bgcolor: 'background.paper' } }}><StarRounded color={isCover ? 'secondary' : 'action'} /></IconButton>}
            <IconButton size="small" color="error" aria-label={`${media.name} löschen`} onClick={event => { event.stopPropagation(); onDelete(media.id); }} sx={{ bgcolor: 'background.paper', '&:hover': { bgcolor: 'background.paper' } }}><DeleteOutlineRounded /></IconButton>
          </Stack>}
        </Stack>
      </Box>
      <Stack direction="row" alignItems="center" gap={0.75} px={1.25} py={1}>
        {media.kind === 'IMAGE' ? <ImageRounded fontSize="small" color="action" /> : <MovieRounded fontSize="small" color="action" />}
        <Typography variant="caption" noWrap title={media.name}>{media.name} · {formatSize(media.size)}</Typography>
      </Stack>
    </Card>
  );
}
