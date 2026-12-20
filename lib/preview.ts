import { cookies } from "next/headers";
import { getAdminSession } from "./auth";
import { PREVIEW_COOKIE_NAME, buildPreviewCookieHeader, canViewDrafts } from "./preview-mode";

export { PREVIEW_COOKIE_NAME, buildPreviewCookieHeader, canViewDrafts };

export async function isDraftPreviewActive(): Promise<boolean> {
  const session = await getAdminSession();
  if (!session) return false;

  const cookieStore = await cookies();
  return canViewDrafts(true, cookieStore.get(PREVIEW_COOKIE_NAME)?.value);
}
