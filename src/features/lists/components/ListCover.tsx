import { CheckRounded } from '@mui/icons-material';
import { paletteAccent } from '../../../theme/paletteAccent';
import { visibilityOf } from '../constants/listOptions';
import type { FamilyList } from '../types/familyList';

interface ListCoverProps {
  icon: string;
  name: string;
  color: string;
  /** Ohne Liste nur die Vorschau im Formular. */
  list?: FamilyList;
}

/** Umschlag eines Hefts: Rücken in der Listenfarbe, darauf ein helles Schild. */
export function ListCover({ icon, name, color, list }: ListCoverProps) {
  const open = list?.items.filter(item => !item.isCompleted).length ?? 0;
  const finished = Boolean(list?.items.length) && open === 0;
  const visibility = list && visibilityOf(list.visibility);
  return (
    <span className={`fh-cover${list ? '' : ' is-preview'}`} style={paletteAccent(color).css}>
      <span className="fh-cover-label">
        <i aria-hidden="true">{icon}</i>
        <span>
          <strong>{name}</strong>
          {visibility && <small>{finished && list.visibility === 'FAMILY' ? 'alles erledigt' : <>{list.visibility !== 'FAMILY' && <visibility.Icon />}{visibility.short}</>}</small>}
        </span>
        {list && <b>{finished ? <CheckRounded /> : open}</b>}
      </span>
    </span>
  );
}
