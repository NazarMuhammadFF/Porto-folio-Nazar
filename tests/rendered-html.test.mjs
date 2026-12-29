import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import test from "node:test";

// Stub Cloudflare's runtime-only virtual module when importing the built worker bundle in Node.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "cloudflare:workers") {
      return { url: "data:text/javascript,export const env = {};", shortCircuit: true };
    }
    return nextResolve(specifier, context);
  },
});

async function render(path = "/", extraHeaders = {}) {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request(`http://localhost${path}`, {
      headers: { accept: "text/html", ...extraHeaders },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the portfolio home page in EN and ID via cookie", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<html[^>]+lang="en"/i);
  assert.match(
    html,
    /<title>Nazar Muhammad Fikri Fadillah \| Game Developer &amp; Digital Creator<\/title>/i,
  );
  assert.match(html, /Hello, I&#x27;m Nazar\.|Hello, I'm Nazar\./i);
  assert.match(html, /Ranata HR/);
  assert.match(html, /Game Development/);
  assert.match(html, /2026/);
  assert.match(html, /2025/);
  assert.match(html, /2023/);
  assert.match(html, /PT\. Ranata Air Network/);
  assert.match(html, /Internal operational system for PT\. Ranata Air Network/i);
  assert.match(html, /2026(?:<!-- -->)?\s*·\s*(?:<!-- -->)?Completed/);
  assert.doesNotMatch(html, /2026(?:<!-- -->)?\s*·\s*(?:<!-- -->)?In Development/);
  assert.match(html, /<video[^>]+src="https:\/\/res\.cloudinary\.com\/qaaiqqma\/video\/upload\/f_auto,q_auto\/porto-cover-ranata-hr-v2\.mp4"/);
  assert.match(html, /poster="https:\/\/res\.cloudinary\.com\/qaaiqqma\/video\/upload\/so_32,f_auto,q_auto\/porto-cover-ranata-hr-v2\.jpg"/);
  assert.match(html, /<video[^>]+src="https:\/\/res\.cloudinary\.com\/qaaiqqma\/video\/upload\/f_auto,q_auto\/porto-cover-kopi-rona\.mp4"/);
  assert.match(html, /<video[^>]+src="https:\/\/res\.cloudinary\.com\/qaaiqqma\/video\/upload\/f_auto,q_auto\/porto-cover-retro-handheld\.mp4"/);
  assert.match(html, /01 \/ Disciplines/);
  assert.match(html, /02 \/ Selected Case/);
  assert.match(html, /03 \/ Project Index/);
  assert.match(html, /04 \/ Method/);
  assert.match(html, /05 \/ About/);
  assert.match(html, /06 \/ Start a conversation/);
  assert.doesNotMatch(html, /discipline-orbit-bar/);
  assert.doesNotMatch(html, /Your site is taking shape|react-loading-skeleton|codex-preview/i);

  const idResponse = await render("/", { cookie: "nazar_locale=id" });
  assert.equal(idResponse.status, 200);
  const idHtml = await idResponse.text();
  assert.match(idHtml, /<html[^>]+lang="id"/i);
  assert.match(idHtml, /Halo, saya Nazar\./i);
  assert.match(idHtml, /Pengembangan Game/);
  assert.match(idHtml, /Sistem operasional internal PT\. Ranata Air Network/i);
  assert.match(idHtml, /2026(?:<!-- -->)?\s*·\s*(?:<!-- -->)?Selesai/);
  assert.doesNotMatch(idHtml, /2026(?:<!-- -->)?\s*·\s*(?:<!-- -->)?Sedang Dikembangkan/);
  assert.match(idHtml, /01 \/ Disiplin/);
  assert.match(idHtml, /02 \/ Studi Kasus Pilihan/);
  assert.match(idHtml, /03 \/ Indeks Proyek/);
  assert.match(idHtml, /04 \/ Metode/);
  assert.match(idHtml, /05 \/ Tentang/);
  assert.match(idHtml, /06 \/ Mulai percakapan/);
  assert.doesNotMatch(idHtml, /discipline-orbit-bar/);
});

test("redirects unauthenticated /admin requests to /admin/login and renders login page", async () => {
  for (const route of ["/admin", "/admin/projects", "/admin/timeline", "/admin/profile", "/admin/skills", "/admin/inbox", "/admin/preview"]) {
    const adminResponse = await render(route);
    assert.ok(adminResponse.status === 307 || adminResponse.status === 302 || adminResponse.status === 303);
    const location = adminResponse.headers.get("location") ?? "";
    assert.match(location, new RegExp(`/admin/login\\?next=${encodeURIComponent(route)}`));
  }

  const loginResponse = await render("/admin/login");
  assert.equal(loginResponse.status, 200);
  const loginHtml = await loginResponse.text();
  assert.match(loginHtml, /Masuk ke Dashboard/);
});

test("ignores forged preview cookie for anonymous visitors on home page", async () => {
  const response = await render("/", { cookie: "nazar_preview_draft=1" });
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.doesNotMatch(html, /Mode Preview Draft aktif/i);
});

test("server-renders project detail page in EN and ID and returns 404 for unknown slug", async () => {
  const okResponse = await render("/projects/ranata-hr");
  assert.equal(okResponse.status, 200);
  const html = await okResponse.text();
  assert.match(html, /<title>Ranata HR \| Nazar Portfolio<\/title>/i);
  assert.match(html, /<video[^>]+src="https:\/\/res\.cloudinary\.com\/qaaiqqma\/video\/upload\/f_auto,q_auto\/porto-cover-ranata-hr-v2\.mp4"/);
  assert.match(html, /poster="https:\/\/res\.cloudinary\.com\/qaaiqqma\/video\/upload\/so_32,f_auto,q_auto\/porto-cover-ranata-hr-v2\.jpg"/);
  assert.match(html, /og:image" content="https:\/\/res\.cloudinary\.com\/qaaiqqma\/video\/upload\/so_32,f_auto,q_auto\/porto-cover-ranata-hr-v2\.jpg"/);
  assert.match(html, /Back to Projects/);
  assert.match(html, /More Projects/);
  assert.match(html, /Fullstack &amp; UI\/UX \(Internship Team\)|Fullstack & UI\/UX \(Internship Team\)/);
  assert.match(html, /href="\/#skills"/);
  assert.match(html, /href="\/#projects"/);
  assert.doesNotMatch(html, /href="#home"|href="#skills"|href="#projects"/);

  const idResponse = await render("/projects/ranata-hr", { cookie: "nazar_locale=id" });
  assert.equal(idResponse.status, 200);
  const idHtml = await idResponse.text();
  assert.match(idHtml, /Kembali ke Proyek/);
  assert.match(idHtml, /Proyek Lainnya/);
  assert.match(idHtml, /Fullstack &amp; UI\/UX \(Tim KP\)|Fullstack & UI\/UX \(Tim KP\)/);

  const notFoundResponse = await render("/projects/nonexistent-slug-xyz");
  assert.equal(notFoundResponse.status, 404);
});

test("home page composes the portfolio layout and sections", async () => {
  const [page, layout] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
  ]);

  assert.match(page, /<HeroSection\b/);
  assert.match(page, /<ProjectsSection\b/);
  assert.match(page, /<ContactSection\b/);
  assert.match(page, /isDraftPreviewActive\(\)/);
  assert.match(page, /getPortfolioData\(\{\s*includeDrafts\s*\}\)/);
  assert.match(layout, /generateMetadata/);
  assert.doesNotMatch(layout, /codex-preview|_sites-preview|Starter Project/);
});
