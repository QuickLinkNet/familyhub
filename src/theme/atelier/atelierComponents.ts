import type { ThemeOptions } from '@mui/material/styles';

const glassSurface = {
  backgroundColor: 'var(--fh-glass-bg)',
  backgroundImage: 'none',
  border: '1px solid var(--fh-glass-border)',
  boxShadow: 'var(--fh-shadow-card)',
  backdropFilter: 'blur(22px)',
  WebkitBackdropFilter: 'blur(22px)'
};

/** MUI component contract for the Atelier preset only. */
export function atelierComponents(): ThemeOptions['components'] {
  return {
    MuiCssBaseline: {
      styleOverrides: {
        body: { backgroundColor: 'var(--fh-canvas)', color: 'var(--fh-text-primary)' },
        '*:focus-visible': {
          outline: '3px solid var(--fh-focus-ring)',
          outlineOffset: 2
        },
        'main#main-content:focus': { outline: 'none' }
      }
    },
    MuiTypography: {
      styleOverrides: {
        h1: { fontFamily: 'var(--fh-display-family)', fontWeight: 400, letterSpacing: '-0.03em' },
        h2: { fontFamily: 'var(--fh-display-family)', fontWeight: 400, letterSpacing: '-0.025em' },
        h3: { fontFamily: 'var(--fh-display-family)', fontWeight: 400, letterSpacing: '-0.02em' },
        h4: { fontFamily: 'var(--fh-display-family)', fontWeight: 400 },
        h5: { fontWeight: 800 },
        h6: { fontWeight: 700 }
      }
    },
    MuiPaper: { styleOverrides: { root: { ...glassSurface, borderRadius: 26 } } },
    MuiCard: {
      styleOverrides: {
        root: { ...glassSurface, borderRadius: 26, overflow: 'hidden' }
      }
    },
    MuiButton: {
      styleOverrides: {
        root: { minHeight: 44, borderRadius: 999, textTransform: 'none', fontWeight: 700 },
        containedPrimary: {
          color: 'var(--fh-login-cta-text)',
          background: 'var(--fh-highlight-gradient)',
          boxShadow: 'var(--fh-shadow-floating)',
          '&:hover': { background: 'var(--fh-highlight-gradient)', filter: 'brightness(1.05)' }
        },
        outlined: { borderColor: 'var(--fh-glass-border-strong)', backgroundColor: 'var(--fh-control-bg)' }
      }
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 999, fontWeight: 700 },
        outlined: { borderColor: 'var(--fh-glass-border-strong)', backgroundColor: 'var(--fh-control-bg)' }
      }
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          backgroundColor: 'var(--fh-control-bg)',
          '& fieldset': { borderColor: 'var(--fh-glass-border-strong)' },
          '&:hover fieldset': { borderColor: 'var(--fh-action-primary)' },
          '&.Mui-focused fieldset': { borderWidth: 2, borderColor: 'var(--fh-action-primary)' }
        }
      }
    },
    MuiDialog: { styleOverrides: { paper: { ...glassSurface, borderRadius: 34 } } },
    MuiDrawer: { styleOverrides: { paper: { background: 'transparent', border: 0, boxShadow: 'none' } } },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          '&.Mui-selected': {
            backgroundColor: 'var(--fh-selected-bg)',
            boxShadow: 'var(--fh-shadow-soft)'
          },
          '&.Mui-selected:hover': { backgroundColor: 'var(--fh-selected-bg)' }
        }
      }
    },
    MuiBottomNavigation: {
      styleOverrides: {
        root: { backgroundColor: 'var(--fh-glass-bg)', border: '1px solid var(--fh-glass-border)' }
      }
    }
  };
}
