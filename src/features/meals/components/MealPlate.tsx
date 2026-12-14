import { Box } from '@mui/material';
import type { CSSProperties } from 'react';

interface MealPlateProps {
  icon: string;
  color: string;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

export function MealPlate({ icon, color, size = 'md', label }: MealPlateProps) {
  const style = { '--fh-meal-color': color } as CSSProperties;
  return (
    <Box
      className={`fh-meal-plate fh-meal-plate--${size}`}
      style={style}
      role={label ? 'img' : undefined}
      aria-label={label}
    >
      {icon}
    </Box>
  );
}
