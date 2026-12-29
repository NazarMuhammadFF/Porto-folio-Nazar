export type ContactInput = {
  name: string;
  email: string;
  body: string;
};

export type ContactErrorCode =
  | "invalid_payload"
  | "invalid_json"
  | "rate_limited"
  | "invalid_name"
  | "invalid_email"
  | "invalid_body"
  | "db_unavailable"
  | "table_not_ready";

export type ContactLocale = "en" | "id";

export type ContactValidationResult =
  | { ok: true; honeypot: true }
  | { ok: true; honeypot: false; data: ContactInput }
  | { ok: false; code: ContactErrorCode; error: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const CONTACT_ERROR_MESSAGES: Record<ContactLocale, Record<ContactErrorCode, string>> = {
  en: {
    invalid_payload: "Invalid payload.",
    invalid_json: "Invalid JSON payload.",
    rate_limited: "Too many messages sent. Please try again in a few minutes.",
    invalid_name: "Name must be between 2 and 100 characters.",
    invalid_email: "Please enter a valid email address.",
    invalid_body: "Message must be between 10 and 2000 characters.",
    db_unavailable:
      "Message storage is currently unavailable (D1 is not connected). Please reach out via Email or WhatsApp.",
    table_not_ready:
      "Message storage is not ready yet on D1. Please reach out via Email or WhatsApp for now.",
  },
  id: {
    invalid_payload: "Payload tidak valid.",
    invalid_json: "Payload JSON tidak valid.",
    rate_limited: "Terlalu banyak pesan dikirim. Silakan coba lagi beberapa menit lagi.",
    invalid_name: "Nama harus antara 2 hingga 100 karakter.",
    invalid_email: "Alamat email tidak valid.",
    invalid_body: "Pesan harus antara 10 hingga 2000 karakter.",
    db_unavailable:
      "Penyimpanan pesan belum aktif (D1 belum tersedia). Silakan hubungi via Email atau WhatsApp.",
    table_not_ready:
      "Tabel pesan belum siap di D1. Silakan hubungi sementara via Email atau WhatsApp.",
  },
};

export function getContactErrorMessage(
  code: ContactErrorCode,
  locale: ContactLocale = "id",
): string {
  const dict = CONTACT_ERROR_MESSAGES[locale] ?? CONTACT_ERROR_MESSAGES.id;
  return dict[code];
}

export function sanitizeContactPayload(
  raw: unknown,
  locale: ContactLocale = "id",
): ContactValidationResult {
  if (!raw || typeof raw !== "object") {
    return {
      ok: false,
      code: "invalid_payload",
      error: getContactErrorMessage("invalid_payload", locale),
    };
  }

  const input = raw as Record<string, unknown>;
  const resolvedLocale: ContactLocale =
    input.locale === "en" || input.locale === "id" ? input.locale : locale;

  const honeypotValue = typeof input.website === "string" ? input.website.trim() : "";
  if (honeypotValue) {
    return { ok: true, honeypot: true };
  }

  const name = typeof input.name === "string" ? input.name.trim() : "";
  const email = typeof input.email === "string" ? input.email.trim() : "";
  const body = typeof input.body === "string" ? input.body.trim() : "";

  if (name.length < 2 || name.length > 100) {
    return {
      ok: false,
      code: "invalid_name",
      error: getContactErrorMessage("invalid_name", resolvedLocale),
    };
  }
  if (!email || email.length > 160 || !EMAIL_PATTERN.test(email)) {
    return {
      ok: false,
      code: "invalid_email",
      error: getContactErrorMessage("invalid_email", resolvedLocale),
    };
  }
  if (body.length < 10 || body.length > 2000) {
    return {
      ok: false,
      code: "invalid_body",
      error: getContactErrorMessage("invalid_body", resolvedLocale),
    };
  }

  return { ok: true, honeypot: false, data: { name, email, body } };
}

export function createRateLimiter(maxRequests = 5, windowMs = 10 * 60 * 1000) {
  const buckets = new Map<string, number[]>();

  return {
    allow(key: string, nowMs = Date.now()): boolean {
      const cutoff = nowMs - windowMs;
      const timestamps = (buckets.get(key) ?? []).filter((ts) => ts > cutoff);
      if (timestamps.length >= maxRequests) {
        buckets.set(key, timestamps);
        return false;
      }
      timestamps.push(nowMs);
      buckets.set(key, timestamps);

      if (buckets.size > 500) {
        for (const [k, list] of buckets.entries()) {
          if (list.every((ts) => ts <= cutoff)) buckets.delete(k);
        }
      }
      return true;
    },
  };
}
