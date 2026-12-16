import { ArrowBackRounded, CollectionsRounded, LockRounded } from '@mui/icons-material';
import { Alert, Box, Button, Card, CardActionArea, CardContent, CircularProgress, Container, Stack, TextField, Typography } from '@mui/material';
import { useState, type ReactNode } from 'react';
import { useParams } from 'react-router-dom';
import { sharedMemoryAlbumMediaUrl } from '../api/memoryApi';
import { SharedGallery } from '../components/SharedGallery';
import { useMemoryAlbumEvent, useMemoryAlbumShare, useUnlockMemoryAlbumShare } from '../hooks/useMemories';
import type { MemoryAlbumShareView } from '../types/memory';

function formatDate(value: string): string { return new Intl.DateTimeFormat('de-DE', { dateStyle: 'long' }).format(new Date(`${value}T12:00:00`)); }
function Centered({ children }: { children: ReactNode }) { return <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', p: 3, bgcolor: 'background.default' }}>{children}</Box>; }

export function MemoryAlbumSharePage() {
  const { token = '' } = useParams<{ token: string }>();
  const view = useMemoryAlbumShare(token); const unlock = useUnlockMemoryAlbumShare();
  const [unlocked, setUnlocked] = useState<MemoryAlbumShareView | null>(null); const [selectedId, setSelectedId] = useState<string | null>(null); const [pin, setPin] = useState('');
  const data = unlocked ?? view.data; const events = data?.events ?? []; const selected = useMemoryAlbumEvent(token, selectedId);
  const unlockShare = () => unlock.mutate({ token, pin }, { onSuccess: payload => { setUnlocked(payload); setPin(''); } });
  if (view.isLoading) return <Centered><CircularProgress /><Typography color="text.secondary">Familienalbum wird geladen …</Typography></Centered>;
  if (view.isError || !data) return <Centered><Alert severity="error">Dieser Familienalbum-Link ist ungültig, abgelaufen oder wurde widerrufen.</Alert></Centered>;
  if (data.requiresPin && !data.events) return <Centered><Card sx={{ width: 'min(100%, 440px)' }}><CardContent><Stack spacing={2.5}><Stack direction="row" alignItems="center" gap={1}><LockRounded color="secondary" /><Typography component="h1" variant="h5">Familienalbum geschützt</Typography></Stack><Typography color="text.secondary">Für dieses Familienalbum benötigst du die PIN vom Absender.</Typography><TextField label="PIN" value={pin} onChange={event => setPin(event.target.value.replace(/[^0-9]/g, '').slice(0, 8))} inputProps={{ inputMode: 'numeric', maxLength: 8 }} autoFocus error={unlock.isError} helperText={unlock.isError ? 'Die PIN ist nicht korrekt.' : '4–8 Ziffern'} /><Button variant="contained" onClick={unlockShare} disabled={pin.length < 4 || unlock.isPending}>{unlock.isPending ? 'Prüfe PIN …' : 'Familienalbum öffnen'}</Button></Stack></CardContent></Card></Centered>;
  const mediaUrl = (id: string) => sharedMemoryAlbumMediaUrl(token, id);
  return <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', py: { xs: 3, md: 6 } }}><Container maxWidth="lg"><Stack spacing={{ xs: 2.5, md: 3.5 }}>
    <Stack direction="row" alignItems="center" gap={1}><CollectionsRounded color="secondary" /><Box><Typography variant="overline" color="text.secondary">FamilyHub · Familienalbum</Typography><Typography component="h1" variant="h3">{selected.data?.title ?? 'Eure Erinnerungen'}</Typography>{selected.data && <Typography color="text.secondary">{formatDate(selected.data.eventDate)}{selected.data.description ? ` · ${selected.data.description}` : ''}</Typography>}</Box></Stack>
    {selectedId && <Button startIcon={<ArrowBackRounded />} onClick={() => setSelectedId(null)}>Alle Alben</Button>}
    {!selectedId ? <Stack spacing={2}><Typography color="text.secondary">Wählt ein Album aus, um Fotos und Videos anzusehen.</Typography>{events.length === 0 ? <Card variant="outlined"><CardContent><Typography color="text.secondary">Noch keine Alben vorhanden.</Typography></CardContent></Card> : <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(3, minmax(0, 1fr))' }, gap: { xs: 2, md: 2.5 } }}>{events.map(event => <Card key={event.id} variant="outlined"><CardActionArea onClick={() => setSelectedId(event.id)}>{event.coverMediaId && <Box component="img" src={mediaUrl(event.coverMediaId)} alt="" loading="lazy" sx={{ width: '100%', aspectRatio: '16 / 9', objectFit: 'cover', display: 'block' }} />}<CardContent><Typography variant="h6" fontWeight={700}>{event.title}</Typography><Typography color="text.secondary" variant="body2">{formatDate(event.eventDate)}</Typography><Typography color="text.secondary" variant="body2" mt={0.5}>{event.mediaCount} {event.mediaCount === 1 ? 'Erinnerung' : 'Erinnerungen'}</Typography></CardContent></CardActionArea></Card>)}</Box>}</Stack> : selected.isLoading ? <Stack alignItems="center" py={8} gap={2}><CircularProgress /><Typography color="text.secondary">Album wird geladen …</Typography></Stack> : selected.isError || !selected.data ? <Alert severity="error">Dieses Album konnte nicht geladen werden.</Alert> : selected.data.media.length === 0 ? <Card variant="outlined"><CardContent><Typography color="text.secondary">In diesem Album sind noch keine Erinnerungen.</Typography></CardContent></Card> : <SharedGallery key={selected.data.id} title={selected.data.title} media={selected.data.media} mediaUrl={mediaUrl} />}
  </Stack></Container></Box>;
}
