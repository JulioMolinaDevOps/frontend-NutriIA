// Preferencia de tema (claro, oscuro o según el sistema) y su aplicación al documento.

const STORAGE_KEY = 'nutriai_theme';
const LEGACY_KEY = 'nutriai_dark_mode';
const THEME_COLORS = { light: '#F3F4EC', dark: '#0B1712' };
const DARK_QUERY = '(prefers-color-scheme: dark)';

export const THEME_PREFERENCES = ['light', 'dark', 'system'];

const darkQuery = () =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia(DARK_QUERY) : null;

export const systemPrefersDark = () => darkQuery()?.matches ?? false;

/** Suscripción a los cambios de tema del sistema, para useSyncExternalStore. */
export function subscribeToSystemTheme(callback) {
  const query = darkQuery();
  if (!query) return () => {};
  query.addEventListener('change', callback);
  return () => query.removeEventListener('change', callback);
}

export function readThemePreference() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (THEME_PREFERENCES.includes(saved)) return saved;
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy === 'true') return 'dark';
    if (legacy === 'false') return 'light';
  } catch {
    // Sin acceso a localStorage: se usa la preferencia del sistema.
  }
  return 'system';
}

export function persistThemePreference(preference) {
  try {
    localStorage.setItem(STORAGE_KEY, preference);
    localStorage.removeItem(LEGACY_KEY);
  } catch {
    // La preferencia vive solo en memoria.
  }
}

export function resolveTheme(preference, systemDark = systemPrefersDark()) {
  if (preference === 'system') return systemDark ? 'dark' : 'light';
  return preference === 'dark' ? 'dark' : 'light';
}

/** Aplica un tema ya resuelto ('light' o 'dark') al documento. */
export function applyTheme(resolved) {
  const root = document.documentElement;
  root.classList.toggle('dark', resolved === 'dark');
  root.style.colorScheme = resolved;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[resolved]);
}
