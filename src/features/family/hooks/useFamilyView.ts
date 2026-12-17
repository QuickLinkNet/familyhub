import { useSearchParams } from 'react-router-dom';
import { useNow } from '../../../hooks/useNow';
import { localDate } from '../../../utils/dates';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { birthdayNoticeDays, upcomingBirthdays } from '../utils/birthdays';
import { mayManageMember } from '../utils/memberRules';
import { portraitOrder } from '../utils/portraitLayout';
import type { FamilyMember } from '../types/familyMember';
import { useFamilyMembers } from './useFamilyMembers';

/** Alles, was die Familienseite zeigt: Personen, Geburtstage und die gewählte Person aus der Adresse. */
export function useFamilyView(pausing: ReadonlyMap<string, unknown>) {
  const family = useFamilyMembers();
  const { user, isAdult } = useCurrentUser();
  const [params, setParams] = useSearchParams();
  const today = localDate(useNow());
  const members = (family.data ?? []).map(member => (pausing.has(member.id) ? { ...member, isActive: false } : member));
  const birthdays = upcomingBirthdays(members, today);
  const soon = birthdays.find(birthday => birthday.days <= birthdayNoticeDays) ?? null;
  const chosen = members.find(member => member.id === params.get('person')) ?? null;
  const select = (id: string | null) => setParams(id ? { person: id } : {}, { replace: true });
  return {
    isLoading: family.isLoading,
    isError: family.isError,
    refetch: family.refetch,
    user,
    isAdult,
    isAdmin: user?.role === 'ADMIN',
    mayManage: (member: FamilyMember) => mayManageMember(user?.role, member),
    today,
    members,
    ordered: portraitOrder(members),
    birthdays,
    soon,
    /** Ausdrücklich gewählt, am Handy öffnet das ein Blatt. */
    chosen,
    /** Sonst, wer bald Geburtstag hat, sonst man selbst. */
    selected: chosen ?? soon?.member ?? members.find(member => member.id === user?.id) ?? members[0] ?? null,
    select,
  };
}

export type FamilyView = ReturnType<typeof useFamilyView>;
