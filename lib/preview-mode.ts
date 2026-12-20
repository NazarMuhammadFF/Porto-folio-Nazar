export const PREVIEW_COOKIE_NAME = "nazar_preview_draft";

/**
 * Pure gate to guarantee anonymous visitors never see draft content,
 * even if they forge the preview cookie.
 */
export function canViewDrafts(
  hasValidAdminSession: boolean,
  previewCookieValue: string | undefined | null,
): boolean {
  return hasValidAdminSession && previewCookieValue === "1";
}

export function buildPreviewCookieHeader(request: Request, enabled: boolean): string {
  const url = new URL(request.url);
  const proto = request.headers.get("x-forwarded-proto") ?? url.protocol.replace(":", "");
  const isSecure = proto === "https";

  return [
    `${PREVIEW_COOKIE_NAME}=${enabled ? "1" : ""}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    enabled ? "Max-Age=3600" : "Max-Age=0",
    ...(isSecure ? ["Secure"] : []),
  ].join("; ");
}
