// Ziel: src/theme/atelier/atelierPreset.ts
// Passt 1:1 auf das bestehende Interface ThemePreset (src/theme/tokens/types.ts).
// Die erweiterten Atelier-Tokens (Glas, Highlight, Urgent, Notes, Member-Palette, Schriften)
// liegen in src/theme/atelier/atelierTokens.ts (aus tokens/atelier.tokens.json generiert)
// und als CSS-Variablen in src/styles/atelier.css (siehe tokens/atelier.css).
import type { ThemePreset } from '../tokens/types';

export const atelierPreset: ThemePreset = {
  id: 'atelier',
  label: 'Atelier',
  typography: {
    fontFamily: '"Nunito Sans Variable", "Nunito Sans", "Segoe UI", system-ui, -apple-system, sans-serif',
    headingWeight: 800,
    headingWeights: { h3: 400, h4: 400, h5: 800, h6: 700 } // h3/h4 = Instrument Serif (siehe createFamilyHubTheme-Erweiterung)
  },
  schemes: {
    light: {
      background: { canvas: '#F2EEE4', surface: '#F8F5EE', subtle: '#ECE7DC', elevated: '#FBF9F4' },
      text: { primary: '#26302A', secondary: '#5D6861' },
      action: { primary: '#3F5E4C', primaryDark: '#26332B', primarySoft: '#E2ECE5', onPrimary: '#FBF9F4' },
      accent: { clay: '#A9624A', clayDark: '#8F4F3A', claySoft: '#F3E3D8' },
      border: { strong: '#7B8A80', divider: 'rgba(38, 48, 42, 0.10)' },
      focus: { ring: '#205D95' },
      status: { success: '#3F6B50', warning: '#8A6418', error: '#A83E30', info: '#56718C' }
    },
    dark: {
      background: { canvas: '#151C18', surface: '#222C27', subtle: '#1E2723', elevated: '#28332D' },
      text: { primary: '#ECE8DD', secondary: '#B3BCB3' },
      action: { primary: '#9CC4A8', primaryDark: '#7EA48B', primarySoft: '#2B3D33', onPrimary: '#13201A' },
      accent: { clay: '#E2A98C', clayDark: '#D79A7B', claySoft: '#3D2E27' },
      border: { strong: '#7B8A80', divider: 'rgba(236, 232, 221, 0.10)' },
      focus: { ring: '#B5DBFF' },
      status: { success: '#9CC4A8', warning: '#E7C98A', error: '#EEA79C', info: '#A0B6CE' }
    },
    night: {
      background: { canvas: '#0F1512', surface: '#18201C', subtle: '#151C18', elevated: '#1E2723' },
      text: { primary: '#E6DFCF', secondary: '#AAB2A6' },
      action: { primary: '#B5D2BC', primaryDark: '#88B593', primarySoft: '#24342B', onPrimary: '#102117' },
      accent: { clay: '#E2A98C', clayDark: '#D79A7B', claySoft: '#3A2A23' },
      border: { strong: '#6B766F', divider: 'rgba(230, 223, 207, 0.08)' },
      focus: { ring: '#C7D9F9' },
      status: { success: '#A2CEAE', warning: '#E7C98A', error: '#E9AAA2', info: '#A9CCE2' }
    }
  },
  radius: { xs: 8, sm: 12, md: 18, lg: 26, xl: 34, pill: 999 },
  touchTarget: 44,
  motion: { fast: 140, normal: 220, slow: 360, easing: 'cubic-bezier(.2, 0, 0, 1)' },
  shadow: {
    card: '0 1px 0 rgba(255,255,255,.85) inset, 0 20px 50px -30px rgba(50,70,55,.45), 0 2px 6px rgba(50,70,55,.05)',
    floating: '0 24px 60px -24px rgba(40,60,48,.45), 0 4px 12px rgba(40,60,48,.08)'
  }
};

// Hinweis touchTarget: MUI-Buttons bekommen minHeight 44 (WCAG 2.5.5 AAA-nah, Apple HIG).
// Im Wandmodus (presentation === 'wall') wird per CSS auf 56 erhöht (siehe atelier.css).
