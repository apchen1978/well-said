import test from "node:test";
import assert from "node:assert/strict";
import { trackLevels, allLessons } from "../codex/js/course.js";
import { weekRecap, recapLine } from "../codex/js/course-recap.js";
import { mgReason } from "../codex/js/course-mg.js";
import { dayKey } from "../codex/js/course-goal.js";
import { questionKind } from "../codex/js/course-srs.js";

test("business track: scenarios, meetings and tone become lessons with valid questions", () => {
  const levels = trackLevels("biz");
  assert.deepEqual(levels.map((l) => l.id), ["basic", "more", "meeting", "tone"]);
  const lessons = allLessons(levels);
  assert.equal(new Set(lessons.map((l) => l.id)).size, lessons.length);
  for (const l of lessons) {
    if (l.kind === "cards") { assert.equal(l.items.length, 4, l.id); continue; }
    assert.equal(l.kind, "scenario");
    assert.ok(l.topic.rule && l.topic.quiz.length, l.id);
    for (const q of l.topic.quiz) {
      assert.ok(q.answer >= 0 && q.answer < q.options.length, l.id);
      assert.equal(q.wrong[q.answer], null, `${l.id}: the right option has no "why wrong"`);
    }
  }
  assert.equal(lessons.filter((l) => l.id.startsWith("biz.tone.")).length, 8);
  assert.equal(questionKind("biz", 0, "Thanks everyone for joining", true, { example: "" }), "say");
});

test("weekly recap counts the last 7 days only", () => {
  const now = new Date(2026, 11, 21, 12).getTime();
  const day = 24 * 60 * 60 * 1000;
  const daily = { goal: 10, days: { [dayKey(now)]: 12, [dayKey(now - day)]: 3, [dayKey(now - 9 * day)]: 30 } };
  const progress = { last: {}, a: { done: true, at: new Date(now - day).toISOString() }, b: { done: true, at: new Date(now - 10 * day).toISOString() } };
  const srs = { "vocab:x": { box: 3, last: now - day }, "phrase:y": { box: 1, last: now - 8 * day }, "grammar:z#0": { box: 1, last: now } };
  const r = weekRecap(daily, progress, srs, now);
  assert.equal(r.minutes, 15);
  assert.equal(r.activeDays, 2);
  assert.equal(r.metDays, 1);
  assert.equal(r.lessons, 1);
  assert.equal(r.words + r.phrases, 1);
  assert.equal(r.grammar, 1);
  assert.equal(r.learned, 1);
  assert.match(recapLine({ activeDays: 0 }), /還沒開始/);
});

test("MG drops by only when the goal is crossed or a 7-day streak starts today", () => {
  assert.equal(mgReason({ before: 4, after: 11, goal: 10, streakCount: 2 }).kind, "goal");
  assert.equal(mgReason({ before: 11, after: 15, goal: 10, streakCount: 2 }), null);
  assert.equal(mgReason({ before: 0, after: 3, goal: 10, streakCount: 7 }).kind, "streak");
  assert.equal(mgReason({ before: 2, after: 5, goal: 10, streakCount: 7 }), null);
});

test("warm-ups have six lines each and every intro template fills cleanly", async () => {
  const { WARMUPS, INTROS, INTRO_FIELDS, fillText, fillZh } = await import("../codex/js/biz-warmup.js");
  const fields = new Set(INTRO_FIELDS.map(([k]) => k));
  for (const w of WARMUPS) {
    assert.equal(w.lines.length, 6, w.id);
    assert.ok(INTROS.some((t) => t.id === w.intro), `${w.id} points to an intro`);
  }
  const values = { name: "Alex", role: "sales manager", company: "[company]", team: "design", focus: "export orders", city: "Taipei" };
  for (const t of INTROS) {
    for (const [, key] of t.en.matchAll(/\{(\w+)\}/g)) assert.ok(fields.has(key), `${t.id}: ${key}`);
    assert.doesNotMatch(fillText(t.en, values), /[{}]/);
    assert.doesNotMatch(fillZh(t.zh, {}), /[{}]/);
    assert.match(fillText(t.en, {}), /\[your /, "empty fields show a placeholder");
  }
});
