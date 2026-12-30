import { getOptionalDb } from "../../../db";
import * as schema from "../../../db/schema";
import { resolveEmailResetConfig } from "../../../lib/auth";
import { sendContactNotificationEmail } from "../../../lib/contact-notification";
import {
  createRateLimiter,
  getContactErrorMessage,
  sanitizeContactPayload,
  type ContactLocale,
} from "../../../lib/contact-shared";
import { parseLocaleCookie } from "../../../lib/i18n-content";

const limiter = createRateLimiter(5, 10 * 60 * 1000);

function describeDbError(error: unknown): string {
  if (!(error instanceof Error)) return typeof error;
  const cause =
    "cause" in error && error.cause instanceof Error ? ` (${error.cause.name})` : "";
  const safeMessage = error.message.replace(/[\r\n]+/g, " ").slice(0, 160);
  return `${error.name}${cause}: ${safeMessage}`;
}

function resolveRequestLocale(request: Request, body?: unknown): ContactLocale {
  if (body && typeof body === "object") {
    const rawLocale = (body as Record<string, unknown>).locale;
    if (rawLocale === "en" || rawLocale === "id") return rawLocale;
  }
  const fromCookie = parseLocaleCookie(request.headers.get("cookie"));
  return fromCookie ?? "en";
}

export async function POST(request: Request) {
  const cookieLocale = resolveRequestLocale(request);
  const clientKey =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "anonymous";

  if (!limiter.allow(clientKey)) {
    return Response.json(
      {
        code: "rate_limited",
        error: getContactErrorMessage("rate_limited", cookieLocale),
      },
      { status: 429 },
    );
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return Response.json(
      {
        code: "invalid_json",
        error: getContactErrorMessage("invalid_json", cookieLocale),
      },
      { status: 400 },
    );
  }

  const locale = resolveRequestLocale(request, raw);
  const parsed = sanitizeContactPayload(raw, locale);
  if (!parsed.ok) {
    return Response.json(
      { code: parsed.code, error: parsed.error },
      { status: 400 },
    );
  }

  if (parsed.honeypot) {
    return Response.json({ ok: true }, { status: 201 });
  }

  const db = getOptionalDb();
  if (!db) {
    return Response.json(
      {
        code: "db_unavailable",
        error: getContactErrorMessage("db_unavailable", locale),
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

    // Best-effort, fail-safe notification email after the message is safely saved in D1.
    try {
      const emailConfig = await resolveEmailResetConfig();
      await sendContactNotificationEmail({
        apiKey: emailConfig.resendApiKey,
        to: emailConfig.adminResetEmail,
        from: emailConfig.resendFromEmail,
        appUrl: emailConfig.appUrl || undefined,
        message: parsed.data,
        messageId: saved.id,
        timeoutMs: 4000,
      });
    } catch (notifyError) {
      const errName = notifyError instanceof Error ? notifyError.name : "UnknownError";
      console.error(`[contact-notify] Unexpected error (${errName})`);
    }

    return Response.json({ ok: true, id: saved.id }, { status: 201 });
  } catch (error) {
    console.error(`[contact] Failed to insert message: ${describeDbError(error)}`);
    return Response.json(
      {
        code: "table_not_ready",
        error: getContactErrorMessage("table_not_ready", locale),
      },
      { status: 503 },
    );
  }
}
