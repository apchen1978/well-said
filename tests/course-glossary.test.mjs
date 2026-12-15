import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { glossary, stems, lookupWord, segment, keyWords, articleMetrics } from "../codex/js/course-glossary.js";
import { readingLevels, allLessons } from "../codex/js/course.js";

const bank = JSON.parse(readFileSync(new URL("../codex/data/questions.json", import.meta.url), "utf8"));
const p7 = bank.groups.filter((g) => g.part === 7);

test("the glossary is built from the app's own lists: words and multi-word phrases", () => {
  const g = glossary();
  assert.ok(g.words.size > 1000 && g.phrases.size > 500);
  assert.equal(lookupWord("procurement").meaning, "採購");
});

test("common English endings find the base word", () => {
  assert.ok(stems("companies").includes("company"));
  assert.ok(stems("shipped").includes("ship"));
  assert.ok(stems("planning").includes("plan"));
  assert.ok(stems("reviewing").includes("review"));
  assert.ok(stems("approved").includes("approve"));
  assert.equal(lookupWord("approved").term, "approve");
});

test("marking never changes the article text, and phrases win over single words", () => {
  for (const g of p7) for (const doc of g.passage.docs) assert.equal(segment(doc.text).map((s) => s.text).join(""), doc.text, g.id);
  const seg = segment("Please confirm the delivery date before Friday.");
  assert.ok(seg.some((s) => s.text === "delivery date" && s.entry), "delivery date is one phrase");
});

test("every article gets a level, a word count and reading minutes; key words are hardest first", () => {
  for (const g of p7) {
    const m = articleMetrics(g);
    assert.ok([1, 2, 3].includes(m.level) && m.words > 0 && m.readMinutes >= 1, g.id);
    assert.equal(m.label, ["入門", "標準", "進階"][m.level - 1]);
  }
  const words = keyWords(p7[0].passage.docs.map((d) => d.text), 8);
  assert.ok(words.length > 0 && words.length <= 8);
  for (let i = 1; i < words.length; i++) assert.ok(words[i - 1].level >= words[i].level);
});

test("reading lessons have stable ids and go from easier to harder inside each unit", () => {
  for (const level of readingLevels(bank.groups)) {
    for (const unit of level.units) {
      for (const lesson of unit.lessons) assert.equal(lesson.id, `reading.${lesson.groupId}`);
      if (level.id === "trade") continue;
      for (let i = 1; i < unit.lessons.length; i++) assert.ok(unit.lessons[i - 1].metrics.level <= unit.lessons[i].metrics.level, `${unit.id} order`);
    }
  }
  assert.equal(new Set(allLessons(readingLevels(bank.groups)).map((l) => l.id)).size, p7.length);
});

test("the reader wires the glossary: tappable words, word sheet, summary and offline cache", () => {
  const view = readFileSync(new URL("../codex/js/course-view.js", import.meta.url), "utf8");
  const sw = readFileSync(new URL("../codex/sw.js", import.meta.url), "utf8");
  for (const s of ['"course-word"', '"course-word-close"', "function readingSummaryHtml", "這篇在說什麼", "本篇關鍵字", "articleMetrics(group)"]) assert.ok(view.includes(s), s);
  assert.ok(sw.includes('"js/course-glossary.js"'));
});
