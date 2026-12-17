import { DeleteOutlineRounded } from '@mui/icons-material';
import { IconButton, TextField } from '@mui/material';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { ChoiceChips } from '../../../components/molecules/ChoiceChips';
import { ColorPicker } from '../../../components/molecules/ColorPicker';
import { FormField } from '../../../components/molecules/FormField';
import { SecretInput } from '../../../components/molecules/SecretInput';
import { memberColors } from '../../../theme/memberPalette';
import { familyRoleLabels } from '../../family/constants/familyOptions';
import type { SetupDraft } from '../hooks/useSetupDraft';
import type { SetupRole } from '../types/setup';
import type { MemberDraft } from '../types/setupDraft';

const roles: SetupRole[] = ['ADMIN', 'PARENT', 'CHILD'];

/** Die gerade geöffnete Person. Die erste bleibt immer Admin. */
export function SetupMemberForm({ draft, member }: { draft: SetupDraft; member: MemberDraft }) {
  const first = draft.isFirst(member);
  const child = member.role === 'CHILD';
  const kind = child ? 'PIN' : 'Passwort';
  const errors = draft.errorsOf(member);
  const label = member.name.trim() || 'Neue Person';
  const set = (change: Partial<MemberDraft>) => draft.update(member.id, change);
  const changeRole = (role: SetupRole) => set({ role, ...((role === 'CHILD') !== child ? { secret: '' } : {}) });

  return (
    <div className="fh-setup-member">
      <header>
        <MemberAvatar name={member.name.trim()} color={member.color} />
        <strong>{label}</strong>
        {!first && <IconButton aria-label={`${label} entfernen`} onClick={() => draft.remove(member)}><DeleteOutlineRounded /></IconButton>}
      </header>
      <div className="fh-form-pair">
        <FormField label="Name" htmlFor="setup-member-name">
          <TextField
            id="setup-member-name"
            fullWidth
            autoComplete="off"
            value={member.name}
            error={Boolean(errors.name)}
            helperText={errors.name}
            onChange={event => set({ name: event.target.value })}
            onBlur={() => { if (member.name) draft.check(`${member.id}.name`); }}
            slotProps={{ htmlInput: { maxLength: 80 } }}
          />
        </FormField>
        <FormField label="Rolle">
          <ChoiceChips className="fh-segment fh-setup-role" label="Rolle" value={member.role} onChange={changeRole} options={roles.map(role => ({ value: role, label: familyRoleLabels[role], disabled: first && role !== 'ADMIN' }))} />
          {first && <small>Die erste Person verwaltet FamilyHub.</small>}
        </FormField>
      </div>
      <div className="fh-form-pair">
        <FormField label={kind} note={child ? 'freiwillig' : undefined} htmlFor="setup-member-secret">
          <SecretInput
            key={kind}
            id="setup-member-secret"
            kind={kind}
            value={member.secret}
            error={Boolean(errors.secret)}
            helperText={errors.secret ?? (child ? '4 bis 8 Ziffern. Ohne PIN reicht Antippen.' : 'Mindestens 8 Zeichen.')}
            onChange={event => set({ secret: child ? event.target.value.replace(/\D/g, '') : event.target.value })}
            onBlur={() => { if (member.secret) draft.check(`${member.id}.secret`); }}
            inputProps={child ? { maxLength: 8, inputMode: 'numeric' } : { maxLength: 128 }}
          />
        </FormField>
        <FormField label="Farbe"><ColorPicker label="Farbe" colors={memberColors} value={member.color} onChange={color => set({ color })} /></FormField>
      </div>
    </div>
  );
}
