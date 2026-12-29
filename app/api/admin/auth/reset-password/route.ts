import { and, eq, gt, isNull, ne, sql } from "drizzle-orm";
import { getDb } from "../../../../../db";
import { adminPasswordResets, adminSettings } from "../../../../../db/schema";
import { d1ErrorResponse } from "../../../../../lib/admin-validation";
import { hashPassword } from "../../../../../lib/auth-crypto";
import {
  hashResetToken,
  isTokenUsable,
  validateResetPasswordInput,
} from "../../../../../lib/password-reset";

const NO_STORE_HEADERS = { "cache-control": "no-store" };
const INVALID_TOKEN_MESSAGE =
  "Tautan reset password tidak valid atau sudah kedaluwarsa.";

export async function POST(request: Request) {
  let body: {
    token?: unknown;
    newPassword?: unknown;
    confirmPassword?: unknown;
  };
  try {
    body = (await request.json()) as {
      token?: unknown;
      newPassword?: unknown;
      confirmPassword?: unknown;
    };
  } catch {
    return Response.json(
      { error: "Payload JSON tidak valid." },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const validation = validateResetPasswordInput(body);
  if (!validation.ok) {
    return Response.json(
      { error: validation.error },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const tokenHash = await hashResetToken(validation.token);
  const checkNow = Date.now();

  try {
    const db = getDb();

    // Fast lookup first so invalid/expired tokens never incur PBKDF2 hashing cost.
    const [existing] = await db
      .select({
        id: adminPasswordResets.id,
        expiresAt: adminPasswordResets.expiresAt,
        usedAt: adminPasswordResets.usedAt,
      })
      .from(adminPasswordResets)
      .where(eq(adminPasswordResets.tokenHash, tokenHash))
      .limit(1);

    if (!isTokenUsable(existing, checkNow)) {
      return Response.json(
        { error: INVALID_TOKEN_MESSAGE },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }

    const passwordHash = await hashPassword(validation.newPassword);
    const consumeNow = Date.now();

    // Atomically mark the token used so concurrent submissions cannot reuse it.
    const [consumed] = await db
      .update(adminPasswordResets)
      .set({ usedAt: consumeNow })
      .where(
        and(
          eq(adminPasswordResets.id, existing.id),
          isNull(adminPasswordResets.usedAt),
          gt(adminPasswordResets.expiresAt, consumeNow),
        ),
      )
      .returning({ id: adminPasswordResets.id });

    if (!consumed) {
      return Response.json(
        { error: INVALID_TOKEN_MESSAGE },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }

    try {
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

      await db
        .update(adminPasswordResets)
        .set({ usedAt: consumeNow })
        .where(
          and(
            ne(adminPasswordResets.id, consumed.id),
            isNull(adminPasswordResets.usedAt),
          ),
        );
    } catch (writeError) {
      // Revert consumption if persisting the new password hash failed transiently.
      try {
        await db
          .update(adminPasswordResets)
          .set({ usedAt: null })
          .where(eq(adminPasswordResets.id, consumed.id));
      } catch {
        // Ignore rollback failure; return the primary error.
      }
      throw writeError;
    }

    return Response.json(
      {
        ok: true,
        message: "Password admin berhasil direset. Silakan masuk dengan password baru.",
      },
      { status: 200, headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    return d1ErrorResponse(error);
  }
}
