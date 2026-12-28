import { FingerprintRounded } from '@mui/icons-material';
import { PanelCard } from '../../../components/molecules/PanelCard';
import { SwitchRow } from '../../../components/molecules/SwitchRow';
import { ThisDeviceNote } from '../../preferences/components/ThisDeviceNote';
import { passkeyMessage, useAddPasskey, usePasskeys, usePasskeySupport, usePhone, useRemovePasskey } from '../hooks/usePasskeys';
import { readDoorMemory } from '../utils/doorMemory';

/** Fingerabdruck für die Haustür ein- und ausschalten. Nur am Handy, denn nur dort gibt es die Tür. */
export function FrontDoorCard() {
  const phone = usePhone();
  const supported = usePasskeySupport();
  const passkeys = usePasskeys(phone && supported === true);
  const add = useAddPasskey();
  const remove = useRemovePasskey();
  if (!phone || !supported) return null;
  const own = passkeys.data?.find(passkey => passkey.id === readDoorMemory().passkeyId);
  const error = add.error ?? remove.error;
  const change = (on: boolean) => {
    add.reset();
    remove.reset();
    if (on) add.mutate();
    else if (own) remove.mutate(own.id);
  };
  return (
    <PanelCard title="Haustür" icon={<FingerprintRounded />} action={<ThisDeviceNote />}>
      <SwitchRow
        title="Mit Finger öffnen"
        note="Statt Passwort beim Anmelden. Dein Fingerabdruck bleibt auf dem Handy."
        checked={own !== undefined}
        disabled={!passkeys.data || add.isPending || remove.isPending}
        onChange={change}
      />
      {error && <p className="fh-field-error" role="alert">{passkeyMessage(error).replace('Tippe noch einmal auf die Tür.', 'Versuch es noch einmal.')}</p>}
    </PanelCard>
  );
}
