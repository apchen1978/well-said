import test from "node:test";
import assert from "node:assert/strict";
import { GRAMMAR } from "../codex/js/grammar.js";
import { GRAMMAR_WRONG } from "../codex/js/grammar-why.js";

test("every wrong option of every advanced grammar question has its own reason; the right one has none", () => {
  for (const topic of GRAMMAR) {
    const rows = GRAMMAR_WRONG[topic.id];
    assert.ok(rows, topic.id);
    assert.equal(rows.length, topic.quiz.length, topic.id);
    topic.quiz.forEach((q, qi) => {
      assert.equal(rows[qi].length, q.options.length, `${topic.id}#${qi}`);
      rows[qi].forEach((why, oi) => (oi === q.answer ? assert.equal(why, null, `${topic.id}#${qi}`) : assert.ok(why && why.length > 6, `${topic.id}#${qi}/${oi}`)));
    });
  }
});

test("grammar lessons collect rule cards: a cards page, a save button and the card on the result screen", async () => {
  const { readFileSync } = await import("node:fs");
  const view = readFileSync(new URL("../codex/js/course-view.js", import.meta.url), "utf8");
  assert.match(view, /trackId === "grammar" && lessonId === "cards"/);
  assert.match(view, /function ruleCardHtml\(lesson/);
  assert.match(view, /這一課的重點小卡/);
  assert.match(view, /GRAMMAR_WRONG\[lesson\.topic\.id\]/);
  assert.match(view, /trackId === "grammar" && lessonId === "review"/);
});
