import type { Locale } from "./i18n";

const DEFAULT_LOCALE: Locale = "en";
const DEFAULT_RECIPIENT_NAME = "Nazar";
const MAX_MAILTO_URL_LENGTH = 1600;
const MAX_MAILTO_SUBJECT_ENCODED_LENGTH = 200;
const MAX_WA_URL_LENGTH = 1800;
const MAX_RECIPIENT_NAME_LENGTH = 40;
const MAX_SENDER_NAME_LENGTH = 80;

export type MailtoOptions = {
  locale?: Locale;
  subject?: string;
  body?: string;
  recipientName?: string;
};

export type WhatsAppOptions = {
  locale?: Locale;
  text?: string;
  recipientName?: string;
};

const CONTROL_CHARS_PATTERN = /[\u0000-\u001f\u007f]+/g;
const HAS_CONTROL_CHARS_PATTERN = /[\u0000-\u001f\u007f]/;
const EMAIL_ADDRESS_PATTERN = /^[^\s@?#&<>%,;:]+@[^\s@?#&<>%,;:]+$/;
const DANGEROUS_SCHEME_PATTERN = /^(?:javascript|data|vbscript):/i;

function normalizeLocale(locale?: Locale): Locale {
  return locale === "id" ? "id" : DEFAULT_LOCALE;
}

function cleanSingleLine(value: string | undefined, maxLength: number): string {
  if (!value) return "";
  const cleaned = value.replace(CONTROL_CHARS_PATTERN, " ").replace(/\s+/g, " ").trim();
  if (!cleaned) return "";
  const chars = Array.from(cleaned);
  return chars.length > maxLength ? chars.slice(0, maxLength).join("").trim() : cleaned;
}

function normalizeRecipientName(recipientName?: string): string {
  return cleanSingleLine(recipientName, MAX_RECIPIENT_NAME_LENGTH) || DEFAULT_RECIPIENT_NAME;
}

function sanitizeEmailAddress(email: string): string {
  const trimmed = email.trim();
  if (!trimmed || HAS_CONTROL_CHARS_PATTERN.test(trimmed)) return "";
  return EMAIL_ADDRESS_PATTERN.test(trimmed) ? trimmed : "";
}

function toCrlf(value: string): string {
  return value.replace(/\r\n|\r|\n/g, "\r\n");
}

function toLf(value: string): string {
  return value.replace(/\r\n|\r/g, "\n");
}

function encodeLimitedComponent(value: string, maxEncodedLength: number): string {
  if (maxEncodedLength <= 0 || !value) return "";
  const encoded = encodeURIComponent(value);
  if (encoded.length <= maxEncodedLength) return encoded;

  const chars = Array.from(value);
  let low = 0;
  let high = chars.length;
  let best = "";

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const candidate = chars.slice(0, mid).join("").trimEnd();
    const candidateEncoded = encodeURIComponent(candidate);
    if (candidateEncoded.length <= maxEncodedLength) {
      best = candidateEncoded;
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  return best;
}

function getDefaultEmailTemplate(locale: Locale, recipientName: string) {
  if (locale === "id") {
    return {
      subject: "Kolaborasi / Proyek — [Topik]",
      body: [
        `Halo ${recipientName},`,
        "",
        "Saya melihat portofolio Anda dan ingin berdiskusi terkait proyek atau kolaborasi.",
        "",
        "Nama: ",
        "Instansi / Perusahaan: ",
        "Keperluan / Jenis Proyek: ",
        "Detail Singkat: ",
        "Estimasi Waktu / Budget (opsional): ",
        "",
        "Terima kasih,",
      ].join("\r\n"),
    };
  }

  return {
    subject: "Portfolio Inquiry — [Topic / Project]",
    body: [
      `Hi ${recipientName},`,
      "",
      "I saw your portfolio and would like to discuss a potential project or collaboration.",
      "",
      "Name: ",
      "Company / Organization: ",
      "Project / Inquiry Type: ",
      "Brief Details: ",
      "Timeline / Budget (optional): ",
      "",
      "Best regards,",
    ].join("\r\n"),
  };
}

function getDefaultWhatsAppTemplate(locale: Locale, recipientName: string): string {
  if (locale === "id") {
    return [
      `Halo ${recipientName}, saya melihat portofolio Anda dan ingin berdiskusi terkait proyek/kolaborasi.`,
      "",
      "Nama: ",
      "Instansi / Peran: ",
      "Keperluan: ",
      "Detail Singkat: ",
    ].join("\n");
  }

  return [
    `Hi ${recipientName}, I found your portfolio and would like to discuss a project.`,
    "",
    "Name: ",
    "Company / Role: ",
    "Topic: ",
    "Brief Details: ",
  ].join("\n");
}

/**
 * Builds a client-safe `mailto:` URL using `encodeURIComponent` (`%20`, never `+`)
 * and CRLF (`%0D%0A`) line breaks, bounded within practical mail client limits.
 */
export function buildMailtoHref(email: string, options: MailtoOptions = {}): string {
  const safeEmail = sanitizeEmailAddress(email);
  if (!safeEmail) return "#";

  const locale = normalizeLocale(options.locale);
  const recipientName = normalizeRecipientName(options.recipientName);
  const fallback = getDefaultEmailTemplate(locale, recipientName);

  const rawSubject =
    options.subject !== undefined
      ? cleanSingleLine(options.subject, MAX_MAILTO_SUBJECT_ENCODED_LENGTH)
      : fallback.subject;
  const rawBody =
    options.body !== undefined
      ? toCrlf(options.body.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, ""))
      : fallback.body;

  const base = `mailto:${safeEmail}`;
  if (base.length > MAX_MAILTO_URL_LENGTH) return "#";
  const availableForQuery = MAX_MAILTO_URL_LENGTH - base.length - 1; // 1 for "?"
  if (availableForQuery <= 0) return base;

  const params: string[] = [];
  let usedLength = 0;

  if (rawSubject) {
    const subjectBudget = Math.min(MAX_MAILTO_SUBJECT_ENCODED_LENGTH, availableForQuery - "subject=".length);
    const encodedSubject = encodeLimitedComponent(rawSubject, subjectBudget);
    if (encodedSubject) {
      const pair = `subject=${encodedSubject}`;
      params.push(pair);
      usedLength += pair.length;
    }
  }

  if (rawBody) {
    const separatorLength = params.length > 0 ? 1 : 0; // "&"
    const bodyBudget = availableForQuery - usedLength - separatorLength - "body=".length;
    const encodedBody = encodeLimitedComponent(rawBody, bodyBudget);
    if (encodedBody) {
      params.push(`body=${encodedBody}`);
    }
  }

  return params.length > 0 ? `${base}?${params.join("&")}` : base;
}

function isAllowedWhatsAppUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") return null;
    if (parsed.username || parsed.password) return null;
    const hostname = parsed.hostname.toLowerCase();
    if (hostname !== "wa.me" && hostname !== "api.whatsapp.com") return null;
    if (parsed.pathname.length <= 1) return null;
    return parsed;
  } catch {
    return null;
  }
}

function hasNonEmptyTextQuery(search: string): boolean {
  const params = new URLSearchParams(search);
  for (const [key, value] of params.entries()) {
    if (key.toLowerCase() === "text" && value.trim().length > 0) {
      return true;
    }
  }
  return false;
}

/**
 * Adds a pre-filled WhatsApp `text` parameter to valid `wa.me` / `api.whatsapp.com`
 * HTTPS URLs while preserving any custom non-empty `text=` already configured.
 */
export function buildWhatsAppHref(rawUrl: string, options: WhatsAppOptions = {}): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";

  const schemeProbe = trimmed.replace(CONTROL_CHARS_PATTERN, "").replace(/\s+/g, "");
  if (DANGEROUS_SCHEME_PATTERN.test(schemeProbe)) return "#";

  const parsed = isAllowedWhatsAppUrl(trimmed);
  if (!parsed) return trimmed;

  if (hasNonEmptyTextQuery(parsed.search)) {
    return trimmed;
  }

  const locale = normalizeLocale(options.locale);
  const recipientName = normalizeRecipientName(options.recipientName);
  const rawText = toLf(
    (options.text !== undefined
      ? options.text
      : getDefaultWhatsAppTemplate(locale, recipientName)
    ).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, ""),
  );

  const hashIndex = trimmed.indexOf("#");
  const withoutHash = hashIndex >= 0 ? trimmed.slice(0, hashIndex) : trimmed;
  const hash = hashIndex >= 0 ? trimmed.slice(hashIndex) : "";

  const queryIndex = withoutHash.indexOf("?");
  const base = queryIndex >= 0 ? withoutHash.slice(0, queryIndex) : withoutHash;
  const existingQuery = queryIndex >= 0 ? withoutHash.slice(queryIndex + 1) : "";

  const retainedPairs = existingQuery
    ? existingQuery.split("&").filter((part) => {
        if (!part) return false;
        const eqIndex = part.indexOf("=");
        const rawKey = eqIndex >= 0 ? part.slice(0, eqIndex) : part;
        let decodedKey = rawKey;
        try {
          decodedKey = decodeURIComponent(rawKey);
        } catch {
          // Keep original key comparison if malformed
        }
        return decodedKey.toLowerCase() !== "text";
      })
    : [];

  const prefixLength =
    base.length +
    1 + // "?"
    retainedPairs.join("&").length +
    (retainedPairs.length > 0 ? 1 : 0) + // "&"
    "text=".length +
    hash.length;
  const textBudget = MAX_WA_URL_LENGTH - prefixLength;
  const encodedText = encodeLimitedComponent(rawText, textBudget);

  if (!encodedText) return trimmed;

  retainedPairs.push(`text=${encodedText}`);
  return `${base}?${retainedPairs.join("&")}${hash}`;
}

/**
 * Builds a clean, editable reply `mailto:` link for admin inbox messages.
 */
export function buildInboxReplyMailtoHref(
  email: string,
  senderName: string,
  locale: Locale = "id",
  recipientName?: string,
): string {
  const safeLocale = normalizeLocale(locale);
  const cleanRecipient = normalizeRecipientName(recipientName);
  const cleanSender = cleanSingleLine(senderName, MAX_SENDER_NAME_LENGTH);

  if (safeLocale === "id") {
    const subject = cleanSender ? `Re: Pesan dari ${cleanSender}` : "Re: Pesan dari Portofolio";
    const greeting = cleanSender ? `Halo ${cleanSender},` : "Halo,";
    const body = [
      greeting,
      "",
      "Terima kasih sudah menghubungi saya melalui portofolio.",
      "",
      "Salam,",
      cleanRecipient,
    ].join("\r\n");

    return buildMailtoHref(email, { locale: safeLocale, subject, body, recipientName: cleanRecipient });
  }

  const subject = `Re: Your message — ${cleanRecipient} Portfolio`;
  const greeting = cleanSender ? `Hi ${cleanSender},` : "Hi,";
  const body = [
    greeting,
    "",
    "Thank you for reaching out through my portfolio.",
    "",
    "Best regards,",
    cleanRecipient,
  ].join("\r\n");

  return buildMailtoHref(email, { locale: safeLocale, subject, body, recipientName: cleanRecipient });
}
