import { atelierPreset } from './atelier/atelierPreset';
import { createFamilyHubTheme } from './createFamilyHubTheme';

/** Das eine Design von FamilyHub: `standard` für Hell und Dunkel, `night` für die Nacht. */
export const appThemes = createFamilyHubTheme(atelierPreset);
export const schemeColors = atelierPreset.schemes;
