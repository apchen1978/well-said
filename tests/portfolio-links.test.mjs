// Cross-link from the practice page to the WordForge typing game.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../codex/index.html", import.meta.url), "utf8");
const css = readFileSync(new URL("../codex/styles.css", import.meta.url), "utf8");

test("portfolio bar links to WordForge and keeps the way back to the portfolio", () => {
  const bar = html.match(/<nav class="portfolio-bar"[\s\S]*?<\/nav>/)?.[0] ?? "";
  assert.match(bar, /href="https:\/\/paulstradecraft\.com\/\?lang=zh&amp;view=english"/);
  assert.match(bar, /class="portfolio-practice" href="https:\/\/apchen1978\.github\.io\/signal-rift-typing-demo\/wordforge\.html"/);
  assert.match(css, /\.portfolio-practice\s*\{/);
});
