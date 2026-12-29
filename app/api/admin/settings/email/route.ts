import { eq, sql } from "drizzle-orm";
import { getDb } from "../../../../../db";
import { adminSettings } from "../../../../../db/schema";
import { d1ErrorResponse } from "../../../../../lib/admin-validation";
import {
  getAuthConfig,
  requireAdminApi,
  resolveEmailResetConfig,
} from "../../../../../lib/auth";
import {
  encryptSecret,
  maskApiKey,
  MIN_SESSION_SECRET_LENGTH,
} from "../../../../../lib/auth-crypto";
import {
  toPublicEmailSettingsResponse,
  validateEmailSettingsInput,
  type EmailSettingsPatchInput,
} from "../../../../../lib/password-reset";

const NO_STORE_HEADERS = { "cache-control": "no-store" };

function withNoStore(response: Response): Response {
  const headers = new Headers(response.headers);
  headers.set("cache-control", "no-store");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export async function GET(request: Request) {
  const unauthorized = await requireAdminApi(request);
  if (unauthorized) return withNoStore(unauthorized);

  const config = await resolveEmailResetConfig();
  return Response.json(toPublicEmailSettingsResponse(config), {
    status: 200,
    headers: NO_STORE_HEADERS,
  });
}

export async function PATCH(request: Request) {
  const unauthorized = await requireAdminApi(request);
  if (unauthorized) return withNoStore(unauthorized);

  let body: EmailSettingsPatchInput;
  try {
    body = (await request.json()) as EmailSettingsPatchInput;
  } catch {
    return Response.json(
      { error: "Payload JSON tidak valid." },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const validation = validateEmailSettingsInput(body ?? {});
  if (!validation.ok) {
    return Response.json(
      { error: validation.error },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const input = validation.data;
  const auth = getAuthConfig();

  if (input.apiKey && auth.sessionSecret.length < MIN_SESSION_SECRET_LENGTH) {
    return Response.json(
      {
        error:
          "ADMIN_SESSION_SECRET belum tersedia atau terlalu pendek (minimal 16 karakter), sehingga Resend API key tidak dapat dienkripsi dan tidak disimpan.",
      },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }

  try {
    const db = getDb();

    const [existing] = await db
      .select({
        resetEmail: adminSettings.resetEmail,
        resendFromEmail: adminSettings.resendFromEmail,
        resendAppUrl: adminSettings.resendAppUrl,
        resendApiKeyEnc: adminSettings.resendApiKeyEnc,
        resendApiKeyHint: adminSettings.resendApiKeyHint,
        emailResetEnabled: adminSettings.emailResetEnabled,
      })
      .from(adminSettings)
      .where(eq(adminSettings.id, 1))
      .limit(1);

    const nextResetEmail =
      input.resetEmail !== undefined
        ? input.resetEmail || null
        : (existing?.resetEmail ?? null);
    const nextFromEmail =
      input.fromEmail !== undefined
        ? input.fromEmail || null
        : (existing?.resendFromEmail ?? null);
    const nextAppUrl =
      input.appUrl !== undefined
        ? input.appUrl || null
        : (existing?.resendAppUrl ?? null);
    const nextEnabled =
      input.enabled !== undefined
        ? input.enabled
          ? 1
          : 0
        : (existing?.emailResetEnabled ?? 1);

    let nextApiKeyEnc = existing?.resendApiKeyEnc ?? null;
    let nextApiKeyHint = existing?.resendApiKeyHint ?? null;

    if (input.clearApiKey) {
      nextApiKeyEnc = null;
      nextApiKeyHint = null;
    } else if (input.apiKey) {
      nextApiKeyEnc = await encryptSecret(input.apiKey, auth.sessionSecret);
      nextApiKeyHint = maskApiKey(input.apiKey);
    }

    await db
      .insert(adminSettings)
      .values({
        id: 1,
        passwordHash: "",
        resetEmail: nextResetEmail,
        resendFromEmail: nextFromEmail,
        resendAppUrl: nextAppUrl,
        resendApiKeyEnc: nextApiKeyEnc,
        resendApiKeyHint: nextApiKeyHint,
        emailResetEnabled: nextEnabled,
        updatedAt: sql`CURRENT_TIMESTAMP`,
      })
      .onConflictDoUpdate({
        target: adminSettings.id,
        set: {
          resetEmail: nextResetEmail,
          resendFromEmail: nextFromEmail,
          resendAppUrl: nextAppUrl,
          resendApiKeyEnc: nextApiKeyEnc,
          resendApiKeyHint: nextApiKeyHint,
          emailResetEnabled: nextEnabled,
          updatedAt: sql`CURRENT_TIMESTAMP`,
        },
      });

    const updated = await resolveEmailResetConfig();
    const message = input.clearApiKey
      ? "API key tersimpan di database telah dihapus. Sistem kembali memakai fallback environment jika tersedia."
      : "Pengaturan email reset password berhasil disimpan.";

    return Response.json(
      {
        ok: true,
        message,
        ...toPublicEmailSettingsResponse(updated),
      },
      { status: 200, headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    return withNoStore(d1ErrorResponse(error));
  }
}
