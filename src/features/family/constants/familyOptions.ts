import type { FamilyRole } from '../types/familyMember';

export const familyRoleLabels: Record<FamilyRole, string> = {
  ADMIN: 'Admin',
  PARENT: 'Elternteil',
  CHILD: 'Kind'
};

/** Ausführlich, für die Karte einer Person. */
export const familyRoleTitles: Record<FamilyRole, string> = { ...familyRoleLabels, ADMIN: 'Elternteil · Admin' };
