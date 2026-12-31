import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PACKS } from "../codex/js/industry-packs.js";
import { COLLOCATIONS, clozeOf } from "../codex/js/phrases.js";

const EXPECTED_IDS = ["trade", "finance", "materials", "ai"];

test("industry packs provide 4 thematic packs with 30 valid collocations each", () => {
  assert.equal(PACKS.length, 4);
  assert.deepEqual(PACKS.map((p) => p.id), EXPECTED_IDS);

  const existingPhrases = new Set(COLLOCATIONS.map(([phrase]) => phrase.trim().toLowerCase()));
  const seenAcrossPacks = new Set();

  for (const pack of PACKS) {
    assert.ok(typeof pack.title === "string" && pack.title.trim().length > 0, `title missing for ${pack.id}`);
    assert.ok(typeof pack.blurb === "string" && pack.blurb.trim().length > 0, `blurb missing for ${pack.id}`);
    assert.equal(pack.items.length, 30, `${pack.id} should have 30 items`);

    const seenInPack = new Set();
    for (const [index, item] of pack.items.entries()) {
      assert.equal(item.length, 5, `${pack.id}[${index}] must have 5 fields`);
      for (const field of item) {
        assert.equal(typeof field, "string");
        assert.ok(field.trim().length > 0, `${pack.id}[${index}] has empty field`);
      }

      const [phrase, zh, en, zhEx, key] = item;
      const norm = phrase.trim().toLowerCase();

      assert.equal(seenInPack.has(norm), false, `duplicate within ${pack.id}: ${phrase}`);
      assert.equal(seenAcrossPacks.has(norm), false, `duplicate across packs: ${phrase}`);
      assert.equal(existingPhrases.has(norm), false, `duplicate against phrases.js COLLOCATIONS: ${phrase}`);
      seenInPack.add(norm);
      seenAcrossPacks.add(norm);

      // Example length: realistic business email sentence (8–20 English words).
      const words = en.trim().split(/\s+/).filter(Boolean);
      assert.ok(words.length >= 8 && words.length <= 20, `${pack.id}[${index}] word count ${words.length} outside 8–20: ${en}`);

      // Cloze keyword must appear exactly once in the English example.
      const occurrences = en.split(key).length - 1;
      assert.equal(occurrences, 1, `${pack.id}[${index}] keyword "${key}" appears ${occurrences} times in: ${en}`);

      const clozed = clozeOf(item);
      assert.ok(clozed.includes("_____"), `${pack.id}[${index}] clozeOf failed`);
      assert.notEqual(clozed, en);

      // No emails, URLs, currency prices, or placeholder artifacts.
      const combined = `${phrase} ${zh} ${en} ${zhEx}`;
      assert.doesNotMatch(combined, /https?:\/\/|www\.|@[a-z0-9.-]+\.[a-z]{2,}/i, `URL/email found in ${pack.id}[${index}]`);
      assert.doesNotMatch(combined, /\$[0-9]|USD\s*[0-9]|NT\$|€[0-9]|£[0-9]/i, `currency price found in ${pack.id}[${index}]`);
    }
  }
});

test("industry packs are wired into home, activity ring, styles, and service worker", () => {
  const app = readFileSync(new URL("../codex/js/app.js", import.meta.url), "utf8");
  const css = readFileSync(new URL("../codex/styles.css", import.meta.url), "utf8");
  const html = readFileSync(new URL("../codex/index.html", import.meta.url), "utf8");
  const sw = readFileSync(new URL("../codex/sw.js", import.meta.url), "utf8");

  assert.match(app, /import \{ PACKS as INDUSTRY_PACKS \} from "\.\/industry-packs\.js"/);
  assert.match(app, /id="nav-industry"/);
  assert.match(app, /areaImage\("industry"\)/);
  assert.match(app, /\["industry", "行業"\]/);
  assert.match(app, /"industry-open": "industry"/);
  assert.match(app, /clozeOf\(item\)/);

  assert.match(css, /--area-industry:\s*#2f5d3a/);
  assert.match(css, /--area-industry:\s*#8fd69f/);
  assert.match(css, /#nav-industry,\s*\[data-target="nav-industry"\]/);

  assert.match(html, /styles\.css\?v=285\.1/);
  assert.match(html, /js\/app\.js\?v=285\.1/);
  assert.match(sw, /"js\/industry-packs\.js"/);
});
