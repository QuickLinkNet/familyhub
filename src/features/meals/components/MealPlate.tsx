import { Box } from '@mui/material';
import { useState, type CSSProperties } from 'react';

interface MealPlateProps {
  icon: string;
  color: string;
  /** Adresse des Fotos. Lässt es sich nicht laden, bleibt das Symbol. */
  photo?: string | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  label?: string;
}

export function MealPlate({ icon, color, photo, size = 'md', label }: MealPlateProps) {
  const [broken, setBroken] = useState<string | null>(null);
  const visible = photo && photo !== broken;
  return (
    <Box
      className={`fh-meal-plate fh-meal-plate--${size}${visible ? ' has-photo' : ''}`}
      style={{ '--fh-meal-color': color } as CSSProperties}
      role={label ? 'img' : undefined}
      aria-label={label}
    >
      {visible ? <img src={photo} alt="" loading="lazy" onError={() => setBroken(photo)} /> : icon}
    </Box>
  );
}
