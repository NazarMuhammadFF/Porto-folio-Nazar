import { env } from "cloudflare:workers";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getOptionalDb } from "../db";
import { adminSettings } from "../db/schema";
import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  parseCookieHeader,
  signSessionToken,
  timingSafeEqualString,
  verifyPassword,
  verifySessionToken,
  type AdminSessionPayload,
} from "./auth-crypto";

import {
  DEFAULT_RESEND_FROM_EMAIL,
  isValidEmail,
  normalizeEmail,
  resolveEmailResetConfigFromSources,
  type EmailEnvFallback,
  type ResolvedEmailResetConfig,
  type StoredEmailSettingsRow,
} from "./password-reset";

type AuthEnvBindings = {
  ADMIN_PASSWORD_HASH?: string;
  ADMIN_PASSWORD?: string;
  ADMIN_SESSION_SECRET?: string;
  RESEND_API_KEY?: string;
  ADMIN_RESET_EMAIL?: string;
  RESEND_FROM_EMAIL?: string;
  APP_URL?: string;
};

function readBinding(name: keyof AuthEnvBindings): string {
  const cfEnv = env as unknown as AuthEnvBindings;
  const cfValue = cfEnv?.[name];
  if (typeof cfValue === "string" && cfValue.trim()) return cfValue.trim();

  const nodeValue = typeof process !== "undefined" ? process.env?.[name] : undefined;
  return typeof nodeValue === "string" ? nodeValue.trim() : "";
}

export function getAuthConfig() {
  const passwordHash = readBinding("ADMIN_PASSWORD_HASH");
  const plainPassword = readBinding("ADMIN_PASSWORD");
  const sessionSecret = readBinding("ADMIN_SESSION_SECRET");

  return {
    passwordHash,
    plainPassword,
    sessionSecret,
    configured: Boolean(sessionSecret.length >= 16 && (passwordHash || plainPassword)),
  };
}

export function getEmailEnvFallback(): EmailEnvFallback {
  return {
    resendApiKey: readBinding("RESEND_API_KEY"),
    adminResetEmail: normalizeEmail(readBinding("ADMIN_RESET_EMAIL")),
    resendFromEmail: readBinding("RESEND_FROM_EMAIL"),
    appUrl: readBinding("APP_URL"),
  };
}

export function getPasswordResetConfig() {
  const auth = getAuthConfig();
  const envFallback = getEmailEnvFallback();
  const resendFromEmail =
    envFallback.resendFromEmail || DEFAULT_RESEND_FROM_EMAIL;

  return {
    resendApiKey: envFallback.resendApiKey,
    adminResetEmail: envFallback.adminResetEmail,
    resendFromEmail,
    appUrl: envFallback.appUrl,
    configured: Boolean(
      auth.configured &&
        envFallback.resendApiKey &&
        isValidEmail(envFallback.adminResetEmail),
    ),
  };
}

export async function getStoredEmailSettingsRow(): Promise<StoredEmailSettingsRow | null> {
  const db = getOptionalDb();
  if (!db) return null;

  try {
    const [row] = await db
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
    return row ?? null;
  } catch {
    // Migration 0007 may not be applied yet; fall back safely to env bindings.
    return null;
  }
}

export async function resolveEmailResetConfig(): Promise<ResolvedEmailResetConfig> {
  const auth = getAuthConfig();
  const [dbRow, envFallback] = await Promise.all([
    getStoredEmailSettingsRow(),
    Promise.resolve(getEmailEnvFallback()),
  ]);

  return resolveEmailResetConfigFromSources({
    authConfigured: auth.configured,
    sessionSecret: auth.sessionSecret,
    dbRow,
    env: envFallback,
  });
}

async function getStoredPasswordHash(): Promise<string | null> {
  const db = getOptionalDb();
  if (!db) return null;

  try {
    const [row] = await db
      .select({ passwordHash: adminSettings.passwordHash })
      .from(adminSettings)
      .where(eq(adminSettings.id, 1))
      .limit(1);
    const hash = row?.passwordHash?.trim();
    return hash ? hash : null;
  } catch {
    // Migration 0004 may not be applied yet; fall back safely to env secrets.
    return null;
  }
}

export async function getPasswordSource(): Promise<"d1" | "env"> {
  const stored = await getStoredPasswordHash();
  return stored ? "d1" : "env";
}

export async function verifyAdminCredentials(
  password: string,
): Promise<{ ok: true } | { ok: false; reason: "not_configured" | "invalid_password" }> {
  const config = getAuthConfig();
  if (!config.configured) return { ok: false, reason: "not_configured" };

  const storedHash = await getStoredPasswordHash();
  if (storedHash) {
    const valid = await verifyPassword(password, storedHash);
    return valid ? { ok: true } : { ok: false, reason: "invalid_password" };
  }

  if (config.passwordHash) {
    const valid = await verifyPassword(password, config.passwordHash);
    return valid ? { ok: true } : { ok: false, reason: "invalid_password" };
  }

  const valid = timingSafeEqualString(password, config.plainPassword);
  return valid ? { ok: true } : { ok: false, reason: "invalid_password" };
}

export async function createSessionCookie(request: Request): Promise<string> {
  const config = getAuthConfig();
  if (!config.configured) {
    throw new Error("Admin authentication is not configured.");
  }

  const token = await signSessionToken(config.sessionSecret);
  const url = new URL(request.url);
  const proto = request.headers.get("x-forwarded-proto") ?? url.protocol.replace(":", "");
  const isSecure = proto === "https";

  return [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${SESSION_MAX_AGE_SECONDS}`,
    ...(isSecure ? ["Secure"] : []),
  ].join("; ");
}

export function clearSessionCookie(request: Request): string {
  const url = new URL(request.url);
  const proto = request.headers.get("x-forwarded-proto") ?? url.protocol.replace(":", "");
  const isSecure = proto === "https";

  return [
    `${SESSION_COOKIE_NAME}=`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=0",
    ...(isSecure ? ["Secure"] : []),
  ].join("; ");
}

export async function getAdminSessionFromRequest(
  request: Request,
): Promise<AdminSessionPayload | null> {
  const config = getAuthConfig();
  if (!config.configured) return null;

  const token = parseCookieHeader(request.headers.get("cookie"), SESSION_COOKIE_NAME);
  return verifySessionToken(token, config.sessionSecret);
}

export async function requireAdminApi(request: Request): Promise<Response | null> {
  const session = await getAdminSessionFromRequest(request);
  if (session) return null;
  return Response.json({ error: "Unauthorized" }, { status: 401 });
}

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const config = getAuthConfig();
  if (!config.configured) return null;

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token, config.sessionSecret);
}

export async function requireAdminSession(returnTo = "/admin"): Promise<AdminSessionPayload> {
  const session = await getAdminSession();
  if (session) return session;
  redirect(`/admin/login?next=${encodeURIComponent(returnTo)}`);
}
