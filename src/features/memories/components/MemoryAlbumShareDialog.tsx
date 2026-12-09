import { ContentCopyRounded, DeleteOutlineRounded, LinkRounded, LockRounded } from '@mui/icons-material';
import { Alert, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, InputLabel, MenuItem, Select, Stack, TextField, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { useCreateMemoryAlbumShare, useMemoryAlbumShares, useRevokeMemoryAlbumShare } from '../hooks/useMemories';
import type { MemoryAlbumShareCreated } from '../types/memory';

interface MemoryAlbumShareDialogProps { open: boolean; onClose: () => void; }
function expiryLabel(value: string | null): string { return value ? `Gültig bis ${new Intl.DateTimeFormat('de-DE', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))}` : 'Unbegrenzt'; }

export function MemoryAlbumShareDialog({ open, onClose }: MemoryAlbumShareDialogProps) {
  const shares = useMemoryAlbumShares(open);
  const create = useCreateMemoryAlbumShare();
  const revoke = useRevokeMemoryAlbumShare();
  const [expiresIn, setExpiresIn] = useState('never');
  const [pin, setPin] = useState('');
  const [created, setCreated] = useState<MemoryAlbumShareCreated | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (!open) { setCreated(null); setPin(''); setCopied(false); setError(null); } }, [open]);
  const submit = () => { setError(null); create.mutate({ expiresIn, pin }, { onSuccess: share => { setCreated(share); setPin(''); }, onError: mutationError => setError(mutationError.message) }); };
  const copy = async () => { if (!created) return; try { await navigator.clipboard.writeText(created.url); setCopied(true); window.setTimeout(() => setCopied(false), 1800); } catch { setError('Der Link konnte nicht automatisch kopiert werden.'); } };
  const revokeShare = (id: string) => { if (!window.confirm('Diesen Familienalbum-Link wirklich widerrufen?')) return; revoke.mutate(id, { onError: mutationError => setError(mutationError.message) }); };
  return <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" aria-labelledby="album-share-title">
    <DialogTitle id="album-share-title" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><LinkRounded color="secondary" />Ein Link für alle Alben</DialogTitle>
    <DialogContent dividers><Stack spacing={2.5}>
      <Typography color="text.secondary">Dieser Link zeigt alle aktuellen und zukünftigen Erinnerungs-Events. Deine Eltern brauchen damit nur einen Link.</Typography>
      {created && <Alert severity="success" icon={<LinkRounded />} action={<Button size="small" onClick={copy} startIcon={<ContentCopyRounded />}>{copied ? 'Kopiert' : 'Kopieren'}</Button>}><TextField fullWidth size="small" value={created.url} inputProps={{ readOnly: true, 'aria-label': 'Neuer Familienalbum-Link' }} sx={{ mt: 1 }} /></Alert>}
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}><FormControl fullWidth size="small"><InputLabel id="album-share-expiry">Gültigkeit</InputLabel><Select labelId="album-share-expiry" value={expiresIn} label="Gültigkeit" onChange={event => setExpiresIn(event.target.value)}><MenuItem value="7d">7 Tage</MenuItem><MenuItem value="30d">30 Tage</MenuItem><MenuItem value="never">Unbegrenzt</MenuItem></Select></FormControl><TextField fullWidth size="small" label="PIN (optional)" value={pin} onChange={event => setPin(event.target.value.replace(/[^0-9]/g, '').slice(0, 8))} inputProps={{ inputMode: 'numeric', maxLength: 8 }} helperText="4–8 Ziffern schützen den Link." /></Stack>
      {error && <Alert severity="error">{error}</Alert>}
      <Button variant="contained" onClick={submit} disabled={create.isPending || (pin !== '' && pin.length < 4)} startIcon={<LinkRounded />}>{create.isPending ? 'Link wird erstellt …' : 'Neuen Familienalbum-Link erstellen'}</Button>
      <Stack spacing={1}><Typography variant="subtitle2">Verwaltete Familienalbum-Links</Typography>{shares.isLoading && <Typography color="text.secondary">Links werden geladen …</Typography>}{shares.data?.length === 0 && <Typography color="text.secondary">Noch kein zentraler Link vorhanden.</Typography>}{shares.data?.map(share => <Stack key={share.id} direction="row" alignItems="center" gap={1} sx={{ p: 1.25, border: 1, borderColor: 'divider', borderRadius: 1.5 }}><Stack flex={1} minWidth={0}><Stack direction="row" gap={0.75} flexWrap="wrap"><Chip size="small" label={share.active ? 'Aktiv' : share.revokedAt ? 'Widerrufen' : 'Abgelaufen'} color={share.active ? 'success' : 'default'} variant="outlined" />{share.hasPin && <Chip size="small" icon={<LockRounded />} label="PIN" variant="outlined" />}</Stack><Typography variant="caption" color="text.secondary">{share.revokedAt ? 'Widerrufen' : expiryLabel(share.expiresAt)}</Typography></Stack>{share.active && <Button color="error" size="small" onClick={() => revokeShare(share.id)} disabled={revoke.isPending} startIcon={<DeleteOutlineRounded />}>Widerrufen</Button>}</Stack>)}</Stack>
      <Typography variant="caption" color="text.secondary">Aus Sicherheitsgründen wird der vollständige Link nur direkt nach dem Erstellen angezeigt.</Typography>
    </Stack></DialogContent><DialogActions><Button onClick={onClose}>Schließen</Button></DialogActions>
  </Dialog>;
}
