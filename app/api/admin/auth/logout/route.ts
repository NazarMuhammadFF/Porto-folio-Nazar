import { clearSessionCookie } from "../../../../../lib/auth";

export async function POST(request: Request) {
  return Response.json(
    { ok: true },
    {
      status: 200,
      headers: { "set-cookie": clearSessionCookie(request) },
    },
  );
}
