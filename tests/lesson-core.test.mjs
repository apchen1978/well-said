import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CORE_DEPTH } from "../codex/js/lesson-depth-core.js";
import { CLIPS } from "../codex/js/lesson-depth-audio.js";
import { DEPTH, spokenLines, recallHtml, beforeHtml, contrastHtml, changeHtml, nextStepHtml, useHtml } from "../codex/js/lesson-depth.js";
import { trackLevels, findLesson } from "../codex/js/course.js";
import { returnPlan } from "../codex/js/return-plan.js";
import { loadDaily } from "../codex/js/course-goal.js";

const groups = JSON.parse(readFileSync(new URL("../codex/data/questions.json", import.meta.url), "utf8")).groups;
const lessonOf = (id) => { const t = id.split(".")[0]; return findLesson(trackLevels(t, t === "reading" ? groups : null), id); };
const say = (text) => `<button data-text="${text}"></button>`;
const entries = Object.entries(CORE_DEPTH);

test("real lessons: at least a beginner and an intermediate one in each core course", () => {
  assert.equal(entries.length, 13);
  const levels = {};
  for (const [id] of entries) {
    const lesson = lessonOf(id);
    assert.ok(lesson, id);
    (levels[id.split(".")[0]] ??= []).push(lesson.kind === "reading" ? lesson.metrics.label : lesson.level.label);
  }
  assert.deepEqual(levels, { vocab: ["初級", "中級", "中級"], phrase: ["初級", "中級", "初級"], grammar: ["初級", "中級", "中級", "中級"], reading: ["入門", "標準", "進階"] });
});

test("every lesson asks first, explains, changes a condition and leaves one line", () => {
  for (const [id, d] of entries) {
    for (const text of [d.goal, d.recall.ask, d.recall.hint, d.recall.en, d.recall.zh, d.recall.why, d.change.ask, d.change.hint, d.change.en, d.change.zh, d.takeaway, d.next]) assert.ok(text?.trim(), id);
    assert.ok(d.contrast.rows.length >= 3 && d.change.checks.length >= 3, id);
    assert.ok(!recallHtml(d, say).split("<details>")[0].includes(d.recall.en), `${id} shows the answer before the learner tries`);
    assert.ok(!d.recall.hint.includes(d.recall.en), id);
  }
});

test("word and phrase lessons explain every one of their own cards", () => {
  for (const [id, d] of entries.filter(([key]) => /^(vocab|phrase)/.test(key))) {
    const items = lessonOf(id).items;
    assert.deepEqual(Object.keys(d.cards), items.map((i) => i.term), id);
    for (const item of items) {
      const word = item.term.replace(/[.?!]/g, "").toLowerCase();
      assert.ok(!d.cards[item.term].cue.toLowerCase().includes(word), `${id}: the cue gives away ${item.term}`);
    }
  }
});

test("lines to avoid are marked and never recorded or playable", () => {
  let avoided = 0;
  for (const [id, d] of entries) for (const row of d.contrast.rows.filter((r) => r[3] === "avoid")) {
    avoided++;
    assert.equal(CLIPS[row[1]], undefined, id);
    assert.ok(!spokenLines(d).some(([, text]) => text === row[1]), id);
    assert.ok(!contrastHtml(d, say).includes(`data-text="${row[1]}"`), id);
  }
  assert.ok(avoided >= 5);
});

test("the task before reading does not give away an answer", () => {
  for (const [id, d] of entries.filter(([key]) => key.startsWith("reading."))) {
    const html = beforeHtml(d).toLowerCase();
    for (const q of groups.find((g) => `reading.${g.id}` === id).questions) assert.ok(!html.includes(q.options[q.answer].toLowerCase()), `${id}: ${q.options[q.answer]}`);
    assert.ok(!html.includes(d.recall.en.toLowerCase()), id);
  }
});

test("an expected shipping date is never taught as a promise", () => {
  const d = CORE_DEPTH["grammar.intermediate.1.1"];
  assert.match(d.recall.en, /expect to .*not confirmed/);
  assert.doesNotMatch(d.change.en, /\bwill (?:arrive|ship)\b/);
  assert.match(CORE_DEPTH["reading.g-biz-d07"].change.en, /before deciding on the order quantity/);
  assert.doesNotMatch(CORE_DEPTH["vocab.intermediate.3.2"].change.en, /\bapproved\b|confirmed/);
});

test("typed and recorded practice is optional and never saved", () => {
  for (const [, d] of entries) {
    const html = changeHtml(d, say);
    if (d.change.write) assert.match(html, /<textarea(?![^>]*(?:name|id)=)/);
  }
  const view = readFileSync(new URL("../codex/js/course-view.js", import.meta.url), "utf8");
  assert.doesNotMatch(view, /textarea/);
  assert.doesNotMatch(readFileSync(new URL("../codex/js/lesson-depth.js", import.meta.url), "utf8"), /localStorage|fetch\(/);
});

test("lesson blocks escape their text", () => {
  const bad = "<img src=x>";
  const d = { goal: bad, recall: { ask: bad, hint: bad, en: bad, zh: bad, why: bad }, before: { task: bad, steps: [bad] }, contrast: { title: bad, rows: [[bad, bad, bad], [bad, bad, bad, "avoid"]] }, change: { ask: bad, hint: bad, en: bad, zh: bad, checks: [bad], write: true, record: true }, takeaway: bad, memo: bad, next: bad, promise: bad };
  for (const html of [recallHtml(d, () => ""), beforeHtml(d), contrastHtml(d, () => ""), changeHtml(d, () => ""), nextStepHtml(d, () => "", true), useHtml({ tip: bad, en: bad, zh: bad }, () => "")]) assert.ok(!html.includes(bad));
});

const BACK = Object.entries(DEPTH).filter(([, d]) => d.again).map(([id]) => id);
const at = (day, minute = 0) => new Date(2026, 11, day, 20, minute).toISOString();
const done = (day, minute = 0, more = {}) => ({ done: true, score: 1, at: at(day, minute), first: at(day, minute), ...more });
const planOn = (progress, day) => returnPlan({ progress, srs: {}, conversation: { done: [], current: null, last: null }, daily: loadDaily(null), previousVoice: { done: [] }, groups, now: +new Date(2026, 11, day, 21) });
const offered = (progress, day) => planOn(progress, day).again.map((a) => a.hash.split("again.")[1]);

test("only lessons without a review queue return, and the closing line promises an order, not a day", () => {
  assert.ok(BACK.every((id) => /^(biz|grammar|reading)\./.test(id)));
  for (const id of BACK) {
    assert.match(DEPTH[id].promise, /從明天起.*依序顯示/, id);
    assert.doesNotMatch(DEPTH[id].promise, /明天首頁會出現/, id);
  }
});

test("five lessons finished on one day come back two at a time, in the order they were finished", () => {
  const order = [...BACK].reverse();
  const progress = Object.fromEntries(order.map((id, i) => [id, done(10, i)]));
  assert.deepEqual(offered(progress, 10), []);
  for (let left = [...order]; left.length; left.shift()) {
    assert.deepEqual(offered(progress, 11), left.slice(0, 2));
    progress[left[0]].reviewed = at(11, 30);
  }
  assert.deepEqual(offered(progress, 11), []);
  assert.deepEqual(offered(progress, 12), [], "a finished review came back");
});

test("a waiting lesson keeps its place in line for a week and then leaves", () => {
  const [a, b, c] = BACK;
  const progress = { [a]: done(10), [b]: done(11), [c]: done(12) };
  assert.deepEqual(offered(progress, 17), [a, b]);
  assert.deepEqual(offered(progress, 18), [b, c], "the oldest expires and the next moves up");
  assert.deepEqual(offered(progress, 20), []);
});

test("waiting reviews never replace the unfinished lesson of another course", () => {
  const progress = Object.fromEntries(BACK.map((id, i) => [id, done(10, i)]));
  progress.last = { track: "vocab", lesson: "vocab.beginner.1.2", title: "家人 · 第 2 課", level: "初級" };
  for (const day of [11, 14, 17, 18]) assert.equal(planOn(progress, day).next.hash, "#learn/vocab/vocab.beginner.1.2", `day ${day}`);
});

test("the careful wording stays: will is not a promise by itself, need takes a noun or to + verb", () => {
  const future = CORE_DEPTH["grammar.intermediate.1.1"], approval = CORE_DEPTH["vocab.intermediate.3.2"], be = CORE_DEPTH["grammar.beginner.1.1"];
  assert.doesNotMatch(JSON.stringify(future), /will 是答應/);
  assert.equal(future.contrast.extra.rows.length, 3);
  assert.deepEqual(approval.contrast.extra.rows.map((r) => r[1]), ["We need approval.", "We need to confirm the price."]);
  assert.deepEqual(be.contrast.extra.rows.map((r) => r[1]), ["I’m here.", "She works in Taipei."]);
  assert.deepEqual(CORE_DEPTH["vocab.beginner.1.1"].contrast.extra.rows.map((r) => r[0]), ["姊姊", "妹妹", "哥哥", "弟弟"]);
});

test("a sample that was seen, or a photo of one, is never taught as approved", () => {
  const d = CORE_DEPTH["reading.g-trade-r07"];
  assert.match(d.change.en, /final decision after we check the actual sample/);
  assert.doesNotMatch(spokenLines(d).map(([, text]) => text).join(" "), /\bapproved?\b/);
  assert.doesNotMatch(CORE_DEPTH["grammar.intermediate.1.2"].change.en, /\bwill (?:arrive|deliver|ship)\b/);
  assert.match(CORE_DEPTH["grammar.intermediate.2.1"].memo, /don’t have to 是不用做，不是不可以做/);
});
