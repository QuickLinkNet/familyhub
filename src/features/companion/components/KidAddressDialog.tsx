import { KeyRounded, LockOutlined } from '@mui/icons-material';
import { Button, Skeleton } from '@mui/material';
import { useState } from 'react';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { firstName } from '../../../utils/callName';
import { errorMessage } from '../../../utils/errorMessage';
import type { FamilyMember } from '../../family/types/familyMember';
import { useKidAddress } from '../hooks/useKidAddress';
import { KidAddressCard } from './KidAddressCard';

/** „Ohne PIN“: die eigene Adresse eines Kindes für Tablets mit Kindersicherung. */
export function KidAddressDialog({ member, onClose }: { member: FamilyMember; onClose: () => void }) {
  const name = firstName(member.name);
  const { address, create, remove } = useKidAddress(member.id);
  const [asking, setAsking] = useState(false);
  const url = address.data?.url ?? null;
  const problem = address.error ?? create.error ?? remove.error;
  const actions = url === null
    ? <><Button onClick={onClose}>Abbrechen</Button><Button variant="contained" startIcon={<KeyRounded />} disabled={!address.data || create.isPending} onClick={() => create.mutate()}>{create.isPending ? 'Moment …' : 'Adresse anlegen'}</Button></>
    : asking
      ? <><Button autoFocus disabled={remove.isPending} onClick={() => setAsking(false)}>Behalten</Button><Button color="error" variant="contained" disabled={remove.isPending} onClick={() => remove.mutate(undefined, { onSuccess: () => setAsking(false) })}>Wirklich abschalten</Button></>
      : <><Button color="error" onClick={() => setAsking(true)}>Abschalten</Button><Button variant="contained" onClick={onClose}>Fertig</Button></>;
  return (
    <ResponsiveDialog open width={540} eyebrow="Familie" title={`${name} ohne PIN`} onClose={onClose} error={problem ? errorMessage(problem, 'Das hat nicht geklappt.') : null} actions={actions}>
      {address.isPending && <Skeleton variant="rounded" height={120} aria-label="Adresse wird geladen" />}
      {url !== null && <KidAddressCard url={url} usedAt={address.data?.usedAt ?? null} />}
      {address.data && url === null && <p className="fh-kid-address-lead">{name} bekommt eine eigene Adresse. Sie öffnet FamilyHub sofort im richtigen Profil, auch wenn das Tablet jede Anmeldung vergisst.</p>}
      <ol className="fh-source-steps">
        <li>Adresse {url === null ? 'anlegen und ' : ''}kopieren.</li>
        <li>In der Kindersicherung als erlaubte Seite eintragen, statt der bisherigen.</li>
        <li>Auf dem Tablet antippen, und {name} ist drin.</li>
      </ol>
      <p className="fh-form-hint"><LockOutlined aria-hidden="true" /> Wer die Adresse kennt, kommt in dieses Profil. Sie gilt, bis du sie abschaltest.</p>
    </ResponsiveDialog>
  );
}
