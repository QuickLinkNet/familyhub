import { ArrowBackIosNewRounded, ArrowForwardIosRounded, CloseRounded, ImageRounded, MovieRounded } from '@mui/icons-material';
import { Box, Dialog, DialogContent, IconButton, Stack, Typography } from '@mui/material';
import { useEffect, useRef, useState, type TouchEvent } from 'react';
import { memoryMediaUrl } from '../api/memoryApi';
import type { MemoryMedia } from '../types/memory';

interface MemoryLightboxProps {
  open: boolean;
  media: MemoryMedia[];
  initialMediaId: string | null;
  onClose: () => void;
  mediaUrl?: (mediaId: string) => string;
}

export function MemoryLightbox({ open, media, initialMediaId, onClose, mediaUrl = memoryMediaUrl }: MemoryLightboxProps) {
  const [activeId, setActiveId] = useState(initialMediaId);
  const touchStart = useRef<number | null>(null);
  const activeIndex = Math.max(0, media.findIndex(item => item.id === activeId));
  const active = media[activeIndex];

  useEffect(() => {
    if (open) setActiveId(initialMediaId ?? media[0]?.id ?? null);
  }, [initialMediaId, media, open]);

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') setActiveId(media[(activeIndex - 1 + media.length) % media.length]?.id ?? null);
      if (event.key === 'ArrowRight') setActiveId(media[(activeIndex + 1) % media.length]?.id ?? null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, media, open]);

  if (!active) return null;
  const move = (offset: number) => setActiveId(media[(activeIndex + offset + media.length) % media.length]?.id ?? null);
  const handleTouchStart = (event: TouchEvent) => { touchStart.current = event.changedTouches[0]?.clientX ?? null; };
  const handleTouchEnd = (event: TouchEvent) => {
    if (touchStart.current === null) return;
    const delta = (event.changedTouches[0]?.clientX ?? 0) - touchStart.current;
    touchStart.current = null;
    if (Math.abs(delta) > 48) move(delta > 0 ? -1 : 1);
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="lg" aria-labelledby="memory-lightbox-title">
      <DialogContent sx={{ p: { xs: 1.5, sm: 2.5 }, bgcolor: 'background.default' }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1} mb={1.5}>
          <Stack direction="row" alignItems="center" gap={1} minWidth={0}>
            {active.kind === 'IMAGE' ? <ImageRounded color="secondary" /> : <MovieRounded color="secondary" />}
            <Typography id="memory-lightbox-title" noWrap fontWeight={700}>{active.name}</Typography>
            <Typography variant="body2" color="text.secondary" whiteSpace="nowrap">{activeIndex + 1} / {media.length}</Typography>
          </Stack>
          <IconButton aria-label="Slideshow schließen" onClick={onClose}><CloseRounded /></IconButton>
        </Stack>
        <Box position="relative" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
          <Box sx={{ minHeight: { xs: 240, sm: 420 }, maxHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'common.black', borderRadius: 1, overflow: 'hidden' }}>
            {active.kind === 'IMAGE'
              ? <Box component="img" src={mediaUrl(active.id)} alt={active.name} sx={{ maxWidth: '100%', maxHeight: '70vh', objectFit: 'contain', display: 'block' }} />
              : <Box component="video" src={mediaUrl(active.id)} controls autoPlay={false} preload="metadata" sx={{ maxWidth: '100%', maxHeight: '70vh', width: '100%' }} />}
          </Box>
          {media.length > 1 && <>
            <IconButton aria-label="Vorherige Erinnerung" onClick={() => move(-1)} sx={{ position: 'absolute', left: { xs: 4, sm: 12 }, top: '50%', transform: 'translateY(-50%)', bgcolor: 'background.paper', '&:hover': { bgcolor: 'background.paper' } }}><ArrowBackIosNewRounded /></IconButton>
            <IconButton aria-label="Nächste Erinnerung" onClick={() => move(1)} sx={{ position: 'absolute', right: { xs: 4, sm: 12 }, top: '50%', transform: 'translateY(-50%)', bgcolor: 'background.paper', '&:hover': { bgcolor: 'background.paper' } }}><ArrowForwardIosRounded /></IconButton>
          </>}
        </Box>
        {media.length > 1 && <Stack direction="row" gap={1} mt={1.5} sx={{ overflowX: 'auto', pb: 0.5 }}>
          {media.map(item => <Box component="button" type="button" key={item.id} aria-label={`${item.name} anzeigen`} onClick={() => setActiveId(item.id)} sx={{ flex: '0 0 auto', width: { xs: 64, sm: 76 }, height: { xs: 64, sm: 76 }, p: 0, border: item.id === active.id ? 2 : 1, borderColor: item.id === active.id ? 'secondary.main' : 'divider', borderRadius: 1, overflow: 'hidden', bgcolor: 'action.hover', cursor: 'pointer' }}>
            {item.kind === 'IMAGE' ? <Box component="img" src={mediaUrl(item.id)} alt="" loading="lazy" sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : <Stack alignItems="center" justifyContent="center" height="100%"><MovieRounded color="action" /></Stack>}
          </Box>)}
        </Stack>}
      </DialogContent>
    </Dialog>
  );
}
