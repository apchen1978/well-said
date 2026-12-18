import test from "node:test";
import assert from "node:assert/strict";
import { SHARE_URL, shareWellSaid } from "../codex/js/site-share.js";

test("native share sends only the canonical public learning homepage", async () => {
  let payload;
  assert.equal(await shareWellSaid({ share: async (value) => { payload = value; } }), "shared");
  assert.deepEqual(Object.keys(payload).sort(), ["title", "url"]);
  assert.equal(payload.url, "https://apchen1978.github.io/well-said/codex/");
});

test("cancelling native share does not copy silently", async () => {
  let copied = false;
  const browser = {
    share: async () => { throw new DOMException("Cancelled", "AbortError"); },
    clipboard: { writeText: async () => { copied = true; } }
  };
  assert.equal(await shareWellSaid(browser), "cancelled");
  assert.equal(copied, false);
});

test("copy and manual fallback handle blocked mobile and desktop APIs", async () => {
  let copied;
  const clipboard = { writeText: async (value) => { copied = value; } };
  assert.equal(await shareWellSaid({ clipboard }), "copied");
  assert.equal(copied, SHARE_URL);
  assert.equal(await shareWellSaid({ share: async () => { throw new Error("Blocked"); }, clipboard }), "copied");
  assert.equal(await shareWellSaid({ clipboard: { writeText: async () => { throw new Error("Denied"); } } }), "manual");
  assert.equal(await shareWellSaid({}), "manual");
});
