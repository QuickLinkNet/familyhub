import { memberPalette, resolveMemberColor } from '../../../theme/memberPalette';
import type { SchoolLesson } from '../types/school';

const paletteByHex = new Map(memberPalette.map(entry => [entry.base.toLowerCase(), entry]));

export function subjectAccent(lesson: Pick<SchoolLesson, 'color' | 'member'>) {
  const resolved = resolveMemberColor(lesson.color);
  return paletteByHex.get(resolved.toLowerCase()) ?? memberPalette[0];
}

export function itemLabel(type: 'HOMEWORK' | 'TEST') {
  return type === 'TEST' ? 'Test' : 'Hausaufgabe';
}

export function isAdultRole(role?: string | null) {
  return role === 'ADMIN' || role === 'PARENT';
}
