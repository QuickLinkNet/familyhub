import { useState } from 'react';
import { useUndoable } from '../../../components/molecules/useUndoable';
import { errorMessage } from '../../../utils/errorMessage';
import { createMember, maxMembers, type HouseholdDraft, type MemberDraft } from '../types/setupDraft';
import { hasProblem, householdProblem, memberProblems, timezoneProblem, toSetupInput } from '../utils/setupRules';
import { deviceTimezone } from '../utils/timezones';
import { useInstallHousehold } from './useSetup';
import { useSetupSteps } from './useSetupSteps';

/** Setzt den Fokus, sobald das Feld gezeichnet ist. */
const focusField = (id: string) => window.setTimeout(() => document.getElementById(id)?.focus(), 60);

/** Eingaben der Einrichtung: Schritte, Prüfung, Personen, Absenden. */
export function useSetupDraft() {
  const steps = useSetupSteps();
  const install = useInstallHousehold();
  const [household, setHousehold] = useState<HouseholdDraft>(() => ({ name: '', locale: 'de-DE', timezone: deviceTimezone() }));
  const [all, setAll] = useState<MemberDraft[]>(() => [createMember([], 'ADMIN')]);
  const [openId, setOpenId] = useState(all[0].id);
  /** Felder, deren Fehler schon gezeigt werden dürfen. */
  const [checked, setChecked] = useState<ReadonlySet<string>>(new Set());
  const removing = useUndoable<MemberDraft>({
    commit: async gone => setAll(current => current.filter(member => member.id !== gone.id)),
    failure: 'Das hat nicht geklappt.',
  });

  const members = all.filter(member => !removing.marked.has(member.id));
  const open = members.find(member => member.id === openId) ?? members[members.length - 1];
  const check = (...fields: string[]) => setChecked(current => new Set([...current, ...fields]));

  /** Öffnet die Person mit dem Fehler und springt ins Feld. */
  const showProblem = (member: MemberDraft) => {
    setOpenId(member.id);
    check(`${member.id}.name`, `${member.id}.secret`);
    focusField(memberProblems(member).name ? 'setup-member-name' : 'setup-member-secret');
  };
  /** Das erste Feld in Schritt 1, das noch nicht stimmt. */
  const showHouseholdProblem = () => {
    check('household');
    focusField(householdProblem(household) ? 'setup-household' : 'setup-timezone');
  };
  const householdWrong = Boolean(householdProblem(household) ?? timezoneProblem(household));
  const householdChecked = checked.has('household');

  return {
    step: steps.step,
    household,
    setHousehold: (change: Partial<HouseholdDraft>) => setHousehold(current => ({ ...current, ...change })),
    householdErrors: { name: householdChecked ? householdProblem(household) : null, timezone: householdChecked ? timezoneProblem(household) : null },
    members,
    open,
    isFull: members.length >= maxMembers,
    isFirst: (member: MemberDraft) => member.id === all[0].id,
    /** Fehler einer Person, aber nur die schon geprüften. */
    errorsOf: (member: MemberDraft) => {
      const problems = memberProblems(member);
      return { name: checked.has(`${member.id}.name`) ? problems.name : null, secret: checked.has(`${member.id}.secret`) ? problems.secret : null };
    },
    check,
    openMember: setOpenId,
    update: (id: string, change: Partial<MemberDraft>) => setAll(current => current.map(member => (member.id === id ? { ...member, ...change } : member))),
    add: () => {
      if (hasProblem(open)) { showProblem(open); return; }
      const created = createMember(members);
      setAll(current => [...current, created]);
      setOpenId(created.id);
      focusField('setup-member-name');
    },
    remove: (member: MemberDraft) => {
      setOpenId(members[members.indexOf(member) - 1].id);
      removing.request(member);
    },
    removing,
    next: () => {
      const wrong = steps.step === 1 ? members.find(hasProblem) : undefined;
      if (steps.step === 0 && householdWrong) showHouseholdProblem();
      else if (wrong) showProblem(wrong);
      else steps.next();
    },
    goBackTo: steps.goBackTo,
    pending: install.isPending,
    failure: install.isError ? errorMessage(install.error, '') : null,
    finish: () => {
      if (install.isPending) return;
      const wrong = members.find(hasProblem);
      if (householdWrong) { steps.goBackTo(0); showHouseholdProblem(); }
      else if (wrong) { steps.goBackTo(1); showProblem(wrong); }
      else install.mutate(toSetupInput(household, members));
    },
  };
}

export type SetupDraft = ReturnType<typeof useSetupDraft>;
