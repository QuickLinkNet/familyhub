import { memberPalette, resolveMemberColor, type MemberPaletteEntry } from './memberPalette';

export interface PaletteAccent extends MemberPaletteEntry {
  css: Record<string, string>;
}

/** Sechs Farben für Ziele und Belohnungen: Ton, Salbei, Taube, Pflaume, Butter, Rose. */
export const accentColors = ['#C98B6B', '#6F9A7E', '#7A93AD', '#9B7AA6', '#D4AD55', '#D98A8A'] as const;

/** Ein Farbeintrag als `--accent-*` für die Styles. */
export const accentCss = (entry: MemberPaletteEntry): Record<string, string> => ({
  '--accent-base': entry.base,
  '--accent-avatar': entry.avatar,
  '--accent-text': entry.text,
  '--accent-soft': entry.soft,
  '--accent-night': entry.night,
});

/** Palettenton zu einer gespeicherten Farbe, auch zu alten Werten. `css` gibt ihn als `--accent-*` an die Styles weiter. */
export function paletteAccent(color: string | null | undefined): PaletteAccent {
  const resolved = resolveMemberColor(color ?? '');
  const entry = memberPalette.find(item => item.base.toLowerCase() === resolved.toLowerCase()) ?? memberPalette.find(item => item.id === 'sage')!;
  return { ...entry, css: accentCss(entry) };
}
