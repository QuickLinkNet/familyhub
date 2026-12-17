import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { ThemeProvider, useColorScheme } from '@mui/material/styles';
import { appThemes, schemeColors, type ColorSchemeName } from '../../theme';

export type AppearancePreference = 'system' | ColorSchemeName;
export type PresentationMode = 'standard' | 'wall';

interface AppearanceScopeOptions {
  scheme?: ColorSchemeName;
  presentation?: PresentationMode;
}

interface AppearanceContextValue {
  preference: AppearancePreference;
  presentation: PresentationMode;
  effectiveScheme: AppearancePreference;
  setPreference: (preference: AppearancePreference) => void;
  registerScope: (options: AppearanceScopeOptions) => () => void;
}

interface RegisteredScope extends AppearanceScopeOptions {
  id: symbol;
}

const preferenceStorageKey = 'familyhub:appearance';
const muiModeStorageKey = 'familyhub:mui-color-scheme';
const validPreferences: AppearancePreference[] = ['system', 'light', 'dark', 'night'];
const AppearanceContext = createContext<AppearanceContextValue | null>(null);

function readPreference(): AppearancePreference {
  try {
    const stored = localStorage.getItem(preferenceStorageKey) as AppearancePreference | null;
    return stored && validPreferences.includes(stored) ? stored : 'light';
  } catch {
    return 'light';
  }
}

function resolveScheme(preference: AppearancePreference): Exclude<AppearancePreference, 'system'> {
  if (preference !== 'system') return preference;
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function readPerformanceMode(): 'full' | 'lite' {
  try {
    const stored = localStorage.getItem('familyhub:perf');
    if (stored === 'full' || stored === 'lite') return stored;
  } catch { /* Storage darf blockiert sein. */ }
  return typeof navigator !== 'undefined' && navigator.hardwareConcurrency <= 4 ? 'lite' : 'full';
}

function ColorSchemeSync({ mode }: { mode: Exclude<AppearancePreference, 'night'> }) {
  const { setMode } = useColorScheme();
  useEffect(() => setMode(mode), [mode, setMode]);
  return null;
}

export function AppearanceProvider({ children }: { children: ReactNode }) {
  const [preference, setPreferenceState] = useState<AppearancePreference>(readPreference);
  const [scopes, setScopes] = useState<RegisteredScope[]>([]);
  const activeScope = scopes.at(-1);
  const effectiveScheme = activeScope?.scheme ?? preference;
  const presentation = activeScope?.presentation ?? 'standard';
  const theme = effectiveScheme === 'night' ? appThemes.night : appThemes.standard;

  const setPreference = useCallback((next: AppearancePreference) => {
    setPreferenceState(next);
    try { localStorage.setItem(preferenceStorageKey, next); } catch { /* Storage darf blockiert sein. */ }
  }, []);

  const registerScope = useCallback((options: AppearanceScopeOptions) => {
    const id = Symbol('appearance-scope');
    setScopes(current => [...current, { id, ...options }]);
    return () => setScopes(current => current.filter(scope => scope.id !== id));
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const resolved = resolveScheme(effectiveScheme);
    root.dataset.familyhubScheme = resolved;
    root.dataset.familyhubResolved = resolved;
    root.dataset.familyhubPerf = readPerformanceMode();
    root.dataset.familyhubMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'reduced' : 'full';
    root.dataset.familyhubHand = 'on';
    root.dataset.familyhubPresentation = presentation;
    // Leiste des Browsers oder der installierten App passend zur gewählten Darstellung.
    const { action, background } = schemeColors[resolved];
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', resolved === 'light' ? action.primary : background.canvas);
  }, [effectiveScheme, presentation]);

  const value = useMemo<AppearanceContextValue>(() => ({
    preference,
    presentation,
    effectiveScheme,
    setPreference,
    registerScope
  }), [effectiveScheme, preference, presentation, registerScope, setPreference]);

  const standardMode = effectiveScheme === 'night' ? 'dark' : effectiveScheme;

  return (
    <AppearanceContext.Provider value={value}>
      <ThemeProvider theme={theme} defaultMode={standardMode} modeStorageKey={muiModeStorageKey}>
        {effectiveScheme !== 'night' && <ColorSchemeSync mode={effectiveScheme} />}
        {children}
      </ThemeProvider>
    </AppearanceContext.Provider>
  );
}

export function AppearanceScope({ children, ...options }: AppearanceScopeOptions & { children: ReactNode }) {
  const { registerScope } = useAppearance();
  useEffect(() => registerScope(options), [options.presentation, options.scheme, registerScope]);
  return children;
}

export function useAppearance() {
  const context = useContext(AppearanceContext);
  if (!context) throw new Error('useAppearance muss innerhalb des AppearanceProvider verwendet werden.');
  return context;
}
