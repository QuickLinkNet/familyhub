import { DeleteOutlineRounded } from '@mui/icons-material';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, Typography } from '@mui/material';
import type { ShoppingList } from '../types/shopping';

interface ShoppingListDeleteDialogProps {
  list: ShoppingList | null;
  pending?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ShoppingListDeleteDialog({ list, pending, onCancel, onConfirm }: ShoppingListDeleteDialogProps) {
  return (
    <Dialog open={Boolean(list)} onClose={pending ? undefined : onCancel} fullWidth maxWidth="xs">
      <DialogTitle>Liste löschen?</DialogTitle>
      <DialogContent>
        <Typography>„{list?.name}“ und alle {list?.items.length ?? 0} Artikel verschwinden für alle. Das lässt sich nicht rückgängig machen.</Typography>
        {list && <Stack className="fh-shopping-delete-preview" direction="row" gap={1} alignItems="center"><span>{list.icon}</span><strong>{list.name}</strong><span>{list.items.length}</span></Stack>}
      </DialogContent>
      <DialogActions><Button onClick={onCancel} disabled={pending}>Behalten</Button><Button color="error" variant="contained" startIcon={<DeleteOutlineRounded />} onClick={onConfirm} disabled={pending}>Liste löschen</Button></DialogActions>
    </Dialog>
  );
}
