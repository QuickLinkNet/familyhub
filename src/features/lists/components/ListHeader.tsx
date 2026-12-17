import { DeleteOutlineRounded, EditRounded, MoreHorizRounded, ReplayRounded } from '@mui/icons-material';
import { IconButton } from '@mui/material';
import { useState } from 'react';
import { ActionMenu } from '../../../components/organisms/ActionMenu';
import type { FamilyList } from '../types/familyList';

interface ListHeaderProps {
  list: FamilyList;
  onEdit: () => void;
  onRestart: () => void;
  onDelete: () => void;
}

/** Symbol, Name und Beschreibung. Das Menü sehen nur, die die Liste verwalten dürfen. */
export function ListHeader({ list, onEdit, onRestart, onDelete }: ListHeaderProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  return (
    <header className="fh-notebook-head">
      <span aria-hidden="true">{list.icon}</span>
      <div>
        <h2>{list.name}</h2>
        {list.description && <p>{list.description}</p>}
      </div>
      {list.canManage && <IconButton aria-label="Liste verwalten" aria-haspopup="menu" onClick={event => setAnchor(event.currentTarget)}><MoreHorizRounded /></IconButton>}
      <ActionMenu
        anchor={anchor}
        eyebrow="Listen"
        title={list.name}
        onClose={() => setAnchor(null)}
        actions={[
          { label: 'Liste bearbeiten', Icon: EditRounded, action: onEdit },
          { label: 'Alles wieder öffnen', Icon: ReplayRounded, action: onRestart, visible: list.items.some(item => item.isCompleted) },
          { label: 'Liste löschen', Icon: DeleteOutlineRounded, action: onDelete, danger: true },
        ]}
      />
    </header>
  );
}
