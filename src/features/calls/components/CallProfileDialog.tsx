import { Button, TextField } from '@mui/material';
import { useState } from 'react';
import { FormField } from '../../../components/molecules/FormField';
import { PhotoField } from '../../../components/molecules/PhotoField';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { usePhotoDraft } from '../../../hooks/usePhotoDraft';
import { errorMessage } from '../../../utils/errorMessage';
import { callPhotoUrl } from '../api/callsApi';
import { useSaveCallProfile } from '../hooks/useCallPeople';
import type { CallPerson } from '../types/call';

/** Das Bild ist beim Anrufen nie größer als ein Handy breit. */
const photoSide = 900;

/** Bild einer Person und wie die Kinder sie nennen. */
export function CallProfileDialog({ person, onClose }: { person: CallPerson; onClose: () => void }) {
  const photo = usePhotoDraft(callPhotoUrl(person), photoSide);
  const [callName, setCallName] = useState(person.callName ?? '');
  const save = useSaveCallProfile();
  const submit = () => save.mutate({ person, callName, photo: photo.blob ?? (photo.removed ? null : undefined) }, { onSuccess: onClose });
  return (
    <ResponsiveDialog
      open
      width={460}
      eyebrow="Anrufen"
      title={person.name}
      className="fh-call-profile"
      error={save.isError ? errorMessage(save.error, 'Das hat nicht geklappt. Versuch es bitte noch einmal.') : null}
      onClose={onClose}
      onSubmit={submit}
      actions={<><Button disabled={save.isPending} onClick={onClose}>Abbrechen</Button><Button variant="contained" type="submit" disabled={save.isPending || photo.busy}>{save.isPending ? 'Wird gespeichert …' : 'Speichern'}</Button></>}
    >
      <FormField label="Bild" optional><PhotoField photo={photo} alt={`Bild von ${person.name}`} /></FormField>
      {!person.isChild && (
        <FormField label="So sagen die Kinder" optional htmlFor="call-name">
          <TextField id="call-name" fullWidth autoComplete="off" placeholder="Mama" value={callName} onChange={event => setCallName(event.target.value)} slotProps={{ htmlInput: { maxLength: 20 } }} />
        </FormField>
      )}
    </ResponsiveDialog>
  );
}
