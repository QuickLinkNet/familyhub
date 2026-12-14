import { NightsStayRounded, WbSunnyRounded, WbTwilightRounded } from '@mui/icons-material';
import type { SvgIconProps } from '@mui/material';
import type { MealType } from '../types/meal';

export function MealTypeIcon({ type, ...props }: SvgIconProps & { type: MealType }) {
  if (type === 'BREAKFAST') return <WbTwilightRounded {...props} />;
  if (type === 'LUNCH') return <WbSunnyRounded {...props} />;
  return <NightsStayRounded {...props} />;
}
