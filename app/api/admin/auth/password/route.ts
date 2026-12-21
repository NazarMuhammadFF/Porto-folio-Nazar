import { sql } from "drizzle-orm";
import { getDb } from "../../../../../db";
import { adminSettings } from "../../../../../db/schema";
import {
  createSessionCookie,
  getPasswordSource,
  requireAdminApi,
  verifyAdminCredentials,
} from "../../../../../lib/auth";
import { hashPassword } from "../../../../../lib/auth-crypto";
import { d1ErrorResponse } from "../../../../../lib/admin-validation";

const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 128;

export async function GET(request: Request) {
  const unauthorized = await requireAdminApi(request);
  if (unauthorized) return unauthorized;

  const source = await getPasswordSource();
  return Response.json({ source });
}

export async function POST(request: Request) {
  const unauthorized = await requireAdminApi(request);
  if (unauthorized) return unauthorized;

  let body: {
    currentPassword?: unknown;
    newPassword?: unknown;
    confirmPassword?: unknown;
  };
  try {
    body = (await request.json()) as {
      currentPassword?: unknown;
      newPassword?: unknown;
      confirmPassword?: unknown;
    };
  } catch {
    return Response.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const currentPassword =
    typeof body.currentPassword === "string" ? body.currentPassword : "";
  const newPassword =
    typeof body.newPassword === "string" ? body.newPassword : "";
  const confirmPassword =
    typeof body.confirmPassword === "string" ? body.confirmPassword : "";

  if (!currentPassword) {
    return Response.json(
      { error: "Password saat ini wajib diisi." },
      { status: 400 },
    );
  }
  if (newPassword.length < MIN_PASSWORD_LENGTH) {
    return Response.json(
      { error: `Password baru minimal ${MIN_PASSWORD_LENGTH} karakter.` },
      { status: 400 },
    );
  }
  if (newPassword.length > MAX_PASSWORD_LENGTH) {
    return Response.json(
      { error: `Password baru maksimal ${MAX_PASSWORD_LENGTH} karakter.` },
      { status: 400 },
    );
  }
  if (newPassword !== confirmPassword) {
    return Response.json(
      { error: "Konfirmasi password baru tidak cocok." },
      { status: 400 },
    );
  }
  if (newPassword === currentPassword) {
    return Response.json(
      { error: "Password baru harus berbeda dari password saat ini." },
      { status: 400 },
    );
  }

  const verifyResult = await verifyAdminCredentials(currentPassword);
  if (!verifyResult.ok) {
    return Response.json(
      {
        error:
          verifyResult.reason === "not_configured"
            ? "Autentikasi admin belum dikonfigurasi."
            : "Password saat ini tidak valid.",
      },
      { status: verifyResult.reason === "not_configured" ? 503 : 401 },
    );
  }

  try {
    const db = getDb();
    const passwordHash = await hashPassword(newPassword);
    await db
      .insert(adminSettings)
      .values({
        id: 1,
        passwordHash,
        updatedAt: sql`CURRENT_TIMESTAMP`,
      })
      .onConflictDoUpdate({
        target: adminSettings.id,
        set: {
          passwordHash,
          updatedAt: sql`CURRENT_TIMESTAMP`,
        },
      });

    const cookie = await createSessionCookie(request);
    return Response.json(
      {
        ok: true,
        source: "d1" as const,
        message: "Password admin berhasil diperbarui.",
      },
      {
        status: 200,
        headers: { "set-cookie": cookie },
      },
    );
  } catch (error) {
    return d1ErrorResponse(error);
  }
}
