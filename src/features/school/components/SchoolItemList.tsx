import { AssignmentTurnedInRounded } from '@mui/icons-material';
import { Stack, Typography } from '@mui/material';
import type { SchoolItem } from '../types/school';
import { SchoolItemCard } from './SchoolItemCard';

interface Props { items: SchoolItem[]; currentUserId?: string; isAdult: boolean; onToggle: (item: SchoolItem) => void; onEdit: (item: SchoolItem) => void }

export function SchoolItemList({ items, currentUserId, isAdult, onToggle, onEdit }: Props) {
  const open = items.filter(item => !item.completedAt); const done = items.filter(item => item.completedAt);
  return <section className="fh-school-items"><Stack className="fh-school-section-heading" direction="row" justifyContent="space-between" alignItems="center"><Stack direction="row" alignItems="center" gap={1}><AssignmentTurnedInRounded /><Typography className="fh-school-card-title">Hausaufgaben & Tests</Typography></Stack><Typography className="fh-school-count">{open.length} offen</Typography></Stack>{open.length ? <Stack spacing={1}>{open.map(item => <SchoolItemCard key={item.id} item={item} canManage={isAdult} canToggle={isAdult || item.member.id === currentUserId} onToggle={() => onToggle(item)} onEdit={() => onEdit(item)} />)}</Stack> : <div className="fh-school-empty-state"><AssignmentTurnedInRounded /><Typography>Alles erledigt – der Kopf ist frei.</Typography></div>}{done.length > 0 && <details className="fh-school-completed"><summary>Erledigt ({done.length})</summary><Stack spacing={1} mt={1}>{done.map(item => <SchoolItemCard key={item.id} item={item} canManage={isAdult} canToggle={isAdult || item.member.id === currentUserId} onToggle={() => onToggle(item)} onEdit={() => onEdit(item)} />)}</Stack></details>}</section>;
}
