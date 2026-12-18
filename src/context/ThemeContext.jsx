import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import {
  THEME_PREFERENCES, applyTheme, persistThemePreference, readThemePreference, resolveTheme, subscribeToSystemTheme, systemPrefersDark,
} from '../utils/theme';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [preference, setPreferenceState] = useState(readThemePreference);
  const systemDark = useSyncExternalStore(subscribeToSystemTheme, systemPrefersDark, () => false);
  const resolved = resolveTheme(preference, systemDark);

  useEffect(() => {
    applyTheme(resolved);
  }, [resolved]);

  useEffect(() => {
    persistThemePreference(preference);
  }, [preference]);

  const setPreference = useCallback((next) => {
    if (THEME_PREFERENCES.includes(next)) setPreferenceState(next);
  }, []);

  const toggle = useCallback(() => {
    setPreferenceState(resolved === 'dark' ? 'light' : 'dark');
  }, [resolved]);

  const value = useMemo(() => ({ preference, resolved, setPreference, toggle }), [preference, resolved, setPreference, toggle]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

// El hook vive junto a su proveedor; esto solo afecta la granularidad de Fast Refresh.
// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme debe usarse dentro de ThemeProvider');
  return context;
}
