import { memberPalette, resolveMemberColor } from '../../../theme/memberPalette';
import { schoolColors } from '../constants/schoolOptions';
import type { SchoolLesson } from '../types/school';

const paletteByHex = new Map(memberPalette.map(entry => [entry.base.toLowerCase(), entry]));
const subjectPalette = ['clay', 'sage', 'dove', 'plum', 'butter', 'rose'];

export function subjectAccent(lesson: Pick<SchoolLesson, 'color' | 'member'>) {
  const serverIndex = schoolColors.findIndex(color => color.toLowerCase() === lesson.color.toLowerCase());
  if (serverIndex >= 0) return memberPalette.find(entry => entry.id === subjectPalette[serverIndex]) ?? memberPalette[0];
  const resolved = resolveMemberColor(lesson.color);
  return paletteByHex.get(resolved.toLowerCase()) ?? memberPalette[0];
}

export function itemLabel(type: 'HOMEWORK' | 'TEST') {
  return type === 'TEST' ? 'Test' : 'Hausaufgabe';
}

export function isAdultRole(role?: string | null) {
  return role === 'ADMIN' || role === 'PARENT';
}
