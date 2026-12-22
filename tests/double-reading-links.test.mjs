import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ZH } from "../codex/js/eve-zh.js";
import { readingLevels, trackLevels, allLessons } from "../codex/js/course.js";
import { ARTICLE_PRACTICE, SCENE_READING, WARMUP_READING } from "../codex/js/reading-links.js";
import { WARMUPS } from "../codex/js/biz-warmup.js";

const bank = JSON.parse(readFileSync(new URL("../codex/data/questions.json", import.meta.url), "utf8"));
const doubles = bank.groups.filter((g) => g.id.startsWith("g-biz-d"));
const zh = /[一-鿿]/;

test("gentle two-document sets: 8 sets, 40 questions, cross-reference in each, answers even, Chinese complete", () => {
  assert.equal(doubles.length, 8);
  const positions = [0, 0, 0, 0];
  for (const g of doubles) {
    assert.equal(g.passage.docs.length, 2, g.id);
    assert.ok(g.questions.some((q) => q.crossRef && /Cross-reference:/.test(q.explanation)), g.id);
    assert.equal(ZH.groups[g.id].docs.length, 2, g.id);
    assert.ok(ZH.groups[g.id].docs.every((d) => zh.test(d)), g.id);
    for (const q of g.questions) {
      assert.equal(new Set(q.options).size, 4, q.id);
      assert.ok(zh.test(ZH.questions[q.id].p) && ZH.questions[q.id].o.some((o) => zh.test(o)), q.id);
      assert.equal(q.questions, undefined);
      positions[q.answer] += 1;
    }
  }
  assert.deepEqual(positions, [10, 10, 10, 10]);
  for (const g of doubles) assert.equal(g.questions.length, 5, g.id);
  const double = readingLevels(bank.groups).find((l) => l.id === "double");
  for (const g of doubles) assert.ok(double.units.some((u) => u.lessons.some((l) => l.groupId === g.id && l.metrics.level === 2)), g.id);
});

test("article and business links point at real lessons, warm-ups and articles", () => {
  const biz = new Set(allLessons(trackLevels("biz")).map((l) => l.id));
  const groups = new Set(bank.groups.map((g) => g.id));
  const warm = new Set(WARMUPS.map((w) => w.id));
  const routeOk = (hash) => {
    const m = /^#learn\/(biz|reading)\/(.+)$/.exec(hash);
    if (!m) return false;
    if (m[1] === "reading") return groups.has(m[2].replace(/^reading\./, ""));
    return m[2] === "intro" || biz.has(m[2]) || (/^warmup\.(\w+)$/.test(m[2]) && warm.has(m[2].slice(7)));
  };
  for (const [id, link] of Object.entries(ARTICLE_PRACTICE)) {
    assert.ok(groups.has(id), id);
    assert.ok(link.action === "tone-open" || routeOk(link.hash), `${id} → ${link.hash ?? link.action}`);
  }
  for (const link of [...Object.values(SCENE_READING), ...Object.values(WARMUP_READING)]) assert.ok(routeOk(link.hash), link.hash);
  for (const w of WARMUPS) assert.ok(WARMUP_READING[w.id], w.id);
});
