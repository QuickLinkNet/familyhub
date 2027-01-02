import { ButtonBase } from '@mui/material';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { paletteAccent } from '../../../theme/paletteAccent';
import { placeFace } from '../constants/magnetGroups';
import type { PlannerPerson, PlannerPlace } from '../types/planner';
import { dayName } from '../utils/plannerText';

interface PlaceChipProps {
  person: PlannerPerson;
  date: string;
  place?: PlannerPlace;
  /** Am Handy steht die Person mit auf dem Chip, im Raster am Zeilenanfang. */
  withPerson?: boolean;
  onOpen?: () => void;
}

/** Ein Feld in „Wer ist wo?“, zum Beispiel „💼 Arbeit“. Leer ist es nur eine Fläche zum Antippen. */
export function PlaceChip({ person, date, place, withPerson = false, onOpen }: PlaceChipProps) {
  const face = place && placeFace(place);
  const classes = `fh-place${face ? '' : ' is-empty'}${withPerson ? ' is-pill' : ''}`;
  const style = paletteAccent(person.color).css;
  const content = face && <>{withPerson && <MemberAvatar name={person.name} color={person.color} />}<span aria-hidden="true">{face.icon}</span><span>{face.label}</span></>;
  if (!onOpen) return <span className={classes} style={style}>{content}</span>;
  return <ButtonBase className={classes} style={style} onClick={onOpen} aria-label={`${person.name}, ${dayName(date)}: ${place?.place === 'SCHOOL' ? `Schule ${face?.label}` : face?.label ?? 'nichts eingetragen'}`}>{content}</ButtonBase>;
}
