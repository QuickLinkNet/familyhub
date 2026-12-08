import { CollectionsRounded, LockRounded } from '@mui/icons-material';
import { Alert, Box, Button, Card, CardContent, CircularProgress, Container, Stack, TextField, Typography } from '@mui/material';
import { useMemo, useState, type ReactNode } from 'react';
import { useParams } from 'react-router-dom';
import { sharedMemoryMediaUrl } from '../api/memoryApi';
import { MemoryLightbox } from '../components/MemoryLightbox';
import { MemoryMediaFilters, type MemoryMediaFilter } from '../components/MemoryMediaFilters';
import { MemoryMediaTile } from '../components/MemoryMediaTile';
import { useMemoryShare, useUnlockMemoryShare } from '../hooks/useMemories';
import type { MemoryShareView } from '../types/memory';

function formatDate(value: string): string { return new Intl.DateTimeFormat('de-DE', { dateStyle: 'long' }).format(new Date(`${value}T12:00:00`)); }

export function MemorySharePage() {
  const { token = '' } = useParams<{ token: string }>();
  const view = useMemoryShare(token);
  const unlock = useUnlockMemoryShare();
  const [unlocked, setUnlocked] = useState<MemoryShareView | null>(null);
  const [pin, setPin] = useState('');
  const [filter, setFilter] = useState<MemoryMediaFilter>('ALL');
  const [lightboxId, setLightboxId] = useState<string | null>(null);
  const data = unlocked ?? view.data;
  const event = data?.event;
  const filteredMedia = useMemo(() => {
    if (!event) return [];
    return filter === 'ALL' ? event.media : event.media.filter(media => media.kind === filter);
  }, [event, filter]);
  const counts = useMemo(() => ({ all: event?.media.length ?? 0, images: event?.media.filter(media => media.kind === 'IMAGE').length ?? 0, videos: event?.media.filter(media => media.kind === 'VIDEO').length ?? 0 }), [event]);
  const unlockShare = () => unlock.mutate({ token, pin }, { onSuccess: payload => { setUnlocked(payload); setPin(''); } });

  if (view.isLoading) return <Centered><CircularProgress /><Typography color="text.secondary">Freigabe wird geladen …</Typography></Centered>;
  if (view.isError || !data) return <Centered><Alert severity="error">Dieser Freigabelink ist ungültig, abgelaufen oder wurde widerrufen.</Alert></Centered>;
  if (data.requiresPin && !event) return <Centered><Card sx={{ width: 'min(100%, 440px)' }}><CardContent><Stack spacing={2.5}><Stack direction="row" alignItems="center" gap={1}><LockRounded color="secondary" /><Typography component="h1" variant="h5">Album geschützt</Typography></Stack><Typography color="text.secondary">Für dieses Familienalbum benötigst du die PIN vom Absender.</Typography><TextField label="PIN" value={pin} onChange={event => setPin(event.target.value.replace(/[^0-9]/g, '').slice(0, 8))} inputProps={{ inputMode: 'numeric', maxLength: 8 }} autoFocus error={unlock.isError} helperText={unlock.isError ? (unlock.error instanceof Error ? unlock.error.message : 'Die PIN ist nicht korrekt.') : '4–8 Ziffern'} /><Button variant="contained" onClick={unlockShare} disabled={pin.length < 4 || unlock.isPending}>{unlock.isPending ? 'Prüfe PIN …' : 'Album öffnen'}</Button></Stack></CardContent></Card></Centered>;
  if (!event) return <Centered><Alert severity="error">Das Album konnte nicht geladen werden.</Alert></Centered>;
  const mediaUrl = (id: string) => sharedMemoryMediaUrl(token, id);
  return <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', py: { xs: 3, md: 6 } }}><Container maxWidth="lg"><Stack spacing={{ xs: 2.5, md: 3.5 }}><Stack direction="row" alignItems="center" gap={1}><CollectionsRounded color="secondary" /><Box><Typography variant="overline" color="text.secondary">FamilyHub · Albumfreigabe</Typography><Typography component="h1" variant="h3" sx={{ fontSize: { xs: '2.1rem', md: '3.1rem' } }}>{event.title}</Typography><Typography color="text.secondary">{formatDate(event.eventDate)}{event.description ? ` · ${event.description}` : ''}</Typography></Box></Stack>{event.coverMediaId && <Box component="img" src={mediaUrl(event.coverMediaId)} alt={`Titelbild für ${event.title}`} sx={{ width: '100%', aspectRatio: { xs: '4 / 3', md: '16 / 7' }, objectFit: 'cover', borderRadius: 2, display: 'block' }} />}{event.media.length === 0 ? <Card variant="outlined"><CardContent sx={{ py: 7, textAlign: 'center' }}><Typography color="text.secondary">In diesem Album sind noch keine Erinnerungen.</Typography></CardContent></Card> : <><MemoryMediaFilters value={filter} counts={counts} onChange={setFilter} /><Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(3, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' }, gap: { xs: 1.25, md: 2 } }}>{filteredMedia.map(media => <MemoryMediaTile key={media.id} media={media} isCover={media.id === event.coverMediaId} canManage={false} onOpen={setLightboxId} onDelete={() => undefined} onSetCover={() => undefined} mediaUrl={mediaUrl} />)}</Box><MemoryLightbox open={lightboxId !== null} media={filteredMedia} initialMediaId={lightboxId} onClose={() => setLightboxId(null)} mediaUrl={mediaUrl} /></>}</Stack></Container></Box>;
}

function Centered({ children }: { children: ReactNode }) { return <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', p: 3, bgcolor: 'background.default' }}>{children}</Box>; }
