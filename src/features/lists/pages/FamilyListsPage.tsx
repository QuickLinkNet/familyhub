import { AddRounded } from '@mui/icons-material';
import { Box, Button, Skeleton } from '@mui/material';
import { useRef, useState } from 'react';
import { PageHeading } from '../../../components/molecules/PageHeading';
import { LoadErrorPanel, StatePanel } from '../../../components/molecules/StatePanel';
import { useHotkey } from '../../../hooks/useHotkey';
import { ListDeleteDialog } from '../components/ListDeleteDialog';
import { ListForm } from '../components/ListForm';
import { ListItemForm } from '../components/ListItemForm';
import { ListNotebook } from '../components/ListNotebook';
import { ListShelf } from '../components/ListShelf';
import { ListToasts } from '../components/ListToasts';
import { useListActions } from '../hooks/useListActions';
import { useListsView } from '../hooks/useListsView';
import type { FamilyList, FamilyListItem } from '../types/familyList';

export function FamilyListsPage() {
  const actions = useListActions();
  const view = useListsView(actions);
  const { lists, selected } = view;
  const quickLine = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<{ list: FamilyList | null } | null>(null);
  const [editing, setEditing] = useState<FamilyListItem | null>(null);
  const [deleting, setDeleting] = useState<FamilyList | null>(null);
  const [createdId, setCreatedId] = useState<string | null>(null);
  const ready = !view.isLoading && !view.isError;
  const idle = ready && !form && !editing && !deleting;
  const create = () => setForm({ list: null });
  useHotkey('n', create, idle);
  useHotkey('p', () => quickLine.current?.focus(), idle);

  const onSaved = (id: string) => {
    if (form && !form.list && id) {
      setCreatedId(id);
      view.select(id);
    }
    setForm(null);
  };
  const counts = `${lists.length} ${lists.length === 1 ? 'Liste' : 'Listen'} · ${view.openCount} offen`;

  return (
    <Box className="fh-lists">
      <PageHeading
        eyebrow={ready && lists.length ? counts : 'Listen'}
        eyebrowMobile={ready && lists.length ? `Listen · ${view.openCount} offen` : 'Listen'}
        title="Damit nichts"
        accent="untergeht."
        titleMobile="Nichts geht"
        accentMobile="unter."
        actions={lists.length > 0 && <Button className="fh-compact-action" variant="contained" aria-label="Neue Liste" startIcon={<AddRounded />} onClick={create}><span>Neue Liste</span></Button>}
      />
      {view.isLoading && <Box className="fh-lists-layout" aria-label="Listen werden geladen"><Skeleton variant="rounded" /><Skeleton variant="rounded" /></Box>}
      {view.isError && <LoadErrorPanel description="Die Listen konnten nicht geladen werden." onRetry={() => void view.refetch()} />}
      {ready && !selected && (
        <StatePanel
          emoji="📒"
          title="Das Regal ist noch leer."
          description="Packliste, Projekt oder nur für dich: Jedes Thema bekommt seine eigene Liste."
          action={<Button variant="contained" startIcon={<AddRounded />} onClick={create}>Erste Liste anlegen</Button>}
        />
      )}
      {ready && selected && (
        <Box className="fh-lists-layout">
          <ListShelf view={view} onCreate={create} />
          <ListNotebook
            key={selected.id}
            list={selected}
            view={view}
            actions={actions}
            inputRef={quickLine}
            justCreated={selected.id === createdId}
            onEdit={() => setForm({ list: selected })}
            onDelete={() => setDeleting(selected)}
            onEditItem={setEditing}
          />
        </Box>
      )}
      {form && <ListForm list={form.list} lists={lists} isAdult={view.isAdult} userId={view.user?.id ?? null} onClose={() => setForm(null)} onSaved={onSaved} />}
      {editing && selected && <ListItemForm item={editing} listName={selected.name} members={view.members} onClose={() => setEditing(null)} onDelete={() => { setEditing(null); actions.removeItem(editing); }} />}
      {deleting && <ListDeleteDialog list={deleting} onClose={() => setDeleting(null)} onBeforeDelete={view.forget} />}
      <ListToasts actions={actions} notice={view.notice} />
    </Box>
  );
}
