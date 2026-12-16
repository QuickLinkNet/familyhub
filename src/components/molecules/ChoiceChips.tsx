import { Box, ButtonBase } from '@mui/material';
import { useRef, type KeyboardEvent, type ReactNode } from 'react';

export interface Choice<T extends string> {
  value: T;
  label: ReactNode;
  /** Vorlesetext, falls das Label nicht genügt. */
  name?: string;
  icon?: ReactNode;
  count?: number;
  disabled?: boolean;
}

interface ChoiceChipsProps<T extends string> {
  label: string;
  options: Choice<T>[];
  value: T;
  onChange: (value: T) => void;
  /** pill = Chips in einer Reihe, tile = Kacheln mit Symbol, swatch = nur Symbol. */
  variant?: 'pill' | 'tile' | 'swatch';
  /** Eine Zeile zum Wischen statt Umbruch. */
  scroll?: boolean;
  className?: string;
}

/** Auswahl genau eines Werts. Pfeiltasten wechseln, nur der gewählte Chip liegt in der Tab-Reihenfolge. */
export function ChoiceChips<T extends string>({ label, options, value, onChange, variant = 'pill', scroll = false, className }: ChoiceChipsProps<T>) {
  const group = useRef<HTMLDivElement>(null);
  const activeIndex = Math.max(0, options.findIndex(option => option.value === value));
  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    let index = activeIndex;
    do index = (index + step + options.length) % options.length; while (options[index].disabled && index !== activeIndex);
    onChange(options[index].value);
    const next = group.current?.querySelectorAll<HTMLElement>('[role="radio"]')[index];
    next?.focus();
    next?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };
  return (
    <Box ref={group} className={`fh-choices is-${variant}${scroll ? ' is-scroll' : ''}${className ? ` ${className}` : ''}`} role="radiogroup" aria-label={label} onKeyDown={onKeyDown}>
      {options.map((option, index) => (
        <ButtonBase
          key={option.value}
          className={`fh-choice${option.value === value ? ' is-selected' : ''}`}
          role="radio"
          aria-checked={option.value === value}
          aria-label={option.name}
          tabIndex={index === activeIndex ? 0 : -1}
          disabled={option.disabled}
          onClick={() => onChange(option.value)}
        >
          {option.icon}
          {option.label !== null && <span>{option.label}</span>}
          {option.count !== undefined && <span className="fh-choice-count">{option.count}</span>}
        </ButtonBase>
      ))}
    </Box>
  );
}
