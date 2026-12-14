import { AddRounded } from '@mui/icons-material';
import { Alert, Box, Button, Dialog, Skeleton, Stack, Typography, useMediaQuery, useTheme } from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { UndoToast } from '../../../components/molecules/UndoToast';
import { useAuthSession } from '../../auth/hooks/useAuth';
import { shoppingCategories } from '../constants/categories';
import { ShoppingCategorySection } from '../components/ShoppingCategorySection';
import { ShoppingCartPanel } from '../components/ShoppingCartPanel';
import { ShoppingEmptyState } from '../components/ShoppingEmptyState';
import { ShoppingItemEditor } from '../components/ShoppingItemEditor';
import { ShoppingItemSheet } from '../components/ShoppingItemSheet';
import { ShoppingListCard } from '../components/ShoppingListCard';
import { ShoppingListDeleteDialog } from '../components/ShoppingListDeleteDialog';
import { ShoppingListDialog } from '../components/ShoppingListDialog';
import { ShoppingListTabs } from '../components/ShoppingListTabs';
import { ShoppingQuickAdd } from '../components/ShoppingQuickAdd';
import { useClearCheckedItems, useDeleteShoppingItem, useDeleteShoppingList, useShoppingLists, useToggleShoppingItem } from '../hooks/useShopping';
import type { ShoppingItem, ShoppingList } from '../types/shopping';
import { listAccent } from '../utils/shoppingPresentation';

type PendingAction = { kind: 'item'; item: ShoppingItem } | { kind: 'clear'; listId: string; count: number; ids: string[] };

export function ShoppingPage() {
  const query = useShoppingLists();
  const session = useAuthSession();
  const [params, setParams] = useSearchParams();
  const theme = useTheme();
  const desktop = useMediaQuery(theme.breakpoints.up('lg'));
  const mobile = useMediaQuery(theme.breakpoints.down('sm'));
  const canManage = session.data?.user?.role === 'ADMIN' || session.data?.user?.role === 'PARENT';
  const lists = query.data ?? [];
  const [selectedId, setSelectedId] = useState(params.get('liste') ?? '');
  const [listDialogOpen, setListDialogOpen] = useState(false);
  const [deleteList, setDeleteList] = useState<ShoppingList | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [mobileAddOpen, setMobileAddOpen] = useState(false);
  const [mobileItem, setMobileItem] = useState<ShoppingItem | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [pendingSeconds, setPendingSeconds] = useState(5);
  const [toggleToast, setToggleToast] = useState<{ item: ShoppingItem; seconds: number; message: string } | null>(null);
  const [hiddenIds, setHiddenIds] = useState<Set<string>>(new Set());
  const [actionError, setActionError] = useState<string | null>(null);
  const removeItem = useDeleteShoppingItem();
  const clearItems = useClearCheckedItems();
  const removeList = useDeleteShoppingList();
  const toggle = useToggleShoppingItem();

  const selected = lists.find(list => list.id === selectedId) ?? lists[0] ?? null;
  const accent = listAccent(selected?.color);
  const visibleItems = useMemo(() => selected?.items.filter(item => !hiddenIds.has(item.id)) ?? [], [selected, hiddenIds]);
  const openItems = visibleItems.filter(item => !item.isChecked);
  const checkedItems = visibleItems.filter(item => item.isChecked);
  const openTotal = lists.reduce((sum, list) => sum + list.items.filter(item => !item.isChecked).length, 0);

  useEffect(() => {
    if (!lists.length) return;
    const next = lists.some(list => list.id === selectedId) ? selectedId : lists[0].id;
    if (next !== selectedId) setSelectedId(next);
    if (params.get('liste') !== next) { const nextParams = new URLSearchParams(params); nextParams.set('liste', next); setParams(nextParams, { replace: true }); }
  }, [lists, selectedId, params, setParams]);

  useEffect(() => {
    if (!pendingAction) return undefined;
    setPendingSeconds(5);
    const interval = window.setInterval(() => setPendingSeconds(value => Math.max(0, value - 1)), 1000);
    const timeout = window.setTimeout(() => {
      const action = pendingAction;
      setPendingAction(null);
      const restore = () => setHiddenIds(current => { const next = new Set(current); action.kind === 'item' ? next.delete(action.item.id) : action.ids.forEach(id => next.delete(id)); return next; });
      if (action.kind === 'item') removeItem.mutate(action.item.id, { onError: cause => { restore(); setActionError(errorMessage(cause, 'Der Artikel konnte nicht gelöscht werden.')); } });
      else clearItems.mutate(action.listId, { onError: cause => { restore(); setActionError(errorMessage(cause, 'Die erledigten Artikel konnten nicht entfernt werden.')); } });
    }, 5000);
    return () => { window.clearInterval(interval); window.clearTimeout(timeout); };
  }, [pendingAction]);

  useEffect(() => {
    if (!toggleToast) return undefined;
    const interval = window.setInterval(() => setToggleToast(current => current ? { ...current, seconds: Math.max(0, current.seconds - 1) } : null), 1000);
    const timeout = window.setTimeout(() => setToggleToast(null), 4000);
    return () => { window.clearInterval(interval); window.clearTimeout(timeout); };
  }, [toggleToast?.item.id]);

  const selectList = (id: string) => { setSelectedId(id); const next = new URLSearchParams(params); next.set('liste', id); setParams(next, { replace: true }); };
  const scheduleDelete = (item: ShoppingItem) => {
    if (pendingAction) return;
    setMobileItem(null); setEditingId(null); setPendingSeconds(5); setHiddenIds(current => new Set(current).add(item.id)); setPendingAction({ kind: 'item', item });
  };
  const scheduleClear = () => {
    if (!selected || !checkedItems.length || pendingAction) return;
    const ids = checkedItems.map(item => item.id);
    setHiddenIds(current => new Set([...current, ...ids]));
    setPendingSeconds(5);
    setPendingAction({ kind: 'clear', listId: selected.id, count: ids.length, ids });
  };
  const undoPending = () => {
    if (!pendingAction) return;
    const action = pendingAction;
    setPendingAction(null);
    setHiddenIds(current => { const next = new Set(current); action.kind === 'item' ? next.delete(action.item.id) : action.ids.forEach(id => next.delete(id)); return next; });
  };
  const onToggled = (item: ShoppingItem) => setToggleToast({ item, seconds: 4, message: item.isChecked ? `${item.name} ist wieder offen` : `${item.name} ist im Wagen` });
  const undoToggle = async () => { if (!toggleToast) return; await toggle.mutateAsync(toggleToast.item.id); setToggleToast(null); };
  const renderEditor = (item: ShoppingItem) => <ShoppingItemEditor item={item} onCancel={() => setEditingId(null)} onDelete={scheduleDelete} onSaved={() => setEditingId(null)} />;

  if (query.isLoading) return <ShoppingLoading />;
  if (query.isError) return <Alert severity="error" action={<Button onClick={() => query.refetch()}>Nochmal</Button>}>Die Einkaufslisten konnten nicht geladen werden.</Alert>;
  if (!lists.length) return <ShoppingNoList canManage={canManage} onCreate={() => setListDialogOpen(true)} listDialogOpen={listDialogOpen} onCloseDialog={() => setListDialogOpen(false)} />;
  if (!selected) return null;

  return (
    <Box className="fh-shopping-page">
      <Stack className="fh-shopping-heading" direction="row" justifyContent="space-between" alignItems="flex-end" gap={2}>
        <Box><Typography className="fh-shopping-eyebrow">Einkauf · {lists.length} Listen · {openTotal} offen</Typography><Typography component="h1" className="fh-shopping-title">Was fehlt <em>noch?</em></Typography></Box>
        {canManage && <Button className="fh-shopping-new-list" variant="contained" startIcon={<AddRounded />} onClick={() => setListDialogOpen(true)}>Neue Liste</Button>}
      </Stack>
      <ShoppingListTabs lists={lists} selectedId={selected.id} canManage={canManage} onSelect={selectList} onCreate={() => setListDialogOpen(true)} />
      <Box className="fh-shopping-layout">
        <Stack className="fh-shopping-board" style={accent.css} gap={2.5}>
          <ShoppingQuickAdd listId={selected.id} accent={accent} onMobileOpen={() => setMobileAddOpen(true)} />
          {openItems.length === 0 ? <ShoppingEmptyState kind="all-done" /> : <Box className="fh-shopping-category-grid">{shoppingCategories.map(category => { const items = openItems.filter(item => item.category === category); if (!items.length) return null; return <ShoppingCategorySection key={category} category={category} items={items} accent={accent} editingId={desktop ? editingId : null} onEdit={item => desktop ? setEditingId(item.id) : mobile ? setMobileItem(item) : setEditingId(item.id)} onOpen={item => mobile && setMobileItem(item)} onDelete={scheduleDelete} onToggled={onToggled} renderEditor={renderEditor} />; })}</Box>}
          <ShoppingCartPanel items={checkedItems} accent={accent} canManage={canManage} onClear={scheduleClear} onDelete={scheduleDelete} onToggled={onToggled} />
        </Stack>
        <Stack className="fh-shopping-aside" gap={2}><ShoppingListCard list={selected} canManage={canManage} onDelete={() => setDeleteList(selected)} /></Stack>
      </Box>
      <ShoppingListDialog open={listDialogOpen} onClose={() => setListDialogOpen(false)} />
      <ShoppingListDeleteDialog list={deleteList} pending={removeList.isPending} onCancel={() => setDeleteList(null)} onConfirm={() => { if (deleteList) removeList.mutate(deleteList.id, { onSuccess: () => setDeleteList(null), onError: cause => setActionError(errorMessage(cause, 'Die Liste konnte nicht gelöscht werden.')) }); }} />
      <ShoppingItemSheet open={mobileAddOpen} listId={selected.id} item={null} accent={accent} onClose={() => setMobileAddOpen(false)} onDelete={scheduleDelete} />
      <ShoppingItemSheet open={Boolean(mobileItem)} listId={selected.id} item={mobileItem} accent={accent} onClose={() => setMobileItem(null)} onDelete={scheduleDelete} />
      {!desktop && !mobile && <Dialog open={Boolean(editingId)} onClose={() => setEditingId(null)} fullWidth maxWidth="sm"><Box className="fh-shopping-editor-dialog">{editingId && <ShoppingItemEditor item={visibleItems.find(item => item.id === editingId)!} onCancel={() => setEditingId(null)} onDelete={scheduleDelete} onSaved={() => setEditingId(null)} />}</Box></Dialog>}
      <UndoToast message={pendingAction?.kind === 'item' ? `„${pendingAction.item.name}“ gelöscht` : pendingAction ? `${pendingAction.count} Artikel aus dem Wagen entfernt` : null} seconds={pendingSeconds} onUndo={undoPending} />
      <UndoToast message={toggleToast?.message ?? null} seconds={toggleToast?.seconds ?? 0} onUndo={() => void undoToggle()} />
      {actionError && <Alert className="fh-shopping-action-error" severity="error" onClose={() => setActionError(null)}>{actionError}</Alert>}
    </Box>
  );
}

function ShoppingLoading() {
  return <Stack className="fh-shopping-loading" gap={2}><Skeleton variant="text" width="40%" height={56} /><Skeleton variant="rounded" height={64} /><Stack direction="row" gap={2}><Skeleton variant="rounded" height={180} sx={{ flex: 1 }} /><Skeleton variant="rounded" height={180} sx={{ flex: 1 }} /></Stack></Stack>;
}

function ShoppingNoList({ canManage, onCreate, listDialogOpen, onCloseDialog }: { canManage: boolean; onCreate: () => void; listDialogOpen: boolean; onCloseDialog: () => void }) {
  return <Box className="fh-shopping-page"><Stack className="fh-shopping-heading"><Typography className="fh-shopping-eyebrow">Einkauf · 0 Listen · 0 offen</Typography><Typography component="h1" className="fh-shopping-title">Was fehlt <em>noch?</em></Typography></Stack><ShoppingEmptyState kind={canManage ? 'no-list' : 'no-list-child'} onCreate={canManage ? onCreate : undefined} /><ShoppingListDialog open={listDialogOpen} onClose={onCloseDialog} /></Box>;
}

function errorMessage(cause: unknown, fallback: string) { return cause instanceof Error ? cause.message : fallback; }
