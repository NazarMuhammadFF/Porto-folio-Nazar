import { createSessionCookie, verifyAdminCredentials } from "../../../../../lib/auth";
import { safeRedirectPath } from "../../../../../lib/auth-crypto";

export async function POST(request: Request) {
  let payload: { password?: unknown; next?: unknown };
  try {
    payload = (await request.json()) as { password?: unknown; next?: unknown };
  } catch {
    return Response.json({ error: "Invalid request body" }, { status: 400 });
  }

  const password = typeof payload.password === "string" ? payload.password : "";
  if (!password) {
    return Response.json({ error: "Password is required" }, { status: 400 });
  }

  const result = await verifyAdminCredentials(password);
  if (!result.ok) {
    if (result.reason === "not_configured") {
      return Response.json(
        {
          error:
            "Admin authentication is not configured. Set ADMIN_SESSION_SECRET and ADMIN_PASSWORD_HASH (or ADMIN_PASSWORD).",
        },
        { status: 503 },
      );
    }
    return Response.json({ error: "Password tidak valid." }, { status: 401 });
  }

  const cookie = await createSessionCookie(request);
  const redirectTo = safeRedirectPath(typeof payload.next === "string" ? payload.next : "/admin");

  return Response.json(
    { ok: true, redirectTo },
    {
      status: 200,
      headers: { "set-cookie": cookie },
    },
  );
}
