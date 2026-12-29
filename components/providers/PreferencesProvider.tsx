"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { getDictionary, type Locale, type ThemeMode } from "../../lib/i18n";
import { LOCALE_COOKIE_NAME, parseLocaleCookie } from "../../lib/i18n-content";

const LOCALE_STORAGE_KEY = "nazar_locale";
const THEME_STORAGE_KEY = "nazar_theme";
const PREFS_EVENT = "nazar-preferences-change";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

type PreferencesContextValue = {
  locale: Locale;
  theme: ThemeMode;
  t: ReturnType<typeof getDictionary>;
  toggleLocale: () => void;
  toggleTheme: () => void;
};

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

function writeLocaleCookie(locale: Locale) {
  try {
    document.cookie = `${LOCALE_COOKIE_NAME}=${locale}; path=/; max-age=${COOKIE_MAX_AGE}; samesite=lax`;
  } catch {
    // Ignore cookie errors.
  }
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(PREFS_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(PREFS_EVENT, callback);
  };
}

function readPreviewParam(key: "_preview_locale" | "_preview_theme"): string | null {
  try {
    const params = new URLSearchParams(window.location.search);
    if (!params.has("_preview")) return null;
    return params.get(key);
  } catch {
    return null;
  }
}

function readLocaleFromBrowser(fallback: Locale = "en"): Locale {
  const previewLocale = readPreviewParam("_preview_locale");
  if (previewLocale === "id" || previewLocale === "en") return previewLocale;
  try {
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved === "id" || saved === "en") return saved;
  } catch {
    // Ignore storage errors.
  }
  try {
    const fromCookie = parseLocaleCookie(document.cookie);
    if (fromCookie) return fromCookie;
  } catch {
    // Ignore cookie errors.
  }
  return fallback;
}

function getThemeSnapshot(): ThemeMode {
  const previewTheme = readPreviewParam("_preview_theme");
  if (previewTheme === "light" || previewTheme === "dark") return previewTheme;
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved === "light" || saved === "dark" ? saved : "dark";
  } catch {
    return "dark";
  }
}

function getServerTheme(): ThemeMode {
  return "dark";
}

export function PreferencesProvider({
  children,
  initialLocale = "en",
}: {
  children: ReactNode;
  initialLocale?: Locale;
}) {
  const router = useRouter();
  const syncedRef = useRef(false);

  const getLocaleSnapshot = useCallback(
    () => readLocaleFromBrowser(initialLocale),
    [initialLocale],
  );
  const getServerLocale = useCallback(() => initialLocale, [initialLocale]);

  const locale = useSyncExternalStore(subscribe, getLocaleSnapshot, getServerLocale);
  const theme = useSyncExternalStore(subscribe, getThemeSnapshot, getServerTheme);

  // Sync existing localStorage locale to the SSR cookie once on mount (prevents infinite loops).
  useEffect(() => {
    if (syncedRef.current) return;
    syncedRef.current = true;

    const previewLocale = readPreviewParam("_preview_locale");
    const previewTheme = readPreviewParam("_preview_theme");
    if (previewLocale === "id" || previewLocale === "en") {
      document.documentElement.lang = previewLocale;
    }
    if (previewTheme === "light" || previewTheme === "dark") {
      document.documentElement.dataset.theme = previewTheme;
    }
    if (previewLocale || previewTheme) {
      return;
    }

    let saved: Locale | null = null;
    try {
      const raw = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (raw === "id" || raw === "en") saved = raw;
    } catch {
      // Ignore storage errors.
    }

    const cookieLocale = parseLocaleCookie(document.cookie);
    if (saved && cookieLocale !== saved) {
      writeLocaleCookie(saved);
      document.documentElement.lang = saved;
      if (saved !== initialLocale) {
        router.refresh();
      }
    } else if (!saved && cookieLocale) {
      document.documentElement.lang = cookieLocale;
    } else {
      document.documentElement.lang = initialLocale;
    }
  }, [initialLocale, router]);

  const toggleLocale = useCallback(() => {
    const next: Locale = readLocaleFromBrowser(initialLocale) === "en" ? "id" : "en";
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors.
    }
    writeLocaleCookie(next);
    document.documentElement.lang = next;
    window.dispatchEvent(new Event(PREFS_EVENT));
    router.refresh();
  }, [initialLocale, router]);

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
