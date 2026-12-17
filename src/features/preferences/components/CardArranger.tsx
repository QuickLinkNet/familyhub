import { AddRounded, ArrowBackRounded, ArrowForwardRounded, DragIndicatorRounded, VisibilityOffOutlined } from '@mui/icons-material';
import { ButtonBase, IconButton } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ActionMenu } from '../../../components/organisms/ActionMenu';
import { useTimedMessage } from '../../../hooks/useTimedMessage';
import type { PreferenceOption } from '../constants/profilePreferences';
import { useCardDrag } from '../hooks/useCardDrag';

interface CardArrangerProps<T extends string> {
  label: string;
  options: PreferenceOption<T>[];
  /** Gespeicherte Karten in ihrer Reihenfolge. Unbekannte bleiben am Ende erhalten. */
  value: T[];
  look: 'dashboard' | 'wall';
  onChange: (value: T[]) => void;
  onHidden: (label: string, previous: T[]) => void;
}

/** Vorschau zum Sortieren: Antippen blendet aus, Ziehen oder der Griff verschiebt. */
export function CardArranger<T extends string>({ label, options, value, look, onChange, onHidden }: CardArrangerProps<T>) {
  const find = (id: T) => options.find(option => option.id === id);
  const shown = value.filter(find);
  const foreign = value.filter(id => !find(id));
  const off = options.filter(option => !value.includes(option.id));
  const [menu, setMenu] = useState<{ anchor: HTMLElement; id: T } | null>(null);
  const [notice, setNotice] = useTimedMessage(5000);
  const [spoken, setSpoken] = useState('');
  const list = useRef<HTMLUListElement>(null);
  const refocus = useRef<T | null>(null);

  const arrange = (ids: T[], moved?: T) => {
    if (moved) setSpoken(`${find(moved)?.label}, Platz ${ids.indexOf(moved) + 1} von ${ids.length}`);
    onChange([...ids, ...foreign]);
  };
  const drag = useCardDrag(shown, arrange);
  const move = (id: T, step: number) => {
    const from = shown.indexOf(id);
    const to = from + step;
    if (to < 0 || to >= shown.length) return;
    const next = shown.filter(other => other !== id);
    next.splice(to, 0, id);
    refocus.current = id;
    arrange(next, id);
  };
  const hide = (id: T) => {
    if (shown.length === 1) { setNotice('Eine Karte bleibt immer sichtbar.'); return; }
    arrange(shown.filter(other => other !== id));
    onHidden(find(id)?.label ?? '', value);
  };
  const onHandleKey = (event: KeyboardEvent, id: T) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    move(id, step);
  };
  // Beim Umsortieren verliert der Griff sonst den Fokus.
  useEffect(() => {
    if (!refocus.current) return;
    list.current?.querySelector<HTMLElement>(`[data-card="${refocus.current}"] .fh-arranger-handle`)?.focus();
    refocus.current = null;
  }, [value]);

  return (
    <div className={`fh-arranger is-${look}`}>
      <ul ref={list} className="fh-arranger-cards" aria-label={`${label}: sichtbare Karten`}>
        {drag.order.map(id => {
          const option = find(id);
          if (!option) return null;
          const { Icon } = option;
          return (
            <li key={id} data-card={id} className={drag.dragging === id ? 'is-dragging' : undefined}>
              <ButtonBase className="fh-arranger-card" aria-pressed aria-label={`${option.label}, sichtbar`} onPointerDown={event => drag.start(event, id, false)} onClick={() => { if (!drag.ignoreClick()) hide(id); }}>
                <Icon /><b>{option.label}</b>
              </ButtonBase>
              <IconButton
                className="fh-arranger-handle"
                aria-label={`${option.label} verschieben`}
                aria-haspopup="menu"
                onPointerDown={event => drag.start(event, id, true)}
                onKeyDown={event => onHandleKey(event, id)}
                onClick={event => { if (!drag.ignoreClick()) setMenu({ anchor: event.currentTarget, id }); }}
              ><DragIndicatorRounded /></IconButton>
            </li>
          );
        })}
      </ul>
      {notice && <p className="fh-form-hint" role="status">{notice}</p>}
      {off.length > 0 && (
        <div className="fh-arranger-off" role="group" aria-label={`${label}: ausgeblendete Karten`}>
          <span>Aus</span>
          {off.map(option => <ButtonBase key={option.id} className="fh-arranger-add" aria-pressed={false} aria-label={`${option.label} einblenden`} onClick={() => arrange([...shown, option.id], option.id)}><AddRounded />{option.label}</ButtonBase>)}
        </div>
      )}
      <span style={visuallyHidden} aria-live="polite">{spoken}</span>
      <ActionMenu
        anchor={menu?.anchor ?? null}
        eyebrow={label}
        title={(menu && find(menu.id)?.label) ?? ''}
        onClose={() => setMenu(null)}
        actions={menu ? [
          { label: 'Nach vorne', Icon: ArrowBackRounded, action: () => move(menu.id, -1), visible: shown.indexOf(menu.id) > 0 },
          { label: 'Nach hinten', Icon: ArrowForwardRounded, action: () => move(menu.id, 1), visible: shown.indexOf(menu.id) < shown.length - 1 },
          { label: 'Ausblenden', Icon: VisibilityOffOutlined, action: () => hide(menu.id) },
        ] : []}
      />
    </div>
  );
}
