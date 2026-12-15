import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { READING_SUMMARY } from "../codex/js/reading-summaries.js";
import { readingLevels } from "../codex/js/course.js";

const data = JSON.parse(readFileSync(new URL("../codex/data/questions.json", import.meta.url), "utf8"));
const lessons = readingLevels(data.groups).flatMap((l) => l.units.flatMap((u) => u.lessons));
const byId = new Map(data.groups.map((g) => [g.id, g]));
const hasOwn = (g) => { const q = g.questions.find((x) => x.questionType === "main-purpose"); return Boolean(q?.explanation && !/[【正解]/.test(q.explanation)); };

test("every reading lesson ends with a one-line summary: its own explanation or a Chinese line", () => {
  const missing = lessons.filter((l) => !hasOwn(byId.get(l.groupId)) && !READING_SUMMARY[l.groupId]).map((l) => l.groupId);
  assert.deepEqual(missing, []);
});

test("summaries only cover real reading articles and stay one readable line", () => {
  const ids = new Set(lessons.map((l) => l.groupId));
  for (const [id, line] of Object.entries(READING_SUMMARY)) {
    assert.ok(ids.has(id), `unknown article ${id}`);
    assert.ok(line.length >= 20 && line.length <= 80, `${id}: ${line.length} chars`);
    assert.match(line, /[一-鿿]/, id);
    assert.doesNotMatch(line, /虛構|正解|【/, id);
  }
});

test("the done screen uses the Chinese line when there is no explanation, and it is cached offline", () => {
  const view = readFileSync(new URL("../codex/js/course-view.js", import.meta.url), "utf8");
  assert.match(view, /READING_SUMMARY\[group\.id\] \? `<h3 class="cx-h3">這篇在說什麼<\/h3>/);
  const sw = readFileSync(new URL("../codex/sw.js", import.meta.url), "utf8");
  assert.match(sw, /"js\/reading-summaries\.js"/);
});
