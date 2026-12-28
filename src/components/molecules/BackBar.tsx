import { useContext } from 'react';
import { BackLink } from '../atoms/BackLink';
import { HeadActionsSlot } from './headActionsSlot';

/** Kopf einer geöffneten Ansicht: links zurück, rechts dasselbe wie in jedem Seitenkopf. */
export function BackBar({ to, children }: { to: string; children: string }) {
  const HeadActions = useContext(HeadActionsSlot);
  return (
    <div className="fh-back-bar">
      <BackLink to={to}>{children}</BackLink>
      {HeadActions && <div className="fh-page-actions"><HeadActions /></div>}
    </div>
  );
}
