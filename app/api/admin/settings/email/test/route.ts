import { requireAdminApi, resolveEmailResetConfig } from "../../../../../../lib/auth";
import {
  buildTestEmailPayload,
  friendlyResendErrorMessage,
  isValidEmail,
  sendResendEmail,
  TEST_EMAIL_COOLDOWN_MS,
} from "../../../../../../lib/password-reset";

const NO_STORE_HEADERS = { "cache-control": "no-store" };

let lastTestEmailAttemptAtMs = 0;

function withNoStore(response: Response): Response {
  const headers = new Headers(response.headers);
  headers.set("cache-control", "no-store");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export async function POST(request: Request) {
  const unauthorized = await requireAdminApi(request);
  if (unauthorized) return withNoStore(unauthorized);

  const now = Date.now();
  const elapsed = now - lastTestEmailAttemptAtMs;
  if (lastTestEmailAttemptAtMs > 0 && elapsed < TEST_EMAIL_COOLDOWN_MS) {
    const retryAfterSeconds = Math.ceil((TEST_EMAIL_COOLDOWN_MS - elapsed) / 1000);
    return Response.json(
      {
        error: `Tunggu ${retryAfterSeconds} detik sebelum mengirim email tes berikutnya.`,
      },
      {
        status: 429,
        headers: {
          ...NO_STORE_HEADERS,
          "retry-after": String(retryAfterSeconds),
        },
      },
    );
  }

  const config = await resolveEmailResetConfig();

  if (!config.enabled) {
    return Response.json(
      {
        error:
          "Pengiriman email reset sedang dinonaktifkan. Aktifkan toggle dan simpan terlebih dahulu.",
      },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  if (!config.resendApiKey) {
    return Response.json(
      {
        error: config.apiKeyDecryptFailed
          ? "API key tersimpan di database tidak dapat didekripsi. Simpan ulang Resend API key Anda terlebih dahulu."
          : "Resend API key belum diatur di database maupun environment server.",
      },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  if (!isValidEmail(config.adminResetEmail)) {
    return Response.json(
      {
        error: "Email admin tujuan reset belum valid atau belum diisi.",
      },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  lastTestEmailAttemptAtMs = now;

  const payload = buildTestEmailPayload({
    to: config.adminResetEmail,
    from: config.resendFromEmail,
    appUrl: config.appUrl || undefined,
  });

  const result = await sendResendEmail({
    apiKey: config.resendApiKey,
    payload,
  });

  if (!result.ok) {
    return Response.json(
      {
        error: friendlyResendErrorMessage(result.status),
      },
      { status: 502, headers: NO_STORE_HEADERS },
    );
  }

  return Response.json(
    {
      ok: true,
      message: `Email tes berhasil dikirim ke ${config.adminResetEmail}. Periksa inbox atau folder spam Anda.`,
    },
    { status: 200, headers: NO_STORE_HEADERS },
  );
}
