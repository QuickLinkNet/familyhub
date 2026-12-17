import { Skeleton } from '@mui/material';
import { useRef, type KeyboardEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { fieldIds, type AdminField, type FieldId } from '../types/field';
import { FuseModule, moduleLabel } from './FuseModule';

interface FuseBoxProps {
  fields: AdminField[];
  loading: boolean;
  selected?: FieldId;
  /** Am Handy führt jedes Feld zu einer eigenen Ansicht. */
  asLinks: boolean;
  onSelect: (id: FieldId) => void;
}

const Case = ({ children }: { children: ReactNode }) => <div className="fh-fuse-box">{children}{[1, 2, 3, 4].map(screw => <i key={screw} aria-hidden="true" />)}</div>;

/** Der Schaltkasten: sieben Felder mit Lampe, eines davon ist gewählt. */
export function FuseBox({ fields, loading, selected, asLinks, onSelect }: FuseBoxProps) {
  const list = useRef<HTMLDivElement>(null);
  if (loading) {
    return <Case><div className="fh-fuses" role="status" aria-label="Administration wird geladen">{fieldIds.map(id => <span key={id} className="fh-fuse"><Skeleton variant="circular" /><Skeleton variant="rounded" /></span>)}</div></Case>;
  }
  if (asLinks) {
    return <Case><nav className="fh-fuses" aria-label="Bereiche der Administration">{fields.map(field => <Link key={field.id} className="fh-fuse" to={`/admin?feld=${field.id}`} aria-label={moduleLabel(field)}><FuseModule field={field} /></Link>)}</nav></Case>;
  }
  const onKeyDown = (event: KeyboardEvent) => {
    const at = fields.findIndex(field => field.id === selected);
    const next = { ArrowRight: at + 1, ArrowDown: at + 1, ArrowLeft: at - 1, ArrowUp: at - 1, Home: 0, End: fields.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const index = (next + fields.length) % fields.length;
    onSelect(fields[index].id);
    list.current?.querySelectorAll<HTMLElement>('[role="tab"]')[index]?.focus();
  };
  return (
    <Case>
      <div ref={list} className="fh-fuses" role="tablist" aria-label="Bereiche der Administration" onKeyDown={onKeyDown}>
        {fields.map(field => (
          <button key={field.id} type="button" className="fh-fuse" role="tab" id={`fuse-${field.id}`} aria-controls="admin-panel" aria-selected={field.id === selected} aria-label={moduleLabel(field)} tabIndex={field.id === selected ? 0 : -1} onClick={() => onSelect(field.id)}>
            <FuseModule field={field} />
          </button>
        ))}
      </div>
    </Case>
  );
}
