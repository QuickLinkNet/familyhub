import { useMediaQuery, useTheme } from '@mui/material';
import { useEffect, useRef, type ReactNode } from 'react';
import { ContextHelpLink } from '../../../components/atoms/ContextHelpLink';
import type { AdminField } from '../types/field';
import { StatusLamp } from './StatusLamp';

interface AdminPanelProps {
  field: AdminField;
  sentence: string;
  actions?: ReactNode;
  /** Hinweis über beiden Spalten. */
  notice?: ReactNode;
  side?: ReactNode;
  children: ReactNode;
}

/** Rahmen eines geöffneten Feldes: Lampe, Titel, ein Satz, Knöpfe und zwei Spalten. */
export function AdminPanel({ field, sentence, actions, notice, side, children }: AdminPanelProps) {
  const mobile = useMediaQuery(useTheme().breakpoints.down('sm'), { noSsr: true });
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!mobile) return;
    window.scrollTo(0, 0);
    title.current?.focus({ preventScroll: true });
  }, [mobile]);
  return (
    <section className="fh-glass fh-admin-panel" id="admin-panel" {...(mobile ? { 'aria-labelledby': 'admin-title' } : { role: 'tabpanel', 'aria-labelledby': `fuse-${field.id}` })}>
      <header>
        <StatusLamp state={field.state} icon={field.icon} />
        <div>
          <span><h2 id="admin-title" ref={title} tabIndex={-1}>{field.title}</h2>{field.helpTopic && <ContextHelpLink topic={field.helpTopic} about={field.title} />}</span>
          <p>{sentence}</p>
        </div>
        {actions && <div className="fh-admin-actions">{actions}</div>}
      </header>
      {notice}
      <div className={`fh-admin-columns${side ? '' : ' is-single'}`}><div>{children}</div>{side && <div className="fh-admin-side">{side}</div>}</div>
    </section>
  );
}

/** Überschrift eines Abschnitts mit erklärendem Satz. */
export const PanelPart = ({ title, text }: { title: string; text?: string }) => <div className="fh-panel-part"><h3>{title}</h3>{text && <p>{text}</p>}</div>;
