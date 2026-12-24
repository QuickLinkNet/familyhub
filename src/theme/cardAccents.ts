import { memberPalette, type MemberPaletteEntry } from './memberPalette';
import { accentCss } from './paletteAccent';

/** Gedecktes Dunkelblau, nur für die Kartengruppe „Benehmen“ (Spec 23 §2). Personen können es nicht wählen. */
const navy: MemberPaletteEntry = { id: 'navy', label: 'Marine', base: '#6B7AA6', avatar: '#5F6E99', text: '#435282', soft: '#E2E6F1', night: '#B7C2E4' };

export type CardAccentId = 'butter' | 'plum' | 'rose' | 'clay' | 'sage' | 'dove' | 'navy';

const entries = new Map([...memberPalette, navy].map(entry => [entry.id, accentCss(entry)]));

/** Farbe einer Kartengruppe als `--accent-*` für die Styles. */
export const cardAccent = (id: CardAccentId) => entries.get(id);
