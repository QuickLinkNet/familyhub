import { GroupRounded, LockRounded, SupervisorAccountRounded } from '@mui/icons-material';
import { memberColors } from '../../../theme/memberPalette';
import type { ListVisibility } from '../types/familyList';

export const listIcons = ['📋', '🧳', '🏠', '🎉', '💡', '🎁', '🛠️', '🌱'];
export const listColors = memberColors;

interface VisibilityOption {
  value: ListVisibility;
  /** Im Formular. */
  label: string;
  hint: string;
  /** Auf dem Umschlag. */
  short: string;
  /** Im aufgeschlagenen Heft. */
  long: string;
  Icon: typeof GroupRounded;
}

export const visibilityOptions: VisibilityOption[] = [
  { value: 'FAMILY', label: 'Alle', hint: 'Die ganze Familie schreibt mit.', short: 'für alle', long: 'Ganze Familie', Icon: GroupRounded },
  { value: 'ADULTS', label: 'Erwachsene', hint: 'Gut für Überraschungen.', short: 'Erwachsene', long: 'Nur Erwachsene', Icon: SupervisorAccountRounded },
  { value: 'PRIVATE', label: 'Nur ich', hint: 'Niemand sonst sieht es.', short: 'nur für dich', long: 'Nur für mich', Icon: LockRounded },
];

export const visibilityOf = (value: ListVisibility) => visibilityOptions.find(option => option.value === value) ?? visibilityOptions[0];
