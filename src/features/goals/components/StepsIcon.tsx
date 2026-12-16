import { SvgIcon, type SvgIconProps } from '@mui/material';

/** Zwei Fußspuren. */
export function StepsIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props}>
      <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8.5 3.500c2 0 3 2 3 4.500s-.8 4-2.600 4-3-1.600-3-4.200 1-4.300 2.600-4.300zM6.500 14.500h4.500l-.3 2a1.900 1.900 0 0 1-3.800 0z" />
        <path d="M16 7.500c1.600 0 2.600 1.900 2.600 4.400s-1.200 4.100-3 4.100-2.600-1.500-2.600-4 1-4.500 3-4.500zM13.400 18h4.500l-.4 1.600a1.900 1.900 0 0 1-3.700 0z" />
      </g>
    </SvgIcon>
  );
}
