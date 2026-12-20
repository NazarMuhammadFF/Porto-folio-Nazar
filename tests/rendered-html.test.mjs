import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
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

test("server-renders the portfolio home page with expected metadata and content", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(
    html,
    /<title>Nazar Muhammad Fikri Fadillah \| Game Developer &amp; Digital Creator<\/title>/i,
  );
  assert.match(html, /Hello, I&#x27;m Nazar\.|Hello, I'm Nazar\./i);
  assert.match(html, /Farm Beware/);
  assert.match(html, /Game Development/);
  assert.doesNotMatch(html, /Your site is taking shape|react-loading-skeleton|codex-preview/i);
});

test("home page composes the portfolio layout and sections", async () => {
  const [page, layout] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
  ]);

  assert.match(page, /<HeroSection \/>/);
  assert.match(page, /<ProjectsSection \/>/);
  assert.match(page, /<ContactSection \/>/);
  assert.match(layout, /generateMetadata/);
  assert.doesNotMatch(layout, /codex-preview|_sites-preview|Starter Project/);
});
