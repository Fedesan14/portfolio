import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { trackEvent } from '../analytics/client';
export type ThemeMode = 'light' | 'dark';
const Context = createContext<{ toggle: () => void }>({ toggle: () => {} });
export function preferredTheme(saved: string | null, dark: boolean): ThemeMode {
  return saved === 'light' || saved === 'dark' ? saved : dark ? 'dark' : 'light';
}
export function ThemePreference({ children }: { children: ReactNode }) {
  const [manual, setManual] = useState(false);
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    let saved: string | null = null;
    try {
      saved = localStorage.getItem('fedesan-theme');
    } catch {
      /* Storage may be blocked. */
    }
    const update = () => {
      if (!manual) document.documentElement.dataset.theme = preferredTheme(saved, media.matches);
    };
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [manual]);
  const toggle = useCallback(() => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    setManual(true);
    trackEvent('theme-change', { theme: next });
    try {
      localStorage.setItem('fedesan-theme', next);
    } catch {
      /* Preference remains active in this tab. */
    }
  }, []);
  return <Context.Provider value={{ toggle }}>{children}</Context.Provider>;
}
// eslint-disable-next-line react-refresh/only-export-components
export const useThemePreference = () => useContext(Context);
