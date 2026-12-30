import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import test from "node:test";
import {
  getCloudinaryDefaultPosterOffset,
  getCloudinaryPosterUrl,
  getCoverMediaType,
  getCoverPreviewImageUrl,
} from "../lib/media.ts";
import { getProjectStageLabel } from "../lib/i18n.ts";
import { mergeTranslationsJson, parseTranslationsJson } from "../lib/i18n-content.ts";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (
      specifier.startsWith(".") &&
      !specifier.endsWith(".ts") &&
      !specifier.endsWith(".js") &&
      !specifier.endsWith(".mjs") &&
      context.parentURL?.endsWith(".ts")
    ) {
      return nextResolve(`${specifier}.ts`, context);
    }
    return nextResolve(specifier, context);
  },
});

const { stripPartnerFromTranslationsInput } = await import("../lib/admin-validation.ts");

const RANATA_VIDEO =
  "https://res.cloudinary.com/qaaiqqma/video/upload/f_auto,q_auto/porto-cover-ranata-hr-v2.mp4";
const KOPI_VIDEO =
  "https://res.cloudinary.com/qaaiqqma/video/upload/f_auto,q_auto/porto-cover-kopi-rona.mp4";

test("media helpers keep Ranata HR v2 so_32 default and apply explicit poster offsets", () => {
  assert.equal(getCloudinaryDefaultPosterOffset(RANATA_VIDEO), 32);
  assert.equal(getCloudinaryDefaultPosterOffset(KOPI_VIDEO), 0);

  assert.equal(
    getCloudinaryPosterUrl(RANATA_VIDEO),
    "https://res.cloudinary.com/qaaiqqma/video/upload/so_32,f_auto,q_auto/porto-cover-ranata-hr-v2.jpg",
  );
  assert.equal(
    getCloudinaryPosterUrl(KOPI_VIDEO),
    "https://res.cloudinary.com/qaaiqqma/video/upload/so_0,f_auto,q_auto/porto-cover-kopi-rona.jpg",
  );
  assert.equal(
    getCloudinaryPosterUrl(RANATA_VIDEO, 18),
    "https://res.cloudinary.com/qaaiqqma/video/upload/so_18,f_auto,q_auto/porto-cover-ranata-hr-v2.jpg",
  );
  assert.equal(
    getCloudinaryPosterUrl(
      "https://res.cloudinary.com/qaaiqqma/video/upload/so_5,f_auto,q_auto/porto-cover-kopi-rona.mp4",
      24,
    ),
    "https://res.cloudinary.com/qaaiqqma/video/upload/so_24,f_auto,q_auto/porto-cover-kopi-rona.jpg",
  );
  assert.equal(
    getCoverPreviewImageUrl(KOPI_VIDEO, 12),
    "https://res.cloudinary.com/qaaiqqma/video/upload/so_12,f_auto,q_auto/porto-cover-kopi-rona.jpg",
  );
  assert.equal(getCoverMediaType(RANATA_VIDEO), "video");
  assert.equal(getCoverMediaType("/images/shot.png"), "image");
  assert.equal(getCoverMediaType(""), "placeholder");
  assert.equal(getCoverMediaType("#"), "placeholder");
});

test("project development stage labels are bilingual and default safely to completed", () => {
  assert.equal(getProjectStageLabel("completed", "en"), "Completed");
  assert.equal(getProjectStageLabel("completed", "id"), "Selesai");
  assert.equal(getProjectStageLabel("in_development", "en"), "In Development");
  assert.equal(getProjectStageLabel("in_development", "id"), "Sedang Dikembangkan");
  assert.equal(getProjectStageLabel("prototype", "en"), "Prototype");
  assert.equal(getProjectStageLabel("prototype", "id"), "Prototipe");
  assert.equal(getProjectStageLabel(undefined, "en"), "Completed");
  assert.equal(getProjectStageLabel(undefined, "id"), "Selesai");
});

test("non-partner translation sanitization clears partnerName across EN and ID without losing descriptions", () => {
  const existing = JSON.stringify({
    en: { description: "EN description", partnerName: "PT Old Partner", caseStudyRole: "Lead" },
    id: { description: "Deskripsi ID", partnerName: "PT Mitra Lama", caseStudyRole: "Ketua" },
  });
  const incoming = stripPartnerFromTranslationsInput({
    en: { description: "Updated EN", partnerName: "Should Be Cleared" },
    id: { description: "ID Diperbarui", partnerName: "Harus Kosong" },
  });
  const merged = parseTranslationsJson(mergeTranslationsJson(existing, incoming));
  assert.deepEqual(merged, {
    en: { description: "Updated EN", caseStudyRole: "Lead" },
    id: { description: "ID Diperbarui", caseStudyRole: "Ketua" },
  });
});

test("admin API enforces single-featured guard atomically via db.batch", async () => {
  const [postRoute, patchRoute] = await Promise.all([
    readFile(new URL("../app/api/admin/projects/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/api/admin/projects/[id]/route.ts", import.meta.url), "utf8"),
  ]);
  assert.match(postRoute, /db\.batch\(/);
  assert.match(patchRoute, /db\.batch\(/);
  assert.match(postRoute, /featured:\s*false/);
  assert.match(patchRoute, /featured:\s*false/);
  assert.match(postRoute, /stripPartnerFromTranslationsInput/);
  assert.match(patchRoute, /stripPartnerFromTranslationsInput/);
});
