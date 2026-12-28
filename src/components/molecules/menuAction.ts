import type { ComponentType } from 'react';
import type { SvgIconProps } from '@mui/material';

/** Ein Eintrag in einem Aktionsmenü. */
export interface MenuAction {
  label: string;
  Icon: ComponentType<SvgIconProps>;
  action: () => void;
  danger?: boolean;
  /** `false` blendet den Eintrag aus. */
  visible?: boolean;
}
