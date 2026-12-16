import { memberPalette, resolveMemberColor, type MemberPaletteEntry } from './memberPalette';

export interface PaletteAccent extends MemberPaletteEntry {
  css: Record<string, string>;
}

/** Palettenton zu einer gespeicherten Farbe, auch zu alten Werten. `css` gibt ihn als `--accent-*` an die Styles weiter. */
export function paletteAccent(color: string | null | undefined): PaletteAccent {
  const resolved = resolveMemberColor(color ?? '');
  const entry = memberPalette.find(item => item.base.toLowerCase() === resolved.toLowerCase()) ?? memberPalette.find(item => item.id === 'sage')!;
  return {
    ...entry,
    css: {
      '--accent-base': entry.base,
      '--accent-avatar': entry.avatar,
      '--accent-text': entry.text,
      '--accent-soft': entry.soft,
      '--accent-night': entry.night,
    },
  };
}
