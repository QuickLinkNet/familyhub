import { ButtonBase, type ButtonBaseProps } from '@mui/material';
import type { ReactNode } from 'react';
import { cardAccent } from '../../../theme/cardAccents';
import { plannerGroup } from '../constants/magnetGroups';
import type { MagnetFace } from '../types/planner';
import { softBreaks } from '../utils/plannerText';

interface MagnetTileProps extends Omit<ButtonBaseProps, 'children'> {
  face: MagnetFace;
  /** tiny = im Kasten, big = allein im Feld, wide = quer, wenn zwei ins Feld müssen. */
  form?: 'tiny' | 'big' | 'wide';
  /** Uhrzeit, Zeichen und Personen. */
  meta?: ReactNode;
}

/** Ein Magnet: weißes Plättchen mit Bild und farbigem Textstreifen. Mit `onClick` wird er zum Knopf. */
export function MagnetTile({ face, form = 'tiny', meta, className = '', onClick, ...rest }: MagnetTileProps) {
  const content = (
    <>
      <span className="fh-tile-picture" aria-hidden="true">{face.icon}</span>
      <b lang="de">{softBreaks(face.title)}</b>
      {meta && <span className="fh-tile-meta">{meta}</span>}
    </>
  );
  const classes = `fh-tile is-${form} ${className}`;
  const style = cardAccent(plannerGroup(face.group).accent);
  return onClick
    ? <ButtonBase {...rest} className={classes} style={style} onClick={onClick}>{content}</ButtonBase>
    : <span className={classes} style={style}>{content}</span>;
}
