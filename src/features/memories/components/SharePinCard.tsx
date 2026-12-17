import { useEffect, useRef, type FormEvent } from 'react';
import { Button } from '@mui/material';
import { DoorTitle } from '../../../components/atoms/DoorTitle';
import { FormField } from '../../../components/molecules/FormField';
import { SecretInput } from '../../../components/molecules/SecretInput';
import { DoorCard } from '../../../components/templates/DoorPage';
import type { SharePin } from '../hooks/useSharePin';
import { LetterPicture } from './LetterPicture';

interface SharePinCardProps {
  pin: SharePin;
  /** Mehrere Alben statt eines. */
  many?: boolean;
}

/** „Post für dich!“: Vor der richtigen PIN steht hier nichts über das Album. */
export function SharePinCard({ pin, many = false }: SharePinCardProps) {
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (pin.error) input.current?.select(); }, [pin.error]);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (pin.ready) pin.submit();
  };
  return (
    <DoorCard guest noIndex>
      <LetterPicture />
      <DoorTitle accent="für dich!">Post</DoorTitle>
      <p className="fh-door-lead">{many ? 'Jemand teilt Fotoalben mit dir.' : 'Jemand teilt ein Fotoalbum mit dir.'} Die PIN hast du vom Absender bekommen.</p>
      <form className="fh-door-pin" noValidate onSubmit={submit}>
        <FormField label="PIN" htmlFor="share-pin">
          <SecretInput
            id="share-pin"
            kind="PIN"
            autoFocus
            inputRef={input}
            value={pin.pin}
            error={Boolean(pin.error)}
            helperText={pin.error ?? '4 bis 8 Ziffern'}
            onChange={event => pin.change(event.target.value)}
            inputProps={{ maxLength: 8, inputMode: 'numeric' }}
          />
        </FormField>
        <Button className="fh-door-cta" type="submit" variant="contained" disabled={!pin.ready}>{pin.pending ? 'PIN wird geprüft …' : many ? 'Alben öffnen' : 'Album öffnen'}</Button>
      </form>
    </DoorCard>
  );
}
