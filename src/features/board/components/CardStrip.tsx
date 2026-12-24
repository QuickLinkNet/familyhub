import { LockRounded } from '@mui/icons-material';
import { ButtonBase, type ButtonBaseProps } from '@mui/material';
import type { ReactNode } from 'react';
import { Stars } from '../../../components/atoms/Stars';
import { cardAccent } from '../../../theme/cardAccents';
import { groupOf } from '../constants/cardGroups';
import type { CardFace } from '../types/board';

interface CardStripProps extends Omit<ButtonBaseProps, 'children'> {
  card: CardFace;
  showStars?: boolean;
  /** Rechts am Rand, zum Beispiel ein Haken. */
  end?: ReactNode;
}

/** Eine Karte wie auf der Magnettafel: Farbkante der Gruppe, Bild, kurzer Text. Mit `onClick` wird sie zum Knopf. */
export function CardStrip({ card, showStars = false, end, className = '', onClick, ...rest }: CardStripProps) {
  const content = (
    <>
      <span className="fh-strip-picture" aria-hidden="true">{card.icon}</span>
      <span className="fh-strip-text">{card.title}</span>
      {card.isPrivate && <LockRounded className="fh-strip-lock" aria-label="vertraulich" />}
      {showStars && <Stars value={card.stars} />}
      {end}
    </>
  );
  const classes = `fh-strip ${className}`;
  const style = cardAccent(groupOf(card.group).accent);
  return onClick
    ? <ButtonBase {...rest} className={classes} style={style} onClick={onClick}>{content}</ButtonBase>
    : <span className={classes} style={style}>{content}</span>;
}
