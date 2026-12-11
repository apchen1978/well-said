import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";

const root = new URL("../codex/", import.meta.url);
const names = ["entry-easy-start", "business-everyday", ...["greeting", "phone", "email", "meeting", "quote", "order", "complaint"].map((id) => `biz-scene-${id}`)];

test("nine illustrations have both WebP sizes under 120 KB", () => {
  for (const name of names) for (const suffix of ["", "-480"]) {
    const bytes = readFileSync(new URL(`images/${name}${suffix}.webp`, root));
    assert.ok(bytes.length < 120_000, name + suffix);
    assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
    assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
  }
});

test("responsive illustrations include dimensions, lazy loading and bilingual scene alt", () => {
  const entry = readFileSync(new URL("js/entry-levels.js", root), "utf8");
  const business = readFileSync(new URL("js/business-view.js", root), "utf8");
  for (const source of [entry, business]) {
    assert.match(source, /width="960" height="640" loading="lazy"/);
    assert.match(source, /srcset=/);
  }
  assert.match(business, /sceneArt\[id\]\.join\(" · "\)/);
  for (const id of ["greeting", "phone", "email", "meeting", "quote", "order", "complaint"]) assert.ok(business.includes(`${id}: ["`));
});

test("new images stay out of the install precache", () => {
  const worker = readFileSync(new URL("sw.js", root), "utf8");
  const shell = worker.match(/const SHELL = \[([\s\S]*?)\];/)[1];
  for (const name of names) assert.ok(!shell.includes(name));
});
