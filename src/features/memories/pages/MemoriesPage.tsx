import { AddRounded, CollectionsRounded, LinkRounded } from '@mui/icons-material';
import { Alert, Box, Button, CircularProgress, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { EmptyStateCard } from '../../../components/molecules/EmptyStateCard';
import { PageHeader } from '../../../components/molecules/PageHeader';
import { useAuthSession } from '../../auth/hooks/useAuth';
import { MemoryEventCard } from '../components/MemoryEventCard';
import { MemoryEventDetail } from '../components/MemoryEventDetail';
import { MemoryEventDialog } from '../components/MemoryEventDialog';
import { MemoryAlbumShareDialog } from '../components/MemoryAlbumShareDialog';
import { MemoryShareDialog } from '../components/MemoryShareDialog';
import { useCreateMemoryEvent, useDeleteMemoryEvent, useMemoryEvent, useMemoryEvents, useUpdateMemoryEvent } from '../hooks/useMemories';
import type { MemoryEvent, MemoryEventInput } from '../types/memory';

export function MemoriesPage() {
  const { eventId } = useParams<{ eventId?: string }>();
  const navigate = useNavigate();
  const session = useAuthSession();
  const events = useMemoryEvents();
  const detail = useMemoryEvent(eventId);
  const create = useCreateMemoryEvent(); const update = useUpdateMemoryEvent(); const remove = useDeleteMemoryEvent();
  const [dialogOpen, setDialogOpen] = useState(false); const [shareOpen, setShareOpen] = useState(false); const [albumShareOpen, setAlbumShareOpen] = useState(false); const [editing, setEditing] = useState<MemoryEvent | null>(null); const [error, setError] = useState<string | null>(null);
  const canManage = session.data?.user?.role === 'ADMIN' || session.data?.user?.role === 'PARENT';
  const submit = (input: MemoryEventInput) => {
    setError(null);
    if (editing) update.mutate({ id: editing.id, event: input }, { onSuccess: () => { setDialogOpen(false); setEditing(null); }, onError: error => setError(error.message) });
    else create.mutate(input, { onSuccess: () => setDialogOpen(false), onError: error => setError(error.message) });
  };
  const openCreate = () => { setEditing(null); setError(null); setDialogOpen(true); };
  const openEdit = () => { if (detail.data) { setEditing(detail.data); setError(null); setDialogOpen(true); } };
  const deleteEvent = () => { if (!eventId || !window.confirm('Dieses Erinnerungs-Event wirklich löschen?')) return; remove.mutate(eventId, { onSuccess: () => navigate('/memories'), onError: error => setError(error.message) }); };
  if (eventId) {
    if (detail.isLoading) return <Stack alignItems="center" py={8} gap={2}><CircularProgress /><Typography>Erinnerungen werden geladen …</Typography></Stack>;
    if (detail.isError || !detail.data) return <Alert severity="error">Das Erinnerungs-Event konnte nicht geladen werden.</Alert>;
    return <><MemoryEventDetail event={detail.data} canManage={canManage} onEdit={openEdit} onDelete={deleteEvent} onShare={() => setShareOpen(true)} /><MemoryEventDialog open={dialogOpen} event={editing} pending={update.isPending} onClose={() => setDialogOpen(false)} onSubmit={submit} /><MemoryShareDialog open={shareOpen} eventId={detail.data.id} eventTitle={detail.data.title} onClose={() => setShareOpen(false)} />{error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}</>;
  }
  if (events.isLoading) return <Stack alignItems="center" py={8} gap={2}><CircularProgress /><Typography>Familienalbum wird geladen …</Typography></Stack>;
  if (events.isError) return <Alert severity="error">Das Familienalbum konnte nicht geladen werden. Bitte versuche es gleich noch einmal.</Alert>;
  const items = events.data ?? [];
  return <Stack spacing={{ xs: 2.5, md: 3.5 }}>
    <PageHeader title="Familienalbum" description="Eure wichtigen Momente – nach Events sortiert und schnell wiedergefunden." actions={canManage ? <Stack direction={{ xs: 'column', sm: 'row' }} gap={1}><Button variant="outlined" startIcon={<LinkRounded />} onClick={() => setAlbumShareOpen(true)}>Ein Link für alle Alben</Button><Button variant="contained" startIcon={<AddRounded />} onClick={openCreate}>Event anlegen</Button></Stack> : undefined} />
    {error && <Alert severity="error">{error}</Alert>}
    {items.length === 0 ? <EmptyStateCard icon={<CollectionsRounded color="secondary" sx={{ fontSize: 60 }} />} title="Noch keine Erinnerungs-Events" description="Legt ein Event an und sammelt dort Fotos und Videos von Urlauben, Geburtstagen und besonderen Tagen." action={canManage ? <Button variant="contained" onClick={openCreate} sx={{ mt: 2 }}>Erstes Event anlegen</Button> : undefined} /> : <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', xl: 'repeat(3, minmax(0, 1fr))' }, gap: { xs: 2, md: 2.5 }, alignItems: 'stretch' }}>{items.map(event => <MemoryEventCard key={event.id} event={event} />)}</Box>}
    <MemoryEventDialog open={dialogOpen} event={editing} pending={create.isPending || update.isPending} onClose={() => setDialogOpen(false)} onSubmit={submit} />
    <MemoryAlbumShareDialog open={albumShareOpen} onClose={() => setAlbumShareOpen(false)} events={items} />
  </Stack>;
}
