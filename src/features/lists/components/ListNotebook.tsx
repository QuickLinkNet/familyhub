import { CleaningServicesRounded, ReplayRounded } from '@mui/icons-material';
import { Box, Button, useMediaQuery, useTheme } from '@mui/material';
import { useRef, type RefObject } from 'react';
import { CheckControl } from '../../../components/atoms/CheckControl';
import { MemberAvatar } from '../../../components/atoms/MemberAvatar';
import { MeterBar } from '../../../components/atoms/MeterBar';
import { EntryRow } from '../../../components/molecules/EntryRow';
import { PersonFilter } from '../../../components/molecules/PersonFilter';
import { SectionHeading } from '../../../components/molecules/SectionHeading';
import { paletteAccent } from '../../../theme/paletteAccent';
import { relativeMoment } from '../../../utils/dates';
import { visibilityOf } from '../constants/listOptions';
import type { ListActions } from '../hooks/useListActions';
import type { ListsView } from '../hooks/useListsView';
import type { FamilyList, FamilyListItem } from '../types/familyList';
import { ListHeader } from './ListHeader';
import { ListQuickAdd } from './ListQuickAdd';

interface ListNotebookProps {
  list: FamilyList;
  view: ListsView;
  actions: ListActions;
  inputRef: RefObject<HTMLInputElement | null>;
  justCreated: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onEditItem: (item: FamilyListItem) => void;
}

/** Aufgeschlagenes Heft: ab 1200 px zwei Seiten, darunter ein Block mit Ringen oben. */
export function ListNotebook({ list, view, actions, inputRef, justCreated, onEdit, onDelete, onEditItem }: ListNotebookProps) {
  const twoPages = useMediaQuery(useTheme().breakpoints.up('lg'));
  const rows = useRef<HTMLDivElement>(null);
  const { open, shown, done } = view;
  const total = open.length + done.length;
  const finished = total > 0 && open.length === 0;
  const visibility = visibilityOf(list.visibility);

  const check = (item: FamilyListItem, index: number) => {
    const boxes = rows.current?.querySelectorAll<HTMLElement>('input[type="checkbox"]');
    (boxes?.[index + 1] ?? boxes?.[index - 1] ?? inputRef.current)?.focus();
    actions.check(item);
  };
  const people = open.some(item => item.assignedTo) && (
    <PersonFilter
      label="Wer macht was?"
      shared={view.countFor('shared') ? 'Gemeinsam' : undefined}
      people={view.members.filter(member => view.countFor(member.id) > 0)}
      value={view.filter}
      onChange={view.setFilter}
      countFor={view.countFor}
    />
  );
  const hint = total === 0
    ? <p className="fh-notebook-hint"><strong>Noch nichts drauf.</strong> Schreib oben den ersten Punkt.</p>
    : null;

  return (
    <Box id="fh-notebook" key={list.id} role="tabpanel" aria-label={list.name} className="fh-notebook" style={paletteAccent(list.color).css}>
      <div className="fh-notebook-rings" aria-hidden="true">{Array.from({ length: twoPages ? 15 : 9 }, (_, ring) => <i key={ring} />)}</div>
      <section className="fh-notebook-page">
        <ListHeader list={list} onEdit={onEdit} onDelete={onDelete} onRestart={() => actions.restart(list)} />
        <ListQuickAdd listId={list.id} members={view.members} suggestedPerson={view.filter === 'shared' ? '' : view.filter} inputRef={inputRef} autoFocus={justCreated} />
        {!twoPages && people}
        <div ref={rows} className="fh-notebook-lines">
          {hint}
          {shown.map((item, index) => (
            <EntryRow
              key={item.id}
              title={item.title}
              note={item.note}
              onOpen={() => onEditItem(item)}
              onEdit={() => onEditItem(item)}
              leading={<CheckControl round checked={false} label={item.title} onChange={() => check(item, index)} />}
              person={item.assignedTo && <MemberAvatar name={item.assignedTo.name} color={item.assignedTo.color} title={item.assignedTo.name} />}
            />
          ))}
          {finished && (
            <div className="fh-notebook-finished">
              <span aria-hidden="true">{list.icon}</span>
              <h3>Alles <em>geschafft!</em></h3>
              <p>{total === 1 ? 'Der eine Punkt ist' : `Alle ${total} Punkte sind`} abgehakt. Für das nächste Mal könnt ihr die Liste wieder von vorn beginnen.</p>
              <Button variant="contained" startIcon={<ReplayRounded />} onClick={() => actions.restart(list)}>Nochmal benutzen</Button>
            </div>
          )}
        </div>
      </section>
      <section className="fh-notebook-page">
        {total > 0 && twoPages && <>
          <p className="fh-notebook-progress"><strong>{done.length}</strong> von {total} {total === 1 ? 'Punkt' : 'Punkten'}<br />{total === 1 ? 'ist' : 'sind'} geschafft</p>
          <MeterBar value={done.length} max={total} color="var(--accent-avatar)" label={`${done.length} von ${total} geschafft`} />
          {people && <><SectionHeading title="Wer macht was?" />{people}</>}
        </>}
        {total > 0 && <SectionHeading title="Abgehakt">{!twoPages && <small>{done.length} von {total}</small>}</SectionHeading>}
        <div className="fh-notebook-lines">
          {total > 0 && !done.length && <p className="fh-notebook-hint">Hier landet, was geschafft ist.</p>}
          {done.map(item => (
            <EntryRow
              key={item.id}
              done
              title={item.title}
              note={item.completedBy && item.completedAt ? `${item.completedBy.name} · ${relativeMoment(item.completedAt)}` : 'gerade eben'}
              leading={<CheckControl round checked label={`${item.title} wieder öffnen`} onChange={() => actions.reopenItem(item)} />}
            />
          ))}
        </div>
        <footer>
          {done.length > 0 && <Button variant="outlined" startIcon={<CleaningServicesRounded />} onClick={() => actions.tidy(list)}>Wegräumen</Button>}
          <span><visibility.Icon /> {visibility.long}</span>
        </footer>
      </section>
    </Box>
  );
}
