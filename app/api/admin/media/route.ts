import { getMediaBucket } from "../../../../db";
import { requireAdminApi } from "../../../../lib/auth";
import { slugify } from "../../../../lib/admin-validation";

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

const ALLOWED_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "application/pdf": "pdf",
};

export async function POST(request: Request) {
  const unauthorized = await requireAdminApi(request);
  if (unauthorized) return unauthorized;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return Response.json({ error: "Form data tidak valid." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return Response.json({ error: "File wajib dipilih." }, { status: 400 });
  }

  const ext = ALLOWED_TYPES[file.type];
  if (!ext) {
    return Response.json(
      { error: "Tipe file tidak didukung. Gunakan PNG, JPG, WEBP, GIF, atau PDF." },
      { status: 400 },
    );
  }

  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    return Response.json(
      { error: "Ukuran file harus antara 1 byte hingga 10 MB." },
      { status: 400 },
    );
  }

  const folderRaw = formData.get("folder");
  const folder = folderRaw === "cv" ? "cv" : "projects";
  const baseName = slugify(file.name.replace(/\.[^.]+$/, "")) || "asset";
  const key = `${folder}/${Date.now()}-${baseName}.${ext}`;

  try {
    const bucket = getMediaBucket();
    await bucket.put(key, await file.arrayBuffer(), {
      httpMetadata: {
        contentType: file.type,
      },
    });
    return Response.json(
      {
        ok: true,
        key,
        url: `/api/media/${key}`,
        contentType: file.type,
        size: file.size,
      },
      { status: 201 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upload R2 gagal.";
    return Response.json({ error: message }, { status: 503 });
  }
}
