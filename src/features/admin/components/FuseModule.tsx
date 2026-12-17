import { ChevronRightRounded } from '@mui/icons-material';
import type { AdminField } from '../types/field';
import { StatusLamp } from './StatusLamp';

export const moduleLabel = (field: AdminField) => [field.title, field.state === 'warn' && 'braucht dich', field.text].filter(Boolean).join(', ');

/** Inhalt eines Feldes im Schaltkasten. */
export function FuseModule({ field }: { field: AdminField }) {
  return (
    <>
      <StatusLamp state={field.state} icon={field.icon} />
      <span className="fh-fuse-text"><b>{field.title}</b><small className={field.state === 'warn' ? 'is-warn' : undefined}>{field.text}</small></span>
      <ChevronRightRounded className="fh-fuse-arrow" aria-hidden="true" />
    </>
  );
}
