import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ZH } from "../codex/js/eve-zh.js";
import { readingLevels } from "../codex/js/course.js";

const bank = JSON.parse(readFileSync(new URL("../codex/data/questions.json", import.meta.url), "utf8"));
const groups = bank.groups.filter((g) => g.id.startsWith("g-biz-a"));
const zh = /[一-鿿]/;

test("short workplace articles: 12 single articles, 36 questions, answers spread evenly over A-D", () => {
  assert.equal(groups.length, 12);
  const positions = [0, 0, 0, 0];
  for (const g of groups) {
    assert.equal(g.passage.docs.length, 1, g.id);
    assert.equal(g.questions.length, 3, g.id);
    for (const q of g.questions) {
      assert.equal(new Set(q.options).size, 4, q.id);
      assert.ok(q.explanation.length > 20, q.id);
      positions[q.answer] += 1;
    }
  }
  assert.deepEqual(positions, [9, 9, 9, 9]);
  assert.ok(!/(^|[^A-Za-z])(TOEIC|ETS|IELTS)([^A-Za-z]|$)/.test(JSON.stringify(groups)));
});

test("short workplace articles: Chinese for every article and question, and they sit under 單篇 · 文章與報導", () => {
  for (const g of groups) {
    assert.ok(zh.test(ZH.groups[g.id].docs[0]), g.id);
    for (const q of g.questions) assert.ok(ZH.questions[q.id].o.length === 4 && ZH.questions[q.id].o.every((o) => zh.test(o)), q.id);
  }
  const single = readingLevels(bank.groups).find((l) => l.id === "single");
  const articles = single.units.find((u) => u.id === "reading.single.article");
  for (const g of groups) assert.ok(articles.lessons.some((l) => l.groupId === g.id), g.id);
});
