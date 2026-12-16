import { LockOutlined } from '@mui/icons-material';
import { Button, Typography } from '@mui/material';
import { useState } from 'react';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { ChoiceChips } from '../../../components/molecules/ChoiceChips';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import type { FamilyMember } from '../../family/types/familyMember';
import { useMobileInvitation } from '../hooks/useCompanion';
import { PhoneCode } from './PhoneCode';

interface ConnectPhoneDialogProps {
  members: FamilyMember[];
  /** Ohne Person wird zuerst eine ausgewählt. */
  member?: FamilyMember;
  defaultId?: string;
  onClose: () => void;
}

/** Ein Handy anmelden: Person wählen, dann den Code scannen. */
export function ConnectPhoneDialog({ members, member, defaultId, onClose }: ConnectPhoneDialogProps) {
  const active = members.filter(person => person.isActive);
  const [chosen, setChosen] = useState(() => active.find(person => person.id === defaultId)?.id ?? active[0]?.id ?? '');
  const [target, setTarget] = useState(member ?? null);
  const invitation = useMobileInvitation(target?.id ?? null);

  if (target) {
    return <ResponsiveDialog open width={500} eyebrow="Familie" title={`${target.name} verbinden`} onClose={onClose}><PhoneCode name={target.name} invitation={invitation} onDone={onClose} /></ResponsiveDialog>;
  }
  return (
    <ResponsiveDialog
      open
      width={600}
      eyebrow="Familie"
      title="Handy verbinden"
      onClose={onClose}
      onSubmit={() => setTarget(active.find(person => person.id === chosen) ?? null)}
      actions={<><Button onClick={onClose}>Abbrechen</Button><Button type="submit" variant="contained" disabled={!chosen}>Code anzeigen</Button></>}
    >
      <Typography color="text.secondary" fontWeight={600}>Welches Profil soll sich auf dem Handy öffnen?</Typography>
      <ChoiceChips
        className="fh-phone-people"
        label="Profil"
        variant="tile"
        value={chosen}
        onChange={setChosen}
        options={active.map(person => ({ value: person.id, label: person.name, icon: <MemberAvatar name={person.name} color={person.color} /> }))}
      />
      <p className="fh-form-hint"><LockOutlined /> Der Code gilt nur einmal und läuft nach zehn Minuten ab.</p>
    </ResponsiveDialog>
  );
}
