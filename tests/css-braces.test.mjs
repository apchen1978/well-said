import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// An unclosed block silently pulls every later rule inside it (e.g. a mobile-only @media), so later styles stop applying on desktop.
test("styles.css closes every block it opens", () => {
  const css = readFileSync(new URL("../codex/styles.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  let depth = 0;
  for (const ch of css) { if (ch === "{") depth++; else if (ch === "}") depth--; assert.ok(depth >= 0, "a block is closed without being opened"); }
  assert.equal(depth, 0, "styles.css has an unclosed block");
});
