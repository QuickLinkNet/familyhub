import { currentPreset } from './current';
import { morgenruhePreset } from './morgenruhe';
import { atelierPreset } from './atelier';

export const themePresets = {
  current: currentPreset,
  morgenruhe: morgenruhePreset,
  atelier: atelierPreset
} as const;

export type ThemePresetId = keyof typeof themePresets;
export const defaultThemePresetId: ThemePresetId = 'atelier';
