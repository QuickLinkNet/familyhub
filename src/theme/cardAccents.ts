import { memberPalette, type MemberPaletteEntry } from './memberPalette';
import { accentCss } from './paletteAccent';

/** Farben nur für Karten und Magnete (Spec 23 §2, Spec 33 §2). Personen können sie nicht wählen. */
const cardOnly: MemberPaletteEntry[] = [
  { id: 'navy', label: 'Marine', base: '#6B7AA6', avatar: '#5F6E99', text: '#435282', soft: '#E2E6F1', night: '#B7C2E4' },
  { id: 'lagoon', label: 'Lagune', base: '#5FA3A1', avatar: '#4B8F8D', text: '#2F6B69', soft: '#DCEEED', night: '#9FD0CE' },
  { id: 'moss', label: 'Moos', base: '#A3BD62', avatar: '#84A03F', text: '#5C7A33', soft: '#EDF3DA', night: '#C6D690' },
];

export type CardAccentId = 'butter' | 'plum' | 'rose' | 'clay' | 'sage' | 'dove' | 'navy' | 'lagoon' | 'moss';

const entries = new Map([...memberPalette, ...cardOnly].map(entry => [entry.id, accentCss(entry)]));

/** Farbe einer Kartengruppe als `--accent-*` für die Styles. */
export const cardAccent = (id: CardAccentId) => entries.get(id);
