import { LaptopRounded, LogoutRounded, SmartphoneRounded, TabletMacRounded } from '@mui/icons-material';
import { Button } from '@mui/material';
import { useState } from 'react';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { relativeMoment } from '../../../utils/dates';
import type { AuthDevice } from '../types/companion';

function DeviceIcon({ label }: { label: string }) {
  if (/adresse|tablet|^ipad/i.test(label)) return <TabletMacRounded />;
  if (/windows|mac|browser|laptop|pc/i.test(label)) return <LaptopRounded />;
  return <SmartphoneRounded />;
}

interface DeviceRowProps {
  device: AuthDevice;
  busy: boolean;
  onRevoke: () => void;
}

/** Ein angemeldetes Gerät. Abmelden fragt in der Zeile nach und gilt dann sofort. */
export function DeviceRow({ device, busy, onRevoke }: DeviceRowProps) {
  const [asking, setAsking] = useState(false);
  /** Abgemeldet, aber der Finger öffnet noch. */
  const signedOut = device.revokedAt !== null;
  const action = signedOut ? 'Entfernen' : 'Abmelden';
  const seen = device.current ? 'jetzt gerade' : signedOut ? 'abgemeldet, öffnet mit Finger' : relativeMoment(device.lastSeenAt);
  return (
    <div className="fh-device-row" role="listitem">
      <span className="fh-device-icon" aria-hidden="true"><DeviceIcon label={device.label} /><MemberAvatar name={device.profile.name} color={device.profile.color} /></span>
      <p>
        <strong>{asking ? `Wirklich ${action.toLowerCase()}?` : device.label}</strong>
        <small>{asking ? device.label : [device.profile.name, device.startKey ? 'ohne PIN' : device.browser, seen].filter(Boolean).join(' · ')}</small>
      </p>
      {device.current && <span className="fh-device-here">Dieses Gerät</span>}
      {!device.current && !asking && (
        <Button className="fh-device-out" variant="outlined" startIcon={<LogoutRounded />} aria-label={`${device.label} von ${device.profile.name} ${action.toLowerCase()}`} onClick={() => setAsking(true)}><span>{action}</span></Button>
      )}
      {asking && <>
        <Button autoFocus disabled={busy} onClick={() => setAsking(false)}>Behalten</Button>
        <Button color="error" variant="contained" disabled={busy} onClick={onRevoke}>{action}</Button>
      </>}
    </div>
  );
}
