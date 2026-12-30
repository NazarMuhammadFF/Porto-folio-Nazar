import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import test from "node:test";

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

const {
  getBehanceGalleryUrl,
  getBehanceProjectId,
  isBehanceEmbedLikeInput,
  isBehanceEmbedUrl,
  normalizeBehanceEmbedUrl,
  splitGalleryEntries,
} = await import("../lib/embeds.ts");
const { sanitizeUrl, sanitizeUrlList } = await import("../lib/admin-validation.ts");

const EXPECTED_EMBED_URL = "https://www.behance.net/embed/project/229673525?ilo0=1";

test("normalizeBehanceEmbedUrl accepts iframe snippets including typos, quotes, uppercase, and whitespace", () => {
  const ownerSnippet =
    '<iframe src="https://www.behance.net/embed/project/229673525?ilo0=1" height="316" width="404" allowfullscreen lazyload frameborder="0" allow="clipboard-write" refererPolicy="strict-origin-when-cross-origin"></iframe>';
  assert.equal(normalizeBehanceEmbedUrl(ownerSnippet), EXPECTED_EMBED_URL);

  const singleQuoteUppercase = `
    <IFRAME
      WIDTH='404'
      SRC='https://www.behance.net/embed/project/229673525?ilo0=1&amp;utm_source=test#top'
      REFERERPOLICY='strict-origin-when-cross-origin'
      LAZYLOAD
    ></IFRAME>
  `;
  assert.equal(normalizeBehanceEmbedUrl(singleQuoteUppercase), EXPECTED_EMBED_URL);

  const selfClosingSnippet =
    '<iframe src="https://behance.net/embed/project/229673525" allow="clipboard-write, fullscreen" />';
  assert.equal(normalizeBehanceEmbedUrl(selfClosingSnippet), EXPECTED_EMBED_URL);
});

test("normalizeBehanceEmbedUrl handles direct embed URLs and public gallery URLs", () => {
  assert.equal(normalizeBehanceEmbedUrl(EXPECTED_EMBED_URL), EXPECTED_EMBED_URL);
  assert.equal(
    normalizeBehanceEmbedUrl("https://www.behance.net/embed/project/229673525"),
    EXPECTED_EMBED_URL,
  );
  assert.equal(
    normalizeBehanceEmbedUrl("https://behance.net/embed/project/229673525/"),
    EXPECTED_EMBED_URL,
  );
  assert.equal(
    normalizeBehanceEmbedUrl("https://www.behance.net/embed/project/229673525?ilo0=0"),
    "https://www.behance.net/embed/project/229673525?ilo0=0",
  );
  assert.equal(
    normalizeBehanceEmbedUrl("https://www.behance.net/gallery/229673525/judul-proyek"),
    EXPECTED_EMBED_URL,
  );
  assert.equal(
    normalizeBehanceEmbedUrl("https://behance.net/gallery/229673525"),
    EXPECTED_EMBED_URL,
  );
  assert.equal(
    normalizeBehanceEmbedUrl("https://www.behance.net/embed/project/229673525?ilo0=1&evil=x#hash"),
    EXPECTED_EMBED_URL,
  );
});

test("normalizeBehanceEmbedUrl strictly rejects XSS and non-allowlisted inputs", () => {
  const rejected = [
    "",
    "   ",
    "javascript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "http://www.behance.net/embed/project/123",
    "https://www.behance.net.evil.com/embed/project/123",
    "https://evil-behance.net/embed/project/123",
    "https://www.behance.net:8443/embed/project/123",
    "https://user:pass@www.behance.net/embed/project/123",
    "https://youtube.com/embed/abc",
    "https://www.behance.net/embed/project/abc",
    "https://www.behance.net/embed/project/123abc",
    "https://www.behance.net/gallery/abc/judul",
    "https://www.behance.net/gallery/123abc/judul",
    "https://www.behance.net/other/229673525",
    "https://www.behance.net/embed/project/229673525\\foo",
    "<script>alert(1)</script>",
    '<iframe src="https://evil.com"></iframe>',
    '<iframe src="https://evil.com">',
    '<iframe src="javascript:alert(1)"></iframe>',
    `<iframe src="https://evil.com" src="${EXPECTED_EMBED_URL}"></iframe>`,
    `<script>x</script><iframe src="${EXPECTED_EMBED_URL}"></iframe>`,
    `<iframe src="${EXPECTED_EMBED_URL}"><script>x</script></iframe>`,
  ];

  for (const input of rejected) {
    assert.equal(normalizeBehanceEmbedUrl(input), null, `Expected rejection for: ${input}`);
  }
});

test("isBehanceEmbedUrl, getBehanceProjectId, getBehanceGalleryUrl, and isBehanceEmbedLikeInput behave strictly", () => {
  assert.equal(isBehanceEmbedUrl(EXPECTED_EMBED_URL), true);
  assert.equal(isBehanceEmbedUrl("https://www.behance.net/embed/project/229673525"), true);
  assert.equal(
    isBehanceEmbedUrl("https://www.behance.net/gallery/229673525/judul"),
    false,
  );
  assert.equal(
    isBehanceEmbedUrl(`<iframe src="${EXPECTED_EMBED_URL}"></iframe>`),
    false,
  );
  assert.equal(isBehanceEmbedUrl("https://evil.com/embed/project/229673525"), false);

  assert.equal(getBehanceProjectId(EXPECTED_EMBED_URL), "229673525");
  assert.equal(
    getBehanceProjectId("https://www.behance.net/gallery/229673525/my-project"),
    "229673525",
  );
  assert.equal(
    getBehanceProjectId(`<iframe src="${EXPECTED_EMBED_URL}"></iframe>`),
    "229673525",
  );
  assert.equal(getBehanceProjectId("https://evil.com/embed/project/229673525"), null);

  assert.equal(
    getBehanceGalleryUrl(EXPECTED_EMBED_URL),
    "https://www.behance.net/gallery/229673525/",
  );
  assert.equal(getBehanceGalleryUrl("https://www.behance.net/embed/project/abc"), null);

  assert.equal(isBehanceEmbedLikeInput(`<iframe src="${EXPECTED_EMBED_URL}"></iframe>`), true);
  assert.equal(isBehanceEmbedLikeInput(EXPECTED_EMBED_URL), true);
  assert.equal(isBehanceEmbedLikeInput("https://www.behance.net/embed/project/abc"), true);
  assert.equal(isBehanceEmbedLikeInput("http://www.behance.net/embed/project/229673525"), true);
  assert.equal(isBehanceEmbedLikeInput("https://www.behance.net/gallery/229673525/judul"), true);
  assert.equal(isBehanceEmbedLikeInput("http://behance.net/gallery/229673525"), true);
  assert.equal(
    isBehanceEmbedLikeInput("https://example.com/?ref=https://www.behance.net/gallery/229673525"),
    false,
  );
  assert.equal(isBehanceEmbedLikeInput("/images/cover.png"), false);
  assert.equal(isBehanceEmbedLikeInput("https://res.cloudinary.com/demo/video/upload/x.mp4"), false);
});

test("sanitizeUrlList preserves valid images and Cloudinary commas while normalizing Behance embeds and rejecting XSS", () => {
  const mixedInput = [
    "/images/shot1.png, https://res.cloudinary.com/qaaiqqma/image/upload/f_auto,q_auto/shot2.png",
    '<iframe src="https://www.behance.net/embed/project/229673525?ilo0=1" allow="clipboard-write, fullscreen" refererPolicy="strict-origin-when-cross-origin" lazyload></iframe>',
    "https://www.behance.net/gallery/987654321/other-case-study",
    '<iframe src="https://evil.com"></iframe>',
    "https://www.behance.net/embed/project/abc",
    "javascript:alert(1)",
    "data:text/html,hi",
    "<script>alert(1)</script>",
  ].join(", ");

  assert.deepEqual(sanitizeUrlList(mixedInput, 12), [
    "/images/shot1.png",
    "https://res.cloudinary.com/qaaiqqma/image/upload/f_auto,q_auto/shot2.png",
    EXPECTED_EMBED_URL,
    "https://www.behance.net/embed/project/987654321?ilo0=1",
  ]);

  assert.equal(splitGalleryEntries(mixedInput).length, 9);

  // Ensure general sanitizeUrl stays strict and untouched
  assert.equal(sanitizeUrl("\\\\evil.com"), "");
  assert.equal(sanitizeUrl("/\\evil.com"), "");
  assert.equal(sanitizeUrl("//evil.com"), "");
  assert.equal(sanitizeUrl("javascript:alert(1)"), "");
  assert.equal(sanitizeUrl(`<iframe src="${EXPECTED_EMBED_URL}"></iframe>`), "");
});

test("detail page renders sandboxed Behance iframe and admin APIs guard coverImageUrl", async () => {
  const [detailPage, postRoute, patchRoute, projectsSection, featuredSection] = await Promise.all([
    readFile(new URL("../app/projects/[slug]/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/api/admin/projects/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/api/admin/projects/[id]/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../components/sections/ProjectsSection.tsx", import.meta.url), "utf8"),
    readFile(new URL("../components/sections/FeaturedProjectSection.tsx", import.meta.url), "utf8"),
  ]);

  assert.match(detailPage, /loading="lazy"/);
  assert.match(detailPage, /referrerPolicy="strict-origin-when-cross-origin"/);
  assert.match(detailPage, /sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"/);
  assert.doesNotMatch(detailPage, /refererPolicy=/);
  assert.doesNotMatch(detailPage, /lazyload/);
  assert.doesNotMatch(detailPage, /frameBorder/);

  assert.match(postRoute, /isBehanceEmbedLikeInput/);
  assert.match(patchRoute, /isBehanceEmbedLikeInput/);

  assert.doesNotMatch(projectsSection, /<iframe/i);
  assert.doesNotMatch(featuredSection, /<iframe/i);
});
