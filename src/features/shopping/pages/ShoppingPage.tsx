import { AddRounded } from '@mui/icons-material';
import { Alert, Box, Button, Dialog, useMediaQuery, useTheme } from '@mui/material';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarcodeIcon } from '../../../components/atoms/BarcodeIcon';
import { PageHeading } from '../../../components/molecules/PageHeading';
import { UndoToast } from '../../../components/molecules/UndoToast';
import { paletteAccent } from '../../../theme/paletteAccent';
import { errorMessage } from '../../../utils/errorMessage';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { ScannerDialog } from '../../scanner/components/ScannerDialog';
import { wakeBeep } from '../../scanner/utils/beep';
import { ShoppingCartPanel } from '../components/ShoppingCartPanel';
import { ShoppingCategories } from '../components/ShoppingCategories';
import { ShoppingEmptyState } from '../components/ShoppingEmptyState';
import { ShoppingItemEditor } from '../components/ShoppingItemEditor';
import { ShoppingItemSheet } from '../components/ShoppingItemSheet';
import { ShoppingListDeleteDialog } from '../components/ShoppingListDeleteDialog';
import { ShoppingListDialog } from '../components/ShoppingListDialog';
import { ShoppingListTabs } from '../components/ShoppingListTabs';
import { ShoppingLoading } from '../components/ShoppingLoading';
import { ShoppingQuickAdd } from '../components/ShoppingQuickAdd';
import { ShoppingSide } from '../components/ShoppingSide';
import { useCheckedNotice } from '../hooks/useCheckedNotice';
import { useDeferredShoppingActions } from '../hooks/useDeferredShoppingActions';
import { useSelectedList } from '../hooks/useSelectedList';
import { useDeleteShoppingList, useShoppingLists } from '../hooks/useShopping';
import type { ShoppingItem, ShoppingList } from '../types/shopping';

type Overlay = { kind: 'new-list' | 'add' | 'scan' } | { kind: 'delete-list'; list: ShoppingList };

export function ShoppingPage() {
  const query = useShoppingLists();
  const { isAdult: canManage } = useCurrentUser();
  const navigate = useNavigate();
  const { breakpoints } = useTheme();
  /** Erst hier sind die Spalten breit genug, um direkt in der Liste zu bearbeiten. */
  const isWide = useMediaQuery(breakpoints.up('xl'));
  const isMobile = useMediaQuery(breakpoints.down('sm'));
  const hasTouch = useMediaQuery('(pointer: coarse)');
  const lists = query.data ?? [];
  const { selected, select } = useSelectedList(lists);
  const [overlay, setOverlay] = useState<Overlay | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const removeList = useDeleteShoppingList();
  const deferred = useDeferredShoppingActions();
  const onToggleError = (cause: unknown) => setError(errorMessage(cause, 'Der Artikel konnte nicht aktualisiert werden.'));
  const checkedNotice = useCheckedNotice(onToggleError);

  const close = () => setOverlay(null);
  const scan = () => { wakeBeep(); setOverlay({ kind: 'scan' }); };
  const newListDialog = <ShoppingListDialog open={overlay?.kind === 'new-list'} onClose={close} />;
  if (query.isLoading) return <ShoppingLoading />;
  if (query.isError) return <Alert severity="error" action={<Button onClick={() => query.refetch()}>Nochmal</Button>}>Die Einkaufslisten konnten nicht geladen werden.</Alert>;
  if (!selected) return (
    <Box className="fh-shopping-page">
      <PageHeading eyebrow="Einkauf · 0 Listen · 0 offen" title="Was fehlt" accent="noch?" />
      <ShoppingEmptyState kind={canManage ? 'no-list' : 'no-list-child'} onCreate={canManage ? () => setOverlay({ kind: 'new-list' }) : undefined} />
      {newListDialog}
    </Box>
  );

  const accent = paletteAccent(selected.color);
  const items = selected.items.filter(item => !deferred.hidden.has(item.id));
  const openItems = items.filter(item => !item.isChecked);
  const checkedItems = items.filter(item => item.isChecked);
  const openTotal = lists.reduce((sum, list) => sum + list.items.filter(item => !item.isChecked).length, 0);
  const editing = items.find(item => item.id === editingId) ?? null;
  const stopEditing = () => setEditingId(null);
  const remove = (item: ShoppingItem) => { stopEditing(); deferred.requestItem(item); };
  const renderEditor = (item: ShoppingItem) => <ShoppingItemEditor item={item} onCancel={stopEditing} onDelete={remove} onSaved={stopEditing} />;
  const rowActions = { accent, onToggled: checkedNotice.onToggled, onToggleError };

  return (
    <Box className="fh-shopping-page">
      <PageHeading
        eyebrow={`Einkauf · ${lists.length} Listen · ${openTotal} offen`}
        eyebrowMobile={`Einkauf · ${openTotal} offen`}
        title="Was fehlt"
        accent="noch?"
        actions={!isMobile && <>
          {canManage && <Button variant="outlined" startIcon={<AddRounded />} onClick={() => setOverlay({ kind: 'new-list' })}>Neue Liste</Button>}
          {hasTouch
            ? <Button variant="contained" startIcon={<BarcodeIcon />} onClick={scan}>Scannen</Button>
            : <Button variant="contained" startIcon={<BarcodeIcon />} onClick={() => navigate('/help/startklar')}>Handy als Scanner</Button>}
        </>}
      />
      <ShoppingListTabs lists={lists} selectedId={selected.id} canManage={canManage} onSelect={select} onCreate={() => setOverlay({ kind: 'new-list' })} />
      <Box className="fh-shopping-layout">
        <Box id={`shopping-panel-${selected.id}`} className="fh-shopping-board" role="tabpanel" aria-labelledby={`shopping-tab-${selected.id}`} style={accent.css}>
          <ShoppingQuickAdd listId={selected.id} accent={accent} onMobileOpen={() => setOverlay({ kind: 'add' })} onScan={scan} />
          {openItems.length ? <ShoppingCategories items={openItems} editingId={isWide ? editingId : null} onOpen={item => setEditingId(item.id)} renderEditor={renderEditor} {...rowActions} /> : <ShoppingEmptyState kind="all-done" />}
          <ShoppingCartPanel items={checkedItems} canManage={canManage} onClear={() => deferred.requestClear(selected.id, checkedItems.map(item => item.id))} {...rowActions} />
        </Box>
        <ShoppingSide list={selected} canManage={canManage} onDelete={() => setOverlay({ kind: 'delete-list', list: selected })} />
      </Box>
      {newListDialog}
      <ShoppingListDeleteDialog list={overlay?.kind === 'delete-list' ? overlay.list : null} pending={removeList.isPending} onCancel={close} onConfirm={() => { if (overlay?.kind === 'delete-list') removeList.mutate(overlay.list.id, { onSuccess: close, onError: cause => setError(errorMessage(cause, 'Die Liste konnte nicht gelöscht werden.')) }); }} />
      <ShoppingItemSheet open={overlay?.kind === 'add'} listId={selected.id} item={null} accent={accent} onClose={close} onDelete={remove} />
      <ShoppingItemSheet open={isMobile && editing !== null} listId={selected.id} item={editing} accent={accent} onClose={stopEditing} onDelete={remove} />
      {!isWide && !isMobile && <Dialog open={editing !== null} onClose={stopEditing} fullWidth maxWidth="sm"><Box className="fh-shopping-editor-dialog">{editing && renderEditor(editing)}</Box></Dialog>}
      {overlay?.kind === 'scan' && <ScannerDialog lists={lists} list={selected} onList={select} onClose={close} />}
      <UndoToast message={deferred.message} seconds={deferred.seconds} onUndo={deferred.undo} onPauseChange={deferred.setPaused} />
      <UndoToast message={checkedNotice.message} seconds={checkedNotice.seconds} onUndo={checkedNotice.undo} onPauseChange={checkedNotice.setPaused} />
      {(error || deferred.error) && <Alert className="fh-shopping-action-error" severity="error" onClose={() => { setError(null); deferred.clearError(); }}>{error || deferred.error}</Alert>}
    </Box>
  );
}
