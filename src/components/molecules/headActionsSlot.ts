import { createContext, type ComponentType } from 'react';
import type { MenuAction } from './menuAction';

export interface HeadActionsProps {
  /** Seltene Aktionen der Seite. Am Handy stehen sie in den drei Punkten über dem Profil, sonst als Knöpfe im Kopf. */
  menuActions?: MenuAction[];
}

/**
 * Was in jedem Seitenkopf ganz rechts steht. Die App-Hülle füllt den Platz einmal für alle Seiten.
 * Ohne Hülle (Wand, geteilte Links) und für Kinder bleibt er leer.
 */
export const HeadActionsSlot = createContext<ComponentType<HeadActionsProps> | null>(null);
