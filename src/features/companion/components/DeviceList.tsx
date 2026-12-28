import { DevicesRounded } from '@mui/icons-material';
import { Button, Skeleton, Typography } from '@mui/material';
import { useState } from 'react';
import { PanelCard } from '../../../components/molecules/PanelCard';
import { UndoToast } from '../../../components/molecules/UndoToast';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { useTimedMessage } from '../../../hooks/useTimedMessage';
import { errorMessage } from '../../../utils/errorMessage';
import { useAuthDevices, useRevokeAuthDevice } from '../hooks/useCompanion';
import type { AuthDevice } from '../types/companion';
import { DeviceRow } from './DeviceRow';

/** Verbundene Geräte der Familie. Nur für Admins einbauen, sonst lädt die Liste vergeblich. */
export function DeviceList({ limit }: { limit: number }) {
  const devices = useAuthDevices(true);
  const revoke = useRevokeAuthDevice();
  const [open, setOpen] = useState(false);
  const [error, setError] = useTimedMessage();
  const listed = (devices.data ?? []).filter(device => device.revokedAt === null || device.passkey);
  const active = listed.filter(device => device.revokedAt === null).length;
  const more = listed.length > limit;
  const remove = (device: AuthDevice) => {
    setError(null);
    revoke.mutate(device.id, { onError: cause => setError(errorMessage(cause, 'Das Gerät konnte nicht abgemeldet werden.')) });
  };
  const rows = (shown: AuthDevice[]) => (
    <div className="fh-device-rows" role="list">
      {shown.map(device => <DeviceRow key={device.id} device={device} busy={revoke.isPending} onRevoke={() => remove(device)} />)}
    </div>
  );
  return (
    <PanelCard
      title="Verbundene Geräte"
      icon={<DevicesRounded />}
      action={more ? <Button size="small" onClick={() => setOpen(true)}>Alle {listed.length}</Button> : devices.data && <span className="fh-widget-meta">{active} aktiv</span>}
    >
      {devices.isLoading && <Skeleton variant="rounded" height={120} />}
      {devices.isError && <div className="fh-all-done is-plain"><p>Die Geräte konnten nicht geladen werden.</p><Button onClick={() => void devices.refetch()}>Nochmal versuchen</Button></div>}
      {devices.data && listed.length === 0 && <Typography className="fh-widget-empty">Noch kein Gerät verbunden.</Typography>}
      {rows(listed.slice(0, limit))}
      {open && <ResponsiveDialog open eyebrow="Familie" title="Alle Geräte" onClose={() => setOpen(false)}>{rows(listed)}</ResponsiveDialog>}
      {error && <UndoToast message={error} onUndo={() => undefined} error />}
    </PanelCard>
  );
}
