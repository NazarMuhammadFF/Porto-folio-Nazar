import { cookies } from "next/headers";
import type { Locale } from "./i18n";
import { LOCALE_COOKIE_NAME, normalizeLocale } from "./i18n-content";

export async function getRequestLocale(): Promise<Locale> {
  try {
    const cookieStore = await cookies();
    return normalizeLocale(cookieStore.get(LOCALE_COOKIE_NAME)?.value);
  } catch {
    return "en";
  }
}
