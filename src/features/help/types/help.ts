import type { SvgIconComponent } from '@mui/icons-material';

export type HelpFrame = 'phone' | 'desk' | 'calendar' | 'sheet' | 'server';

/** Zeichnung aus Rahmen, Symbol und Marke. Nur der Kalender hat drei eigene Bilder. */
export type HelpPicture = { frame: HelpFrame; icon: SvgIconComponent; badge: SvgIconComponent } | 'views' | 'people' | 'private';

export interface HelpStepData {
  title: string;
  text: string;
  picture: HelpPicture;
}

export interface HelpTopic {
  id: string;
  title: string;
  summary: string;
  icon: SvgIconComponent;
  /** Genau drei Schritte, so viele Flächen hat das Faltblatt. */
  steps: [HelpStepData, HelpStepData, HelpStepData];
  action?: { label: string; to: string };
  warning?: string;
  /** Nennt die Quelle fremder Daten, wie ihr Anbieter es verlangt. */
  credits?: { logo?: { src: string; alt: string }; text: string; label: string; href: string };
  adultsOnly?: boolean;
  adminOnly?: boolean;
}
