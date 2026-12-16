import { AddRounded } from '@mui/icons-material';
import { Box, ButtonBase } from '@mui/material';
import { useEffect, useRef, type KeyboardEvent } from 'react';
import { visibilityOf } from '../constants/listOptions';
import type { ListsView } from '../hooks/useListsView';
import { ListCover } from './ListCover';

/** Regal mit einem Umschlag je Liste. Pfeiltasten wechseln die Liste. */
export function ListShelf({ view, onCreate }: { view: ListsView; onCreate: () => void }) {
  const { lists, selected, select } = view;
  const shelf = useRef<HTMLDivElement>(null);
  const selectedId = selected?.id;

  useEffect(() => {
    shelf.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [selectedId]);

  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const index = (lists.findIndex(list => list.id === selectedId) + step + lists.length) % lists.length;
    select(lists[index].id);
    shelf.current?.querySelectorAll<HTMLElement>('[role="tab"]')[index]?.focus();
  };

  return (
    <Box className="fh-glass fh-shelf">
      <div ref={shelf} role="tablist" aria-label="Listen" onKeyDown={onKeyDown}>
        {lists.map(list => {
          const open = list.items.filter(item => !item.isCompleted).length;
          return (
            <ButtonBase
              key={list.id}
              role="tab"
              aria-selected={list.id === selectedId}
              aria-controls="fh-notebook"
              aria-label={`${list.name}, ${visibilityOf(list.visibility).short}, ${open} offen`}
              tabIndex={list.id === selectedId ? 0 : -1}
              onClick={() => select(list.id)}
            >
              <ListCover icon={list.icon} name={list.name} color={list.color} list={list} />
            </ButtonBase>
          );
        })}
      </div>
      <ButtonBase className="fh-shelf-new" onClick={onCreate}><AddRounded /> Neue Liste</ButtonBase>
    </Box>
  );
}
