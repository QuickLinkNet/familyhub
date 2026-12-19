import { DeleteOutlineRounded, InfoOutlined } from '@mui/icons-material';
import { Button, TextField } from '@mui/material';
import { useState } from 'react';
import { ChoiceChips } from '../../../components/molecules/ChoiceChips';
import { ColorPicker } from '../../../components/molecules/ColorPicker';
import { FormField } from '../../../components/molecules/FormField';
import { SwitchRow } from '../../../components/molecules/SwitchRow';
import { ResponsiveDialog } from '../../../components/organisms/ResponsiveDialog';
import { paletteAccent } from '../../../theme/paletteAccent';
import { localDate } from '../../../utils/dates';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { familyRoleLabels } from '../constants/familyOptions';
import { memberFormColors, useMemberForm } from '../hooks/useMemberForm';
import type { FamilyMember } from '../types/familyMember';
import { assignableRoles, lastAdminNotice } from '../utils/memberRules';
import { FigurePreview } from './FigurePreview';
import { SecretField } from './SecretField';

interface MemberFormProps {
  members: FamilyMember[];
  /** Ohne Person wird eine neue angelegt. */
  member: FamilyMember | null;
  onClose: () => void;
  onSaved?: (id: string) => void;
  /** Fehlen beim eigenen Profil: Niemand pausiert oder entfernt sich selbst. */
  onPause?: (member: FamilyMember) => void;
  onRemove?: (member: FamilyMember) => void;
}

export function MemberForm({ members, member, onClose, onSaved, onPause, onRemove }: MemberFormProps) {
  const roles = assignableRoles(useCurrentUser().user?.role, members);
  const form = useMemberForm({ members, member, onPause, onSaved: id => { onSaved?.(id); onClose(); } });
  const [leaving, setLeaving] = useState(false);
  const { draft, set, problems } = form;
  const close = () => (form.dirty && !leaving ? setLeaving(true) : onClose());

  return (
    <ResponsiveDialog
      open
      width={600}
      eyebrow="Familie"
      title={member ? `${member.name} bearbeiten` : 'Neue Person'}
      error={form.error}
      onClose={close}
      onSubmit={() => void form.save()}
      actions={leaving ? <>
        <strong className="is-start">Änderungen verwerfen?</strong>
        <Button autoFocus onClick={() => setLeaving(false)}>Weiter bearbeiten</Button>
        <Button variant="contained" color="error" onClick={onClose}>Verwerfen</Button>
      </> : <>
        {member && onRemove && !form.lastAdmin && <Button className="is-start" color="error" startIcon={<DeleteOutlineRounded />} onClick={() => onRemove(member)}>Entfernen</Button>}
        <Button disabled={form.pending} onClick={close}>Abbrechen</Button>
        <Button variant="contained" type="submit" disabled={form.pending}>{form.pending ? 'Wird gespeichert …' : member ? 'Speichern' : 'Hinzufügen'}</Button>
      </>}
    >
      <div className="fh-member-form-top">
        <FigurePreview name={draft.name} color={draft.color} role={draft.role} />
        <div>
          <FormField label="Name" htmlFor="member-name">
            <TextField id="member-name" fullWidth autoFocus={!member} autoComplete="off" value={draft.name} error={Boolean(problems.name)} helperText={problems.name} onChange={event => set({ name: event.target.value })} slotProps={{ htmlInput: { maxLength: 80 } }} />
          </FormField>
          <FormField label="Rolle">
            <ChoiceChips label="Rolle" value={draft.role} onChange={role => set({ role, secret: '' })} options={roles.map(role => ({ value: role, label: familyRoleLabels[role], disabled: form.lastAdmin && role !== 'ADMIN' }))} />
          </FormField>
        </div>
      </div>
      {form.lastAdmin && <p className="fh-form-hint"><InfoOutlined /> {lastAdminNotice}</p>}
      <FormField label={`Farbe · ${paletteAccent(draft.color).label}`}><ColorPicker label="Farbe" colors={memberFormColors} value={draft.color} taken={form.taken} onChange={color => set({ color })} /></FormField>
      <div className="fh-form-pair">
        <FormField label="Geburtstag" optional htmlFor="member-birthday">
          <TextField id="member-birthday" fullWidth type="date" value={draft.birthDate} error={Boolean(problems.birthDate)} helperText={problems.birthDate} onChange={event => set({ birthDate: event.target.value })} slotProps={{ htmlInput: { max: localDate() } }} />
        </FormField>
        <SecretField isChild={form.isChild} editing={Boolean(member)} required={!form.isChild && (!member || member.role === 'CHILD')} value={draft.secret} error={problems.secret} onChange={secret => set({ secret })} />
      </div>
      {member && onPause && !form.lastAdmin && <SwitchRow title="Profil aktiv" note="Aus: keine Anmeldung, Daten bleiben erhalten." checked={draft.isActive} onChange={isActive => set({ isActive })} />}
    </ResponsiveDialog>
  );
}
