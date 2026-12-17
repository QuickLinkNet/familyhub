import { useState } from 'react';
import { memberPalette, resolveMemberColor } from '../../../theme/memberPalette';
import { localDate } from '../../../utils/dates';
import { errorMessage } from '../../../utils/errorMessage';
import type { FamilyMember, FamilyRole, UpdateFamilyMemberInput } from '../types/familyMember';
import { isLastAdmin, secretProblem } from '../utils/memberRules';
import { useCreateFamilyMember, useUpdateFamilyMember } from './useFamilyMembers';

export interface MemberDraft {
  name: string;
  role: FamilyRole;
  color: string;
  birthDate: string;
  /** PIN oder Passwort. Leer heißt: bleibt wie bisher. */
  secret: string;
  isActive: boolean;
}

export const memberFormColors = memberPalette.map(entry => entry.base);

interface MemberFormOptions {
  members: FamilyMember[];
  member: FamilyMember | null;
  onSaved: (id: string) => void;
  /** Pausieren läuft über die Rückgängig-Frist der Seite. */
  onPause?: (member: FamilyMember) => void;
}

export function useMemberForm({ members, member, onSaved, onPause }: MemberFormOptions) {
  const create = useCreateFamilyMember();
  const update = useUpdateFamilyMember();
  const taken = new Map(members.filter(other => other.id !== member?.id).map(other => [resolveMemberColor(other), other.name]));
  const [initial] = useState<MemberDraft>(() => ({
    name: member?.name ?? '',
    role: member?.role ?? 'CHILD',
    color: member ? resolveMemberColor(member) : memberFormColors.find(color => !taken.has(color)) ?? memberFormColors[0],
    birthDate: member?.birthDate ?? '',
    secret: '',
    isActive: member?.isActive ?? true,
  }));
  const [draft, setDraft] = useState(initial);
  const [checked, setChecked] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = (change: Partial<MemberDraft>) => setDraft(current => ({ ...current, ...change }));

  const isChild = draft.role === 'CHILD';
  const secretRequired = !isChild && (!member || member.role === 'CHILD');
  const secretError = secretProblem(draft.secret, isChild, secretRequired);
  const nameError = draft.name.trim().length < 2 ? 'Der Name braucht mindestens 2 Zeichen.' : null;
  const birthError = draft.birthDate > localDate() ? 'Der Geburtstag liegt in der Zukunft.' : null;
  const pending = create.isPending || update.isPending;

  /** Nur Geändertes senden. Ein leeres Geheimnis bleibt weg, sonst ginge die PIN verloren. */
  const changes = (): UpdateFamilyMemberInput => ({
    ...(draft.name.trim() !== initial.name ? { name: draft.name.trim() } : {}),
    ...(draft.role !== initial.role ? { role: draft.role } : {}),
    ...(draft.color !== initial.color ? { color: draft.color } : {}),
    ...(draft.birthDate !== initial.birthDate ? { birthDate: draft.birthDate || null } : {}),
    ...(draft.isActive && !initial.isActive ? { isActive: true } : {}),
    ...(draft.secret ? { [isChild ? 'pin' : 'password']: draft.secret } : {}),
  });

  const save = async () => {
    setChecked(true);
    setError(null);
    if (pending || nameError || secretError || birthError) return;
    try {
      if (member) {
        const input = changes();
        if (Object.keys(input).length > 0) await update.mutateAsync({ id: member.id, input });
        if (initial.isActive && !draft.isActive) onPause?.(member);
        onSaved(member.id);
      } else {
        const { id } = await create.mutateAsync({ name: draft.name.trim(), role: draft.role, color: draft.color, birthDate: draft.birthDate || null, ...(draft.secret ? { [isChild ? 'pin' : 'password']: draft.secret } : {}) });
        onSaved(id);
      }
    } catch (cause) {
      setError(errorMessage(cause, 'Die Person konnte nicht gespeichert werden.'));
    }
  };

  return {
    draft,
    set,
    save,
    pending,
    error,
    taken,
    isChild,
    lastAdmin: member !== null && isLastAdmin(member, members),
    dirty: JSON.stringify(draft) !== JSON.stringify(initial),
    // Beim Tippen nicht schimpfen, erst nach dem ersten Absenden.
    problems: checked ? { name: nameError, secret: secretError, birthDate: birthError } : { name: null, secret: null, birthDate: null },
  };
}
