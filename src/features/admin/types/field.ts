import type { SvgIconComponent } from '@mui/icons-material';
import type { RunAction } from '../../../hooks/useActionFeedback';

export const fieldIds = ['google', 'links', 'ferien', 'nachrichten', 'wand', 'sicherung', 'design'] as const;
export type FieldId = (typeof fieldIds)[number];

/** ok = läuft, warn = braucht dich, off = aus oder nicht erreichbar. */
export type LampState = 'ok' | 'warn' | 'off';
export interface FieldStatus { state: LampState; text: string }

export interface AdminField extends FieldStatus {
  id: FieldId;
  title: string;
  icon: SvgIconComponent;
  helpTopic?: string;
  failed: boolean;
}

/** Was jedes geöffnete Feld bekommt. */
export interface FieldPanelProps<T> { field: AdminField; data: T; now: Date; run: RunAction }
