import type { ContactInput } from "./contact-shared";

export type ContactNotificationEmailPayload = {
  from: string;
  to: string[];
  reply_to?: string;
  subject: string;
  text: string;
  html: string;
};

export type BuildContactNotificationParams = {
  to: string;
  from: string;
  message: ContactInput;
  messageId?: number;
  appUrl?: string;
  receivedAtIso?: string;
};

export type ContactNotificationResult =
  | { sent: true; skipped: false }
  | { sent: false; skipped: true; reason: "not_configured" }
  | { sent: false; skipped: false; reason: "http_error"; status: number }
  | { sent: false; skipped: false; reason: "network_error" };

export type SendContactNotificationParams = BuildContactNotificationParams & {
  apiKey: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
  logError?: (message: string) => void;
};

const CONTROL_CHARS_PATTERN = /[\u0000-\u001f\u007f]+/g;
const HAS_CONTROL_CHARS_PATTERN = /[\u0000-\u001f\u007f]/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DEFAULT_FROM_EMAIL = "Porto Admin <onboarding@resend.dev>";
const DEFAULT_TIMEOUT_MS = 4000;

export function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function sanitizeHeaderValue(value: string, maxLength = 140): string {
  const cleaned = value.replace(CONTROL_CHARS_PATTERN, " ").replace(/\s+/g, " ").trim();
  if (!cleaned) return "";
  const chars = Array.from(cleaned);
  return chars.length > maxLength ? chars.slice(0, maxLength).join("").trim() : cleaned;
}

export function isSafeEmailHeaderValue(value: string): boolean {
  if (!value || HAS_CONTROL_CHARS_PATTERN.test(value)) return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 254) return false;
  return EMAIL_PATTERN.test(trimmed);
}

function normalizeSafeAppOrigin(rawAppUrl?: string): string | null {
  if (!rawAppUrl) return null;
  const trimmed = rawAppUrl.trim();
  if (!trimmed || HAS_CONTROL_CHARS_PATTERN.test(trimmed)) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    if (parsed.username || parsed.password || parsed.search || parsed.hash) return null;
    return parsed.origin;
  } catch {
    return null;
  }
}

export function buildContactNotificationPayload(
  params: BuildContactNotificationParams,
): ContactNotificationEmailPayload {
  const safeNameSingleLine = sanitizeHeaderValue(params.message.name, 100) || "Visitor";
  const safeEmailTrimmed = params.message.email.trim();
  const hasSafeReplyTo = isSafeEmailHeaderValue(params.message.email);
  const safeFrom = sanitizeHeaderValue(params.from, 200) || DEFAULT_FROM_EMAIL;
  const safeTo = params.to.trim();
  const receivedAt = sanitizeHeaderValue(params.receivedAtIso ?? new Date().toISOString(), 64);
  const inboxOrigin = normalizeSafeAppOrigin(params.appUrl);
  const inboxUrl = inboxOrigin ? `${inboxOrigin}/admin/inbox` : null;

  const subject = sanitizeHeaderValue(`[Porto] Pesan Baru dari ${safeNameSingleLine}`, 140);

  const textLines = [
    "Halo,",
    "",
    "Ada pesan baru masuk melalui form kontak portofolio Anda.",
    "",
    `Nama: ${safeNameSingleLine}`,
    `Email: ${sanitizeHeaderValue(safeEmailTrimmed, 160)}`,
    ...(params.messageId !== undefined ? [`ID Inbox: #${params.messageId}`] : []),
    `Waktu (UTC): ${receivedAt}`,
    "",
    "Pesan:",
    params.message.body,
    "",
    ...(inboxUrl ? [`Buka Inbox Admin: ${inboxUrl}`, ""] : []),
    "Anda dapat membalas langsung email ini untuk menghubungi pengirim.",
  ];

  const htmlName = escapeHtml(safeNameSingleLine);
  const htmlEmail = escapeHtml(sanitizeHeaderValue(safeEmailTrimmed, 160));
  const htmlBody = escapeHtml(params.message.body).replace(/\r\n|\r|\n/g, "<br />");
  const htmlReceivedAt = escapeHtml(receivedAt);
  const htmlInboxUrl = inboxUrl ? escapeHtml(inboxUrl) : null;
  const htmlMessageId = params.messageId !== undefined ? escapeHtml(String(params.messageId)) : null;

  const html = `<!doctype html>
<html lang="id">
  <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #16181d; line-height: 1.6; max-width: 580px; margin: 0 auto; padding: 24px;">
    <h2 style="margin: 0 0 12px; font-size: 20px;">Pesan Baru dari Portofolio</h2>
    <p style="margin: 0 0 16px; color: #374151;">Ada pengunjung baru mengirim pesan melalui form <strong>Send Message</strong>.</p>
    <table style="width: 100%; border-collapse: collapse; margin: 0 0 18px; font-size: 14px;">
      <tr>
        <td style="padding: 6px 10px 6px 0; color: #6b7280; width: 110px;">Nama</td>
        <td style="padding: 6px 0; font-weight: 600;">${htmlName}</td>
      </tr>
      <tr>
        <td style="padding: 6px 10px 6px 0; color: #6b7280;">Email</td>
        <td style="padding: 6px 0;">${htmlEmail}</td>
      </tr>${
        htmlMessageId
          ? `
      <tr>
        <td style="padding: 6px 10px 6px 0; color: #6b7280;">ID Inbox</td>
        <td style="padding: 6px 0;">#${htmlMessageId}</td>
      </tr>`
          : ""
      }
      <tr>
        <td style="padding: 6px 10px 6px 0; color: #6b7280;">Waktu (UTC)</td>
        <td style="padding: 6px 0;">${htmlReceivedAt}</td>
      </tr>
    </table>
    <div style="padding: 14px 16px; border: 1px solid #e5e7eb; border-radius: 8px; background: #f9fafb; font-size: 14px; margin: 0 0 18px;">
      ${htmlBody}
    </div>
    ${
      htmlInboxUrl
        ? `<p style="margin: 0 0 16px;"><a href="${htmlInboxUrl}" style="display: inline-block; padding: 10px 18px; border-radius: 8px; background: #16181d; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 14px;">Buka Inbox Admin</a></p>`
        : ""
    }
    <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 20px 0;" />
    <p style="margin: 0; font-size: 12px; color: #6b7280;">
      Pesan ini juga tersimpan di Inbox Admin portofolio. Klik Reply untuk langsung membalas ke pengirim.
    </p>
  </body>
</html>`;

  const payload: ContactNotificationEmailPayload = {
    from: safeFrom,
    to: [safeTo],
    subject,
    text: textLines.join("\n"),
    html,
  };

  if (hasSafeReplyTo) {
    payload.reply_to = safeEmailTrimmed;
  }

  return payload;
}

export async function sendContactNotificationEmail(
  params: SendContactNotificationParams,
): Promise<ContactNotificationResult> {
  const apiKey = params.apiKey.trim();
  const to = params.to.trim();
  const logError = params.logError ?? ((msg: string) => console.error(msg));

  if (!apiKey || !isSafeEmailHeaderValue(to)) {
    return { sent: false, skipped: true, reason: "not_configured" };
  }

  const payload = buildContactNotificationPayload({
    to,
    from: params.from,
    message: params.message,
    messageId: params.messageId,
    appUrl: params.appUrl,
    receivedAtIso: params.receivedAtIso,
  });

  const fetchFn = params.fetchImpl ?? fetch;
  const timeoutMs =
    typeof params.timeoutMs === "number" && params.timeoutMs > 0
      ? params.timeoutMs
      : DEFAULT_TIMEOUT_MS;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchFn("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${apiKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!response.ok) {
      logError(`[contact-notify] Resend returned HTTP ${response.status}`);
      return { sent: false, skipped: false, reason: "http_error", status: response.status };
    }

    return { sent: true, skipped: false };
  } catch (error) {
    const errName = error instanceof Error ? error.name : "UnknownError";
    logError(`[contact-notify] Resend request failed (${errName})`);
    return { sent: false, skipped: false, reason: "network_error" };
  } finally {
    clearTimeout(timer);
  }
}
