export const SESSION_COOKIE_NAME = "nazar_admin_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

const PBKDF2_PREFIX = "pbkdf2";
const DEFAULT_PBKDF2_ITERATIONS = 100_000;
const DERIVED_KEY_BITS = 256;
const SECRET_ENC_PREFIX = "v1";
const SECRET_DERIVATION_DOMAIN = "porto-admin-secret:v1:";
const AES_GCM_IV_BYTES = 12;
const AES_GCM_TAG_BYTES = 16;
export const MIN_SESSION_SECRET_LENGTH = 16;

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export type AdminSessionPayload = {
  role: "admin";
  exp: number;
  nonce: string;
};

export function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

function base64UrlToBytes(input: string): Uint8Array<ArrayBuffer> | null {
  if (!input || !/^[A-Za-z0-9\-_]+$/.test(input)) return null;
  const padded = input.replaceAll("-", "+").replaceAll("_", "/").padEnd(
    Math.ceil(input.length / 4) * 4,
    "=",
  );
  try {
    const binary = atob(padded);
    const buffer = new ArrayBuffer(binary.length);
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

export function timingSafeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  const maxLen = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < maxLen; i += 1) {
    diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  }
  return diff === 0;
}

export function timingSafeEqualString(a: string, b: string): boolean {
  return timingSafeEqualBytes(encoder.encode(a), encoder.encode(b));
}

async function derivePbkdf2(
  password: string,
  salt: Uint8Array<ArrayBuffer>,
  iterations: number,
): Promise<Uint8Array> {
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
    keyMaterial,
    DERIVED_KEY_BITS,
  );
  return new Uint8Array(bits);
}

export async function hashPassword(
  password: string,
  iterations = DEFAULT_PBKDF2_ITERATIONS,
): Promise<string> {
  const saltBuffer = new ArrayBuffer(16);
  const salt = new Uint8Array(saltBuffer);
  crypto.getRandomValues(salt);
  const derived = await derivePbkdf2(password, salt, iterations);
  return `${PBKDF2_PREFIX}$${iterations}$${bytesToBase64Url(salt)}$${bytesToBase64Url(derived)}`;
}

export async function verifyPassword(
  password: string,
  storedHash: string,
): Promise<boolean> {
  const parts = storedHash.split("$");
  if (parts.length !== 4 || parts[0] !== PBKDF2_PREFIX) return false;

  const iterations = Number.parseInt(parts[1], 10);
  if (!Number.isFinite(iterations) || iterations < 10_000 || iterations > 1_000_000) {
    return false;
  }

  const salt = base64UrlToBytes(parts[2]);
  const expected = base64UrlToBytes(parts[3]);
  if (!salt || !expected || salt.length < 16 || expected.length !== DERIVED_KEY_BITS / 8) {
    return false;
  }

  const actual = await derivePbkdf2(password, salt, iterations);
  return timingSafeEqualBytes(actual, expected);
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

export async function signSessionToken(
  secret: string,
  nowMs = Date.now(),
  maxAgeSeconds = SESSION_MAX_AGE_SECONDS,
): Promise<string> {
  const nonceBytes = new Uint8Array(16);
  crypto.getRandomValues(nonceBytes);

  const payload: AdminSessionPayload = {
    role: "admin",
    exp: Math.floor(nowMs / 1000) + maxAgeSeconds,
    nonce: bytesToBase64Url(nonceBytes),
  };

  const payloadB64 = bytesToBase64Url(encoder.encode(JSON.stringify(payload)));
  const key = await importHmacKey(secret);
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(payloadB64));
  return `${payloadB64}.${bytesToBase64Url(new Uint8Array(sig))}`;
}

export async function verifySessionToken(
  token: string | undefined | null,
  secret: string,
  nowMs = Date.now(),
): Promise<AdminSessionPayload | null> {
  if (!token || !secret || secret.length < 16) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [payloadB64, sigB64] = parts;
  const sigBytes = base64UrlToBytes(sigB64);
  if (!sigBytes) return null;

  const key = await importHmacKey(secret);
  const expectedSig = new Uint8Array(
    await crypto.subtle.sign("HMAC", key, encoder.encode(payloadB64)),
  );
  if (!timingSafeEqualBytes(sigBytes, expectedSig)) return null;

  const payloadBytes = base64UrlToBytes(payloadB64);
  if (!payloadBytes) return null;

  try {
    const parsed = JSON.parse(decoder.decode(payloadBytes)) as Partial<AdminSessionPayload>;
    if (
      parsed.role !== "admin" ||
      typeof parsed.exp !== "number" ||
      typeof parsed.nonce !== "string" ||
      parsed.exp <= Math.floor(nowMs / 1000)
    ) {
      return null;
    }
    return { role: "admin", exp: parsed.exp, nonce: parsed.nonce };
  } catch {
    return null;
  }
}

export function parseCookieHeader(header: string | null, name: string): string | null {
  if (!header) return null;
  const cookies = header.split(";");
  for (const part of cookies) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    if (key === name) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return null;
}

export function safeRedirectPath(value: string | null | undefined, fallback = "/admin"): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return fallback;
  try {
    const url = new URL(value, "https://app.local");
    if (url.origin !== "https://app.local") return fallback;
    if (url.pathname === "/admin/login") return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}

async function deriveSecretEncryptionKey(sessionSecret: string): Promise<CryptoKey> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    encoder.encode(`${SECRET_DERIVATION_DOMAIN}${sessionSecret}`),
  );
  return crypto.subtle.importKey(
    "raw",
    digest,
    { name: "AES-GCM", length: DERIVED_KEY_BITS },
    false,
    ["encrypt", "decrypt"],
  );
}

export async function encryptSecret(
  plaintext: string,
  sessionSecret: string,
): Promise<string> {
  if (!sessionSecret || sessionSecret.length < MIN_SESSION_SECRET_LENGTH) {
    throw new Error(
      `ADMIN_SESSION_SECRET harus minimal ${MIN_SESSION_SECRET_LENGTH} karakter untuk mengenkripsi secret.`,
    );
  }
  if (!plaintext) {
    throw new Error("Nilai secret yang akan dienkripsi tidak boleh kosong.");
  }

  const key = await deriveSecretEncryptionKey(sessionSecret);
  const ivBuffer = new ArrayBuffer(AES_GCM_IV_BYTES);
  const iv = new Uint8Array(ivBuffer);
  crypto.getRandomValues(iv);

  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    encoder.encode(plaintext),
  );

  return `${SECRET_ENC_PREFIX}.${bytesToBase64Url(iv)}.${bytesToBase64Url(new Uint8Array(encrypted))}`;
}

export async function decryptSecret(
  payload: string | null | undefined,
  sessionSecret: string,
): Promise<string | null> {
  if (!payload || !sessionSecret || sessionSecret.length < MIN_SESSION_SECRET_LENGTH) {
    return null;
  }

  const parts = payload.split(".");
  if (parts.length !== 3 || parts[0] !== SECRET_ENC_PREFIX) {
    return null;
  }

  const iv = base64UrlToBytes(parts[1]);
  const ciphertext = base64UrlToBytes(parts[2]);
  if (!iv || iv.length !== AES_GCM_IV_BYTES || !ciphertext || ciphertext.length <= AES_GCM_TAG_BYTES) {
    return null;
  }

  try {
    const key = await deriveSecretEncryptionKey(sessionSecret);
    const decrypted = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv },
      key,
      ciphertext,
    );
    return decoder.decode(decrypted);
  } catch {
    return null;
  }
}

export function maskApiKey(key: string | null | undefined): string {
  const trimmed = typeof key === "string" ? key.trim() : "";
  if (!trimmed) return "";
  if (trimmed.length < 8) return "••••";
  const last4 = trimmed.slice(-4);
  if (trimmed.startsWith("re_")) {
    return `re_••••${last4}`;
  }
  return `••••${last4}`;
}
