import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";

test("Well Said returns to Paul’s English portfolio collection", () => {
  const html = readFileSync(new URL("../codex/index.html", import.meta.url), "utf8");
  const link = html.match(/<a class="portfolio-back" href="([^"]+)">([^<]+)<\/a>/);
  assert.ok(link, "visible portfolio return link");
  const target = new URL(link[1].replaceAll("&amp;", "&"));
  assert.equal(target.origin, "https://paulstradecraft.com");
  assert.equal(target.pathname, "/");
  assert.equal(target.searchParams.get("lang"), "zh");
  assert.equal(target.searchParams.get("view"), "english");
  assert.equal(target.hash, "");
  assert.match(link[2], /返回作品集/);
});
