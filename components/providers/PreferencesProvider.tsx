"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { getDictionary, type Locale, type ThemeMode } from "../../lib/i18n";

const LOCALE_STORAGE_KEY = "nazar_locale";
const THEME_STORAGE_KEY = "nazar_theme";
const PREFS_EVENT = "nazar-preferences-change";

type PreferencesContextValue = {
  locale: Locale;
  theme: ThemeMode;
  t: ReturnType<typeof getDictionary>;
  toggleLocale: () => void;
  toggleTheme: () => void;
};

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(PREFS_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(PREFS_EVENT, callback);
  };
}

function getLocaleSnapshot(): Locale {
  try {
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    return saved === "id" || saved === "en" ? saved : "en";
  } catch {
    return "en";
  }
}

function getThemeSnapshot(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved === "light" || saved === "dark" ? saved : "dark";
  } catch {
    return "dark";
  }
}

function getServerLocale(): Locale {
  return "en";
}

function getServerTheme(): ThemeMode {
  return "dark";
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const locale = useSyncExternalStore(subscribe, getLocaleSnapshot, getServerLocale);
  const theme = useSyncExternalStore(subscribe, getThemeSnapshot, getServerTheme);

  const toggleLocale = useCallback(() => {
    const next: Locale = getLocaleSnapshot() === "en" ? "id" : "en";
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors.
    }
    document.documentElement.lang = next;
    window.dispatchEvent(new Event(PREFS_EVENT));
  }, []);

  const toggleTheme = useCallback(() => {
    const next: ThemeMode = getThemeSnapshot() === "dark" ? "light" : "dark";
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors.
    }
    document.documentElement.dataset.theme = next;
    window.dispatchEvent(new Event(PREFS_EVENT));
  }, []);

  const value = useMemo<PreferencesContextValue>(
    () => ({
      locale,
      theme,
      t: getDictionary(locale),
      toggleLocale,
      toggleTheme,
    }),
    [locale, theme, toggleLocale, toggleTheme],
  );

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const context = useContext(PreferencesContext);
  if (!context) {
    return {
      locale: "en" as Locale,
      theme: "dark" as ThemeMode,
      t: getDictionary("en"),
      toggleLocale: () => {},
      toggleTheme: () => {},
    };
  }
  return context;
}
