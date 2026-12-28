import { useState, type FormEvent } from 'react';
import { AccessTimeRounded, ErrorOutlineRounded, KeyOutlined, PhoneIphoneRounded } from '@mui/icons-material';
import { Button, InputAdornment, TextField } from '@mui/material';
import { DoorTitle } from '../../../components/atoms/DoorTitle';
import { FormField } from '../../../components/molecules/FormField';
import type { InvitationPreview } from '../types/companion';
import { suggestedDeviceLabel } from '../../../utils/deviceLabel';
import { KeyPicture } from './KeyPicture';

interface JoinKeyProps {
  profile: InvitationPreview['profile'];
  minutes: number | null;
  /** Ohne verlässliche Uhr steht keine Frist da. */
  expiresSoon: boolean;
  pending: boolean;
  error: string | null;
  onJoin: (deviceLabel: string) => void;
}

/** „Hallo Miriam!“: Gerätenamen bestätigen, verbinden. */
export function JoinKey({ profile, minutes, expiresSoon, pending, error, onJoin }: JoinKeyProps) {
  const [label, setLabel] = useState(suggestedDeviceLabel);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (label.trim() && !pending) onJoin(label.trim());
  };
  const time = minutes !== null ? `Gilt noch ${minutes} ${minutes === 1 ? 'Minute' : 'Minuten'} und nur einmal` : expiresSoon ? 'Gilt noch kurz und nur einmal' : 'Gilt nur einmal';
  return (
    <form noValidate onSubmit={submit}>
      <KeyPicture person={profile} />
      <DoorTitle accent={`${profile.name}!`}>Hallo</DoorTitle>
      <p className="fh-door-lead">Hier ist dein Schlüssel. Danach öffnet dieses Gerät FamilyHub direkt mit deinem Profil.</p>
      <FormField label="Name dieses Geräts" htmlFor="join-device">
        <TextField
          id="join-device"
          fullWidth
          autoComplete="off"
          value={label}
          helperText="So erkennt ihr es später in der Geräteliste."
          onChange={event => setLabel(event.target.value)}
          slotProps={{ htmlInput: { maxLength: 60 }, input: { startAdornment: <InputAdornment position="start"><PhoneIphoneRounded /></InputAdornment> } }}
        />
      </FormField>
      {error && <p className="fh-door-note is-error" role="alert"><ErrorOutlineRounded /><span>{error}</span></p>}
      <Button className="fh-door-cta" type="submit" variant="contained" disabled={!label.trim() || pending} startIcon={!pending && <KeyOutlined />}>{pending ? 'Wird verbunden …' : 'Dieses Gerät verbinden'}</Button>
      <p className="fh-door-time"><AccessTimeRounded />{time}</p>
    </form>
  );
}
