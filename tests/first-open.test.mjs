import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { MARKS, preloadBlock, staticModules } from "../scripts/update-preloads.mjs";
const at = (file) => new URL(`../codex/${file}`, import.meta.url);
const html = readFileSync(at("index.html"), "utf8").replaceAll("\r\n", "\n");

test("the preload list matches the modules the home page imports", () => {
  const block = html.slice(html.indexOf(MARKS[0]) + MARKS[0].length + 1, html.indexOf(MARKS[1]) - 1);
  assert.equal(block, preloadBlock(), "run: node scripts/update-preloads.mjs");
  assert.ok(staticModules().length > 40);
  for (const file of staticModules()) assert.ok(statSync(at(`js/${file}`)).size, file);
});
test("preloads wait for the styles, so the cover still paints first", () => {
  assert.doesNotMatch(html, /<link rel="modulepreload"/);
  assert.ok(html.indexOf(MARKS[0]) > html.indexOf('class="cover-page"'));
  assert.ok(html.indexOf(MARKS[1]) < html.indexOf('src="js/app.js'));
});
test("the small studio faces do not pull in full portrait sheets", () => {
  const css = readFileSync(at("styles.css"), "utf8");
  assert.doesNotMatch(css, /negotiation-buyers/);
  assert.ok(statSync(at("images/studio-faces.webp")).size < 15_000);
});
