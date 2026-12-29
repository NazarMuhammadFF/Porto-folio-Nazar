import {
  bytesToBase64Url,
  decryptSecret,
  maskApiKey,
  timingSafeEqualString,
} from "./auth-crypto";

export const PASSWORD_RESET_TOKEN_BYTES = 32;
export const PASSWORD_RESET_TTL_MINUTES = 15;
export const PASSWORD_RESET_TTL_MS = PASSWORD_RESET_TTL_MINUTES * 60 * 1000;
export const PASSWORD_RESET_COOLDOWN_MS = 60 * 1000;
export const TEST_EMAIL_COOLDOWN_MS = 20 * 1000;
export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 128;
export const DEFAULT_RESEND_FROM_EMAIL = "Porto Admin <onboarding@resend.dev>";
export const FORGOT_PASSWORD_GENERIC_MESSAGE =
  "Jika email terdaftar dan layanan aktif, tautan reset telah dikirim.";

const encoder = new TextEncoder();

export function generateResetToken(): string {
  const bytes = new Uint8Array(PASSWORD_RESET_TOKEN_BYTES);
  crypto.getRandomValues(bytes);
  return bytesToBase64Url(bytes);
}

export function isValidResetTokenFormat(token: string): boolean {
  return /^[A-Za-z0-9\-_]{32,128}$/.test(token);
}

export async function hashResetToken(rawToken: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(rawToken));
  const bytes = new Uint8Array(digest);
  let hex = "";
  for (let i = 0; i < bytes.length; i += 1) {
    hex += bytes[i].toString(16).padStart(2, "0");
  }
  return hex;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  const normalized = normalizeEmail(email);
  if (!normalized || normalized.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalized);
}

export function emailsMatch(inputEmail: string, configuredEmail: string): boolean {
  const normalizedInput = normalizeEmail(inputEmail);
  const normalizedConfigured = normalizeEmail(configuredEmail);
  if (!normalizedInput || !normalizedConfigured) return false;
  return timingSafeEqualString(normalizedInput, normalizedConfigured);
}

function isLocalHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return lower === "localhost" || lower === "127.0.0.1" || lower === "[::1]";
}

export function resolveResetBaseUrl(
  configuredAppUrl: string,
  requestUrl: string,
): string | null {
  const trimmedAppUrl = configuredAppUrl.trim();
  if (trimmedAppUrl) {
    try {
      const parsed = new URL(trimmedAppUrl);
      if (parsed.username || parsed.password || parsed.search || parsed.hash) {
        return null;
      }
      if (parsed.protocol === "https:") {
        return parsed.origin;
      }
      if (parsed.protocol === "http:" && isLocalHostname(parsed.hostname)) {
        return parsed.origin;
      }
      return null;
    } catch {
      return null;
    }
  }

  // Only fall back to request.url for local development origins so spoofable
  // host/proxy headers can never poison password reset links in production.
  try {
    const reqParsed = new URL(requestUrl);
    if (
      (reqParsed.protocol === "http:" || reqParsed.protocol === "https:") &&
      isLocalHostname(reqParsed.hostname)
    ) {
      return reqParsed.origin;
    }
  } catch {
    return null;
  }

  return null;
}

export function isWithinCooldown(
  latestCreatedAtMs: number | null | undefined,
  nowMs = Date.now(),
  cooldownMs = PASSWORD_RESET_COOLDOWN_MS,
): boolean {
  if (typeof latestCreatedAtMs !== "number" || !Number.isFinite(latestCreatedAtMs)) {
    return false;
  }
  return nowMs - latestCreatedAtMs < cooldownMs && nowMs >= latestCreatedAtMs - 5_000;
}

export function isTokenUsable(
  row: { expiresAt: number; usedAt: number | null } | null | undefined,
  nowMs = Date.now(),
): boolean {
  if (!row) return false;
  return row.usedAt === null && row.expiresAt > nowMs;
}

export function validateResetPasswordInput(input: {
  token?: unknown;
  newPassword?: unknown;
  confirmPassword?: unknown;
}):
  | { ok: true; token: string; newPassword: string }
  | { ok: false; error: string } {
  const token = typeof input.token === "string" ? input.token.trim() : "";
  const newPassword =
    typeof input.newPassword === "string" ? input.newPassword : "";
  const confirmPassword =
    typeof input.confirmPassword === "string" ? input.confirmPassword : "";

  if (!isValidResetTokenFormat(token)) {
    return {
      ok: false,
      error: "Tautan reset password tidak valid atau sudah kedaluwarsa.",
    };
  }
  if (newPassword.length < MIN_PASSWORD_LENGTH) {
    return {
      ok: false,
      error: `Password baru minimal ${MIN_PASSWORD_LENGTH} karakter.`,
    };
  }
  if (newPassword.length > MAX_PASSWORD_LENGTH) {
    return {
      ok: false,
      error: `Password baru maksimal ${MAX_PASSWORD_LENGTH} karakter.`,
    };
  }
  if (newPassword !== confirmPassword) {
    return {
      ok: false,
      error: "Konfirmasi password baru tidak cocok.",
    };
  }

  return { ok: true, token, newPassword };
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function buildResetEmailPayload(params: {
  to: string;
  from: string;
  resetUrl: string;
  expiresMinutes?: number;
}) {
  const ttlMinutes = params.expiresMinutes ?? PASSWORD_RESET_TTL_MINUTES;
  const safeUrl = escapeHtml(params.resetUrl);
  const text = [
    "Halo,",
    "",
    "Kami menerima permintaan untuk mereset password admin portofolio Anda.",
    `Gunakan tautan sekali pakai berikut (berlaku selama ${ttlMinutes} menit):`,
    params.resetUrl,
    "",
    "Jika Anda tidak merasa meminta reset password, abaikan email ini. Password Anda tidak akan berubah.",
  ].join("\n");

  const html = `<!doctype html>
<html lang="id">
  <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #16181d; line-height: 1.6; max-width: 560px; margin: 0 auto; padding: 24px;">
    <h2 style="margin: 0 0 12px; font-size: 20px;">Reset Password Admin</h2>
    <p style="margin: 0 0 16px;">Kami menerima permintaan untuk mereset password dashboard admin portofolio Anda.</p>
    <p style="margin: 0 0 20px;">
      <a href="${safeUrl}" style="display: inline-block; padding: 12px 20px; border-radius: 8px; background: #16181d; color: #ffffff; text-decoration: none; font-weight: 600;">
        Atur Ulang Password
      </a>
    </p>
    <p style="margin: 0 0 12px; font-size: 13px; color: #525866;">
      Tautan ini hanya dapat digunakan <strong>1 kali</strong> dan berlaku selama <strong>${ttlMinutes} menit</strong>.
    </p>
    <p style="margin: 0 0 16px; font-size: 12px; color: #525866; word-break: break-all;">
      Jika tombol di atas tidak berfungsi, salin tautan berikut:<br />${safeUrl}
    </p>
    <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 20px 0;" />
    <p style="margin: 0; font-size: 12px; color: #6b7280;">
      Jika Anda tidak meminta reset password, abaikan email ini. Password Anda tetap aman.
    </p>
  </body>
</html>`;

  return {
    from: params.from,
    to: [params.to],
    subject: `Reset Password Admin (Berlaku ${ttlMinutes} Menit)`,
    text,
    html,
  };
}

export async function sendResendEmail(params: {
  apiKey: string;
  payload: ReturnType<typeof buildResetEmailPayload>;
  fetchImpl?: typeof fetch;
}): Promise<{ ok: true } | { ok: false; status: number }> {
  const fetchFn = params.fetchImpl ?? fetch;
  try {
    const response = await fetchFn("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${params.apiKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify(params.payload),
    });

    if (!response.ok) {
      return { ok: false, status: response.status };
    }
    return { ok: true };
  } catch {
    return { ok: false, status: 0 };
  }
}

export function hasControlChars(value: string): boolean {
  return /[\r\n\0]/.test(value);
}

export function isValidFromEmail(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed.length > 200 || hasControlChars(trimmed)) return false;

  const angleMatch = /^([^<>]+)<([^<>]+)>$/.exec(trimmed);
  if (angleMatch) {
    const displayName = angleMatch[1].trim();
    const emailPart = angleMatch[2].trim();
    return Boolean(displayName) && isValidEmail(emailPart);
  }
  return isValidEmail(trimmed);
}

export function validateAppUrl(
  value: string,
): { ok: true; normalized: string } | { ok: false; error: string } {
  const trimmed = value.trim();
  if (!trimmed) return { ok: true, normalized: "" };
  if (hasControlChars(trimmed)) {
    return { ok: false, error: "URL publik aplikasi mengandung karakter tidak valid." };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return {
        ok: false,
        error: "URL publik aplikasi harus menggunakan protokol https:// atau http://.",
      };
    }
    if (parsed.username || parsed.password || parsed.search || parsed.hash) {
      return {
        ok: false,
        error: "URL publik aplikasi tidak boleh mengandung kredensial, query, atau fragment.",
      };
    }
    return { ok: true, normalized: parsed.origin };
  } catch {
    return { ok: false, error: "Format URL publik aplikasi tidak valid." };
  }
}

export type EmailSettingsPatchInput = {
  enabled?: unknown;
  resetEmail?: unknown;
  fromEmail?: unknown;
  appUrl?: unknown;
  apiKey?: unknown;
  clearApiKey?: unknown;
};

export type ValidatedEmailSettingsPatch = {
  enabled?: boolean;
  resetEmail?: string;
  fromEmail?: string;
  appUrl?: string;
  apiKey?: string;
  clearApiKey: boolean;
};

export function validateEmailSettingsInput(
  input: EmailSettingsPatchInput,
):
  | { ok: true; data: ValidatedEmailSettingsPatch }
  | { ok: false; error: string } {
  const data: ValidatedEmailSettingsPatch = {
    clearApiKey: input.clearApiKey === true,
  };

  if (input.enabled !== undefined) {
    if (typeof input.enabled !== "boolean") {
      return { ok: false, error: "Nilai status aktif harus berupa boolean." };
    }
    data.enabled = input.enabled;
  }

  if (input.resetEmail !== undefined) {
    if (typeof input.resetEmail !== "string") {
      return { ok: false, error: "Format email admin tujuan reset tidak valid." };
    }
    const raw = input.resetEmail;
    if (hasControlChars(raw)) {
      return { ok: false, error: "Email admin tujuan reset mengandung karakter tidak valid." };
    }
    const normalized = normalizeEmail(raw);
    if (normalized && !isValidEmail(normalized)) {
      return { ok: false, error: "Masukkan alamat email admin tujuan reset yang valid." };
    }
    data.resetEmail = normalized;
  }

  if (input.fromEmail !== undefined) {
    if (typeof input.fromEmail !== "string") {
      return { ok: false, error: "Format email pengirim (From) tidak valid." };
    }
    const raw = input.fromEmail.trim();
    if (!isValidFromEmail(raw)) {
      return {
        ok: false,
        error:
          "Format email pengirim tidak valid. Gunakan email saja atau format Nama <email@domain.com>.",
      };
    }
    data.fromEmail = raw;
  }

  if (input.appUrl !== undefined) {
    if (typeof input.appUrl !== "string") {
      return { ok: false, error: "Format URL publik aplikasi tidak valid." };
    }
    const urlResult = validateAppUrl(input.appUrl);
    if (!urlResult.ok) {
      return { ok: false, error: urlResult.error };
    }
    data.appUrl = urlResult.normalized;
  }

  if (input.clearApiKey !== undefined && typeof input.clearApiKey !== "boolean") {
    return { ok: false, error: "Parameter clearApiKey harus berupa boolean." };
  }

  if (input.apiKey !== undefined && !data.clearApiKey) {
    if (typeof input.apiKey !== "string") {
      return { ok: false, error: "Format Resend API key tidak valid." };
    }
    if (input.apiKey.length > 0) {
      if (/\s/.test(input.apiKey) || hasControlChars(input.apiKey)) {
        return {
          ok: false,
          error: "Resend API key tidak boleh mengandung spasi atau baris baru.",
        };
      }
      if (input.apiKey.length < 8 || input.apiKey.length > 256) {
        return {
          ok: false,
          error: "Panjang Resend API key tidak valid.",
        };
      }
      data.apiKey = input.apiKey;
    }
  }

  return { ok: true, data };
}

export type StoredEmailSettingsRow = {
  resetEmail: string | null;
  resendFromEmail: string | null;
  resendAppUrl: string | null;
  resendApiKeyEnc: string | null;
  resendApiKeyHint: string | null;
  emailResetEnabled: number | null;
};

export type EmailEnvFallback = {
  resendApiKey: string;
  adminResetEmail: string;
  resendFromEmail: string;
  appUrl: string;
};

export type ApiKeySource = "d1" | "env" | "none";

export type ResolvedEmailResetConfig = {
  enabled: boolean;
  resendApiKey: string;
  adminResetEmail: string;
  resendFromEmail: string;
  configuredFromEmail: string;
  appUrl: string;
  apiKeySource: ApiKeySource;
  apiKeyHint: string;
  hasApiKey: boolean;
  apiKeyDecryptFailed: boolean;
  configured: boolean;
  envFallback: {
    hasResetEmail: boolean;
    hasFromEmail: boolean;
    hasAppUrl: boolean;
    hasApiKey: boolean;
  };
};

export type PublicEmailSettingsResponse = {
  enabled: boolean;
  resetEmail: string;
  fromEmail: string;
  appUrl: string;
  hasApiKey: boolean;
  apiKeyHint: string;
  apiKeySource: ApiKeySource;
  apiKeyDecryptFailed: boolean;
  configured: boolean;
  envFallback: {
    hasResetEmail: boolean;
    hasFromEmail: boolean;
    hasAppUrl: boolean;
    hasApiKey: boolean;
  };
};

export async function resolveEmailResetConfigFromSources(params: {
  authConfigured: boolean;
  sessionSecret: string;
  dbRow: StoredEmailSettingsRow | null;
  env: EmailEnvFallback;
  decryptFn?: (payload: string, secret: string) => Promise<string | null>;
}): Promise<ResolvedEmailResetConfig> {
  const { authConfigured, sessionSecret, dbRow, env } = params;
  const decryptFn = params.decryptFn ?? decryptSecret;

  const envResetEmail = normalizeEmail(env.adminResetEmail ?? "");
  const envFromEmail = (env.resendFromEmail ?? "").trim();
  const envAppUrl = (env.appUrl ?? "").trim();
  const envApiKey = (env.resendApiKey ?? "").trim();

  const dbResetEmail = normalizeEmail(dbRow?.resetEmail ?? "");
  const dbFromEmail = (dbRow?.resendFromEmail ?? "").trim();
  const dbAppUrl = (dbRow?.resendAppUrl ?? "").trim();
  const dbApiKeyEnc = (dbRow?.resendApiKeyEnc ?? "").trim();
  const dbApiKeyHint = (dbRow?.resendApiKeyHint ?? "").trim();

  const enabled = dbRow?.emailResetEnabled === 0 ? false : true;

  let resendApiKey = "";
  let apiKeySource: ApiKeySource = "none";
  let apiKeyHint = "";
  let apiKeyDecryptFailed = false;

  if (dbApiKeyEnc) {
    const decrypted = await decryptFn(dbApiKeyEnc, sessionSecret);
    if (decrypted && decrypted.trim()) {
      resendApiKey = decrypted.trim();
      apiKeySource = "d1";
      apiKeyHint = dbApiKeyHint || maskApiKey(resendApiKey);
    } else {
      apiKeyDecryptFailed = true;
    }
  }

  if (!resendApiKey && envApiKey) {
    resendApiKey = envApiKey;
    apiKeySource = "env";
    apiKeyHint = maskApiKey(envApiKey);
  }

  const adminResetEmail = dbResetEmail || envResetEmail;
  const configuredFromEmail = dbFromEmail || envFromEmail;
  const resendFromEmail = configuredFromEmail || DEFAULT_RESEND_FROM_EMAIL;
  const appUrl = dbAppUrl || envAppUrl;

  const hasApiKey = Boolean(resendApiKey);
  const configured = Boolean(
    authConfigured && enabled && hasApiKey && isValidEmail(adminResetEmail),
  );

  return {
    enabled,
    resendApiKey,
    adminResetEmail,
    resendFromEmail,
    configuredFromEmail,
    appUrl,
    apiKeySource,
    apiKeyHint,
    hasApiKey,
    apiKeyDecryptFailed,
    configured,
    envFallback: {
      hasResetEmail: Boolean(envResetEmail),
      hasFromEmail: Boolean(envFromEmail),
      hasAppUrl: Boolean(envAppUrl),
      hasApiKey: Boolean(envApiKey),
    },
  };
}

export function toPublicEmailSettingsResponse(
  config: ResolvedEmailResetConfig,
): PublicEmailSettingsResponse {
  return {
    enabled: config.enabled,
    resetEmail: config.adminResetEmail,
    fromEmail: config.configuredFromEmail,
    appUrl: config.appUrl,
    hasApiKey: config.hasApiKey,
    apiKeyHint: config.apiKeyHint,
    apiKeySource: config.apiKeySource,
    apiKeyDecryptFailed: config.apiKeyDecryptFailed,
    configured: config.configured,
    envFallback: { ...config.envFallback },
  };
}

export function buildTestEmailPayload(params: {
  to: string;
  from: string;
  appUrl?: string;
  sentAtIso?: string;
}) {
  const sentAt = params.sentAtIso ?? new Date().toISOString();
  const safeAppUrl = params.appUrl ? escapeHtml(params.appUrl) : "";
  const safeSentAt = escapeHtml(sentAt);

  const text = [
    "Halo,",
    "",
    "Ini adalah email tes dari Dashboard Admin Portofolio Anda.",
    "Jika Anda menerima pesan ini, konfigurasi pengiriman email reset password via Resend sudah berfungsi.",
    params.appUrl ? `URL Aplikasi: ${params.appUrl}` : "",
    `Waktu kirim (UTC): ${sentAt}`,
    "",
    "Tidak ada tautan reset yang dibuat dan password admin Anda tidak berubah.",
  ]
    .filter((line) => line !== undefined)
    .join("\n");

  const html = `<!doctype html>
<html lang="id">
  <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #16181d; line-height: 1.6; max-width: 560px; margin: 0 auto; padding: 24px;">
    <h2 style="margin: 0 0 12px; font-size: 20px;">Tes Pengaturan Email — Porto Admin</h2>
    <p style="margin: 0 0 14px;">Email tes ini mengonfirmasi bahwa konfigurasi pengiriman email reset password melalui <strong>Resend</strong> sudah aktif dan dapat mengirim ke alamat Anda.</p>
    ${safeAppUrl ? `<p style="margin: 0 0 10px; font-size: 13px; color: #525866;">URL Aplikasi: <code>${safeAppUrl}</code></p>` : ""}
    <p style="margin: 0 0 16px; font-size: 13px; color: #525866;">Waktu kirim (UTC): ${safeSentAt}</p>
    <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 20px 0;" />
    <p style="margin: 0; font-size: 12px; color: #6b7280;">
      Tidak ada token reset yang dibuat dan password admin Anda tidak berubah.
    </p>
  </body>
</html>`;

  return {
    from: params.from,
    to: [params.to],
    subject: "Tes Pengaturan Email — Porto Admin",
    text,
    html,
  };
}

export function friendlyResendErrorMessage(status: number): string {
  if (status === 401 || status === 403) {
    return "API key Resend ditolak atau belum memiliki izin untuk pengirim ini. Periksa API key dan status verifikasi domain pengirim.";
  }
  if (status === 422) {
    return "Alamat pengirim (From) atau email tujuan ditolak oleh Resend. Jika belum memverifikasi domain, gunakan onboarding@resend.dev ke email akun Resend Anda.";
  }
  if (status === 429) {
    return "Batas laju pengiriman Resend sedang tercapai. Tunggu beberapa saat lalu coba lagi.";
  }
  return "Gagal menghubungi layanan Resend untuk mengirim email tes. Coba lagi beberapa saat.";
}
