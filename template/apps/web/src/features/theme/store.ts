import { create } from 'zustand';
import { appConfig } from '@/lib/config';

export type Theme = 'light' | 'dark' | 'system';
export const themeStorageKey = `${appConfig.slug}-theme`;
function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark' || value === 'system';
}
function storedTheme(): Theme {
  try {
    const saved = localStorage.getItem(themeStorageKey);
    return isTheme(saved) ? saved : 'system';
  } catch {
    return 'system';
  }
}

export const useTheme = create<{
  theme: Theme;
  resolvedTheme: 'light' | 'dark';
  setTheme: (theme: Theme) => void;
}>((set) => ({
  theme: storedTheme(),
  resolvedTheme: 'light',
  setTheme: (theme) => {
    try {
      localStorage.setItem(themeStorageKey, theme);
    } catch {
      /* Theme changes still work when storage is unavailable. */
    }
    set({ theme });
  },
}));

export function initializeTheme() {
  const system = window.matchMedia?.('(prefers-color-scheme: dark)');
  function apply() {
    const { theme } = useTheme.getState();
    const resolvedTheme = theme === 'system' ? (system?.matches ? 'dark' : 'light') : theme;
    document.documentElement.classList.toggle('dark', resolvedTheme === 'dark');
    document.documentElement.style.colorScheme = resolvedTheme;
    if (useTheme.getState().resolvedTheme !== resolvedTheme) useTheme.setState({ resolvedTheme });
  }
  const unsubscribe = useTheme.subscribe((state, previous) => {
    if (state.theme !== previous.theme) apply();
  });
  function syncPreference(event: StorageEvent) {
    if (event.key === themeStorageKey || event.key === null) {
      useTheme.setState({ theme: storedTheme() });
    }
  }
  apply();
  system?.addEventListener('change', apply);
  window.addEventListener('storage', syncPreference);
  return () => {
    unsubscribe();
    system?.removeEventListener('change', apply);
    window.removeEventListener('storage', syncPreference);
  };
}
