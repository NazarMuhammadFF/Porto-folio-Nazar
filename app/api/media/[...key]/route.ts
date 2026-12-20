import { getOptionalMediaBucket } from "../../../../db";
import { sanitizeMediaKey } from "../../../../lib/admin-validation";

type RouteContext = {
  params: Promise<{ key: string[] }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { key: segments } = await context.params;
  const key = sanitizeMediaKey(segments);
  if (!key) {
    return Response.json({ error: "Key media tidak valid." }, { status: 400 });
  }

  const bucket = getOptionalMediaBucket();
  if (!bucket) {
    return Response.json({ error: "R2 storage belum tersedia." }, { status: 503 });
  }

  const object = await bucket.get(key);
  if (!object) {
    return new Response("Not found", { status: 404 });
  }

  const headers = new Headers();
  headers.set(
    "content-type",
    object.httpMetadata?.contentType ?? "application/octet-stream",
  );
  headers.set("cache-control", "public, max-age=31536000, immutable");
  if (object.etag) headers.set("etag", object.etag);

  return new Response(object.body, { status: 200, headers });
}
