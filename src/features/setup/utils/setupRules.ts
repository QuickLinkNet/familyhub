import type { SetupInput } from '../types/setup';
import type { HouseholdDraft, MemberDraft } from '../types/setupDraft';

const tooShort = 'Bitte mindestens 2 Zeichen.';

export const householdProblem = (household: HouseholdDraft) => (household.name.trim().length < 2 ? tooShort : null);
export const timezoneProblem = (household: HouseholdDraft) => (household.timezone.trim().length < 3 ? 'Bitte eine Stadt wählen.' : null);

export const memberProblems = ({ name, role, secret }: MemberDraft) => ({
  name: name.trim().length < 2 ? tooShort : null,
  secret: role === 'CHILD'
    ? (secret && !/^\d{4,8}$/.test(secret) ? 'Die PIN braucht 4 bis 8 Ziffern.' : null)
    : (secret.length < 8 ? 'Das Passwort braucht mindestens 8 Zeichen.' : null),
});

export const hasProblem = (member: MemberDraft) => Object.values(memberProblems(member)).some(Boolean);

export const toSetupInput = (household: HouseholdDraft, members: MemberDraft[]): SetupInput => ({
  householdName: household.name.trim(),
  locale: household.locale,
  timezone: household.timezone.trim(),
  members: members.map(({ name, role, color, secret }) => ({
    name: name.trim(),
    role,
    color,
    password: role === 'CHILD' ? '' : secret,
    pin: role === 'CHILD' ? secret : '',
  })),
});
