import { ButtonBase } from '@mui/material';
import { cardAccent } from '../../../theme/cardAccents';
import { plannerGroup } from '../constants/magnetGroups';
import type { PlannerRibbon } from '../types/planner';
import { itemFace } from '../utils/guessMagnet';

/** Band für einen oder mehrere ganze Tage: Ferien, Feiertag, Geburtstag, Urlaub. */
export function DayRibbon({ ribbon, onOpen }: { ribbon: PlannerRibbon; onOpen: (ribbon: PlannerRibbon) => void }) {
  const { icon, title, group } = itemFace(ribbon);
  return (
    <ButtonBase className="fh-ribbon" style={cardAccent(plannerGroup(group).accent)} onClick={() => onOpen(ribbon)}>
      <span aria-hidden="true">{icon}</span><span>{title}</span>
    </ButtonBase>
  );
}
