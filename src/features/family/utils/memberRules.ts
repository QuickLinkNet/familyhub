import type { FamilyMember, FamilyRole } from '../types/familyMember';

export const lastAdminNotice = 'Mindestens ein Admin muss bleiben.';

/** Der letzte aktive Admin darf nicht pausiert, entfernt oder herabgestuft werden. */
export const isLastAdmin = (member: FamilyMember, members: FamilyMember[]) =>
  member.role === 'ADMIN' && member.isActive && members.filter(other => other.role === 'ADMIN' && other.isActive).length === 1;

/** Admin-Profile verwaltet nur ein Admin. Der Server prüft dieselbe Regel. */
export const mayManageMember = (viewerRole: FamilyRole | undefined, member: FamilyMember) =>
  viewerRole === 'ADMIN' || (viewerRole === 'PARENT' && member.role !== 'ADMIN');

/** Rollen zur Auswahl. Ohne aktiven Admin darf auch ein Elternteil einen bestimmen. */
export const assignableRoles = (viewerRole: FamilyRole | undefined, members: FamilyMember[]): FamilyRole[] =>
  viewerRole === 'ADMIN' || !members.some(member => member.role === 'ADMIN' && member.isActive) ? ['CHILD', 'PARENT', 'ADMIN'] : ['CHILD', 'PARENT'];

/** Fehlertext zur Eingabe oder `null`. Beim Bearbeiten bleibt ein leeres Feld wie bisher. */
export function secretProblem(secret: string, isChild: boolean, required: boolean) {
  if (secret === '') return required ? 'Erwachsene brauchen ein Passwort mit mindestens 8 Zeichen.' : null;
  if (isChild) return /^\d{4,8}$/.test(secret) ? null : 'Die PIN muss aus 4 bis 8 Ziffern bestehen.';
  return secret.length >= 8 && secret.length <= 128 ? null : 'Das Passwort braucht mindestens 8 Zeichen.';
}
