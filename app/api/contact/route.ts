import { getOptionalDb } from "../../../db";
import * as schema from "../../../db/schema";
import { createRateLimiter, sanitizeContactPayload } from "../../../lib/contact-shared";

const limiter = createRateLimiter(5, 10 * 60 * 1000);

export async function POST(request: Request) {
  const clientKey =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "anonymous";

  if (!limiter.allow(clientKey)) {
    return Response.json(
      { error: "Terlalu banyak pesan dikirim. Silakan coba lagi beberapa menit lagi." },
      { status: 429 },
    );
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return Response.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const parsed = sanitizeContactPayload(raw);
  if (!parsed.ok) {
    return Response.json({ error: parsed.error }, { status: 400 });
  }

  if (parsed.honeypot) {
    return Response.json({ ok: true }, { status: 201 });
  }

  const db = getOptionalDb();
  if (!db) {
    return Response.json(
      {
        error:
          "Penyimpanan pesan belum aktif (D1 belum tersedia). Silakan hubungi via Email atau WhatsApp.",
      },
      { status: 503 },
    );
  }

  try {
    const [saved] = await db
      .insert(schema.messages)
      .values({
        name: parsed.data.name,
        email: parsed.data.email,
        body: parsed.data.body,
        isRead: false,
      })
      .returning({ id: schema.messages.id });

    return Response.json({ ok: true, id: saved.id }, { status: 201 });
  } catch {
    return Response.json(
      {
        error:
          "Tabel pesan belum siap di D1. Silakan hubungi sementara via Email atau WhatsApp.",
      },
      { status: 503 },
    );
  }
}
