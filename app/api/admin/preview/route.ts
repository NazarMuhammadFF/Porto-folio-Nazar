import { requireAdminApi } from "../../../../lib/auth";
import { parseCookieHeader } from "../../../../lib/auth-crypto";
import { PREVIEW_COOKIE_NAME, buildPreviewCookieHeader } from "../../../../lib/preview";

export async function GET(request: Request) {
  const unauthorized = await requireAdminApi(request);
  if (unauthorized) return unauthorized;

  const enabled = parseCookieHeader(request.headers.get("cookie"), PREVIEW_COOKIE_NAME) === "1";
  return Response.json({ enabled });
}

export async function POST(request: Request) {
  const unauthorized = await requireAdminApi(request);
  if (unauthorized) return unauthorized;

  let body: { enabled?: unknown };
  try {
    body = (await request.json()) as { enabled?: unknown };
  } catch {
    return Response.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const enabled = Boolean(body.enabled);
  return Response.json(
    { ok: true, enabled },
    {
      status: 200,
      headers: { "set-cookie": buildPreviewCookieHeader(request, enabled) },
    },
  );
}
