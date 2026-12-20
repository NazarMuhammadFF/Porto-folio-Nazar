import { getAdminSessionFromRequest, getAuthConfig } from "../../../../../lib/auth";

export async function GET(request: Request) {
  const config = getAuthConfig();
  const session = await getAdminSessionFromRequest(request);

  return Response.json({
    configured: config.configured,
    authenticated: Boolean(session),
    expiresAt: session ? new Date(session.exp * 1000).toISOString() : null,
  });
}
