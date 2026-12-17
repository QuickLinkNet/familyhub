import { memberColors } from '../../../theme/memberPalette';
import type { SetupRole } from './setup';

export interface MemberDraft {
  id: string;
  name: string;
  role: SetupRole;
  color: string;
  /** Passwort oder PIN, je nach Rolle. */
  secret: string;
}

export interface HouseholdDraft {
  name: string;
  locale: string;
  timezone: string;
}

export const maxMembers = 12;

/** Neue Personen starten als Kind mit der nächsten freien Farbe. */
export function createMember(others: MemberDraft[], role: SetupRole = 'CHILD'): MemberDraft {
  const free = memberColors.find(color => !others.some(member => member.color === color));
  return { id: crypto.randomUUID(), name: '', role, color: free ?? memberColors[others.length % memberColors.length], secret: '' };
}
