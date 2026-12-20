export type ContactInput = {
  name: string;
  email: string;
  body: string;
};

export type ContactValidationResult =
  | { ok: true; honeypot: true }
  | { ok: true; honeypot: false; data: ContactInput }
  | { ok: false; error: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function sanitizeContactPayload(raw: unknown): ContactValidationResult {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Payload tidak valid." };
  }

  const input = raw as Record<string, unknown>;
  const honeypotValue = typeof input.website === "string" ? input.website.trim() : "";
  if (honeypotValue) {
    return { ok: true, honeypot: true };
  }

  const name = typeof input.name === "string" ? input.name.trim() : "";
  const email = typeof input.email === "string" ? input.email.trim() : "";
  const body = typeof input.body === "string" ? input.body.trim() : "";

  if (name.length < 2 || name.length > 100) {
    return { ok: false, error: "Nama harus antara 2 hingga 100 karakter." };
  }
  if (!email || email.length > 160 || !EMAIL_PATTERN.test(email)) {
    return { ok: false, error: "Alamat email tidak valid." };
  }
  if (body.length < 10 || body.length > 2000) {
    return { ok: false, error: "Pesan harus antara 10 hingga 2000 karakter." };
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
