import { and, desc, eq, isNull, lte, ne } from "drizzle-orm";
import { getDb } from "../../../../../db";
import { adminPasswordResets } from "../../../../../db/schema";
import { d1ErrorResponse } from "../../../../../lib/admin-validation";
import { resolveEmailResetConfig } from "../../../../../lib/auth";
import {
  buildResetEmailPayload,
  emailsMatch,
  FORGOT_PASSWORD_GENERIC_MESSAGE,
  generateResetToken,
  hashResetToken,
  isValidEmail,
  isWithinCooldown,
  PASSWORD_RESET_TTL_MS,
  resolveResetBaseUrl,
  sendResendEmail,
} from "../../../../../lib/password-reset";

const NO_STORE_HEADERS = { "cache-control": "no-store" };

function genericSuccessResponse() {
  return Response.json(
    { ok: true, message: FORGOT_PASSWORD_GENERIC_MESSAGE },
    { status: 200, headers: NO_STORE_HEADERS },
  );
}

export async function POST(request: Request) {
  const config = await resolveEmailResetConfig();
  if (!config.configured) {
    return Response.json(
      { error: "Layanan reset password belum aktif. Hubungi pengelola sistem." },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }

  let body: { email?: unknown };
  try {
    body = (await request.json()) as { email?: unknown };
  } catch {
    return Response.json(
      { error: "Payload JSON tidak valid." },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const email = typeof body.email === "string" ? body.email : "";
  if (!isValidEmail(email)) {
    return Response.json(
      { error: "Masukkan alamat email yang valid." },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const baseUrl = resolveResetBaseUrl(config.appUrl, request.url);
  if (!baseUrl) {
    return Response.json(
      { error: "Layanan reset password belum siap digunakan." },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }

  // Anti-enumeration: always return the same 200 OK response if email does not match.
  if (!emailsMatch(email, config.adminResetEmail)) {
    return genericSuccessResponse();
  }

  const now = Date.now();
  let insertedId: number | null = null;

  try {
    const db = getDb();

    const [latest] = await db
      .select({ createdAt: adminPasswordResets.createdAt })
      .from(adminPasswordResets)
      .orderBy(desc(adminPasswordResets.createdAt))
      .limit(1);

    if (isWithinCooldown(latest?.createdAt, now)) {
      return genericSuccessResponse();
    }

    // Best-effort cleanup of already-expired tokens to keep the table lean.
    await db
      .delete(adminPasswordResets)
      .where(lte(adminPasswordResets.expiresAt, now));

    const rawToken = generateResetToken();
    const tokenHash = await hashResetToken(rawToken);
    const expiresAt = now + PASSWORD_RESET_TTL_MS;

    const [inserted] = await db
      .insert(adminPasswordResets)
      .values({
        tokenHash,
        expiresAt,
        usedAt: null,
        createdAt: now,
      })
      .returning({ id: adminPasswordResets.id });

    insertedId = inserted?.id ?? null;

    const resetUrl = `${baseUrl}/admin/reset-password?token=${encodeURIComponent(rawToken)}`;
    const payload = buildResetEmailPayload({
      to: config.adminResetEmail,
      from: config.resendFromEmail,
      resetUrl,
    });

    const emailResult = await sendResendEmail({
      apiKey: config.resendApiKey,
      payload,
    });

    if (!emailResult.ok) {
      if (insertedId !== null) {
        await db
          .delete(adminPasswordResets)
          .where(eq(adminPasswordResets.id, insertedId));
      }
      return Response.json(
        { error: "Gagal mengirim email reset password. Silakan coba beberapa saat lagi." },
        { status: 502, headers: NO_STORE_HEADERS },
      );
    }

    // Invalidate older unused tokens only after the new reset email has been delivered.
    if (insertedId !== null) {
      await db
        .update(adminPasswordResets)
        .set({ usedAt: now })
        .where(
          and(
            ne(adminPasswordResets.id, insertedId),
            isNull(adminPasswordResets.usedAt),
          ),
        );
    }

    return genericSuccessResponse();
  } catch (error) {
    if (insertedId !== null) {
      try {
        const db = getDb();
        await db
          .delete(adminPasswordResets)
          .where(eq(adminPasswordResets.id, insertedId));
      } catch {
        // Ignore cleanup failure; return the primary error response.
      }
    }
    return d1ErrorResponse(error);
  }
}
