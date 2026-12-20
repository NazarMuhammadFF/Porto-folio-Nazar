import assert from "node:assert/strict";
import test from "node:test";
import { canViewDrafts } from "../lib/preview-mode.ts";

test("never allows anonymous visitors to view drafts even with a forged preview cookie", () => {
  assert.equal(canViewDrafts(false, undefined), false);
  assert.equal(canViewDrafts(false, "1"), false);
  assert.equal(canViewDrafts(true, undefined), false);
  assert.equal(canViewDrafts(true, "0"), false);
  assert.equal(canViewDrafts(true, "1"), true);
});
