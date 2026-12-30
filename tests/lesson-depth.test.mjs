import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { DEPTH } from "../codex/js/lesson-depth.js";
import { CLIPS } from "../codex/js/lesson-depth-audio.js";
import { isAllowedPath } from "../codex/serve.mjs";
import { returnPlan, planHtml, offersAgain } from "../codex/js/return-plan.js";
import { loadDaily } from "../codex/js/course-goal.js";
import { markDone } from "../codex/js/course.js";

const lines = (d) => [d.recall.en, ...(d.demo?.lines ?? []).map(([, en]) => en), ...d.contrast.rows.map((r) => r[1]), d.contrast.more[1], d.change.en, ...(d.takeaway ? [d.takeaway] : [])];
const at = (file) => new URL(`../codex/${file}`, import.meta.url);

test("every added English line has a recording that the desktop server will serve", () => {
  const all = new Set(Object.values(DEPTH).flatMap(lines));
  assert.deepEqual(Object.keys(CLIPS).sort(), [...all].sort());
  for (const file of Object.values(CLIPS)) {
    assert.ok(existsSync(at(file)) && readFileSync(at(file)).length > 1000, file);
    assert.ok(isAllowedPath(`/${file}`), file);
  }
  assert.equal(readdirSync(at("audio/depth-v1")).length, new Set(Object.values(CLIPS)).size);
});

test("the added blocks are part of the offline shell", () => {
  const worker = readFileSync(at("sw.js"), "utf8");
  for (const file of ["js/lesson-depth.js", "js/lesson-depth-audio.js"]) assert.ok(worker.includes(`"${file}"`), file);
});

test("a payment request can be sent for review without reading as approved", () => {
  const rows = DEPTH["biz.intermediate.quote"].contrast.rows.map((r) => r[1]);
  assert.ok(rows.includes("I can ask our finance team to review your request for payment 90 days after delivery."));
  assert.ok(rows.includes("I’ve asked our finance team to review your request."));
});

const ID = "biz.intermediate.quote";
const evening = (day) => new Date(2026, 11, day, 20);
const planOn = (record, day, extra = {}) => returnPlan({ progress: { [ID]: record, ...extra }, srs: {}, conversation: { done: [], current: null, last: null }, daily: loadDaily(null), previousVoice: { done: [] }, now: +new Date(2026, 11, day, 21) });
const finished = { done: true, score: 1, at: evening(10).toISOString(), first: evening(10).toISOString() };

test("the payment lesson comes back on home from the next day, for a week", () => {
  assert.equal(planOn(finished, 10).again.length, 0);
  assert.equal(planOn(finished, 11).again[0].hash, `#learn/biz/again.${ID}`);
  assert.equal(planOn(finished, 17).again.length, 1);
  assert.equal(planOn(finished, 18).again.length, 0);
  assert.match(planHtml(planOn(finished, 11)), /再說一次/);
});

test("finishing again never restarts the week", () => {
  const progress = { [ID]: { ...finished } };
  markDone(progress, ID, 1); // redone later: `at` moves, `first` stays
  assert.equal(progress[ID].first, finished.first);
  for (const day of [11, 12, 13]) assert.equal(planOn({ ...finished, at: evening(11).toISOString() }, day).again.length, 0, `day ${day}`);
  for (const day of [11, 12, 13]) assert.equal(planOn({ ...finished, reviewed: evening(11).toISOString() }, day).again.length, 0, `day ${day}`);
  markDone(progress, "biz.beginner.quote", 1);
  assert.deepEqual(Object.keys(progress["biz.beginner.quote"]), ["done", "score", "at"]);
});

test("reviewing leaves another unfinished lesson as the place to continue", () => {
  const last = { track: "vocab", lesson: "vocab.beginner.1.2", title: "家人 · 第 2 課", level: "初級" };
  const plan = planOn(finished, 11, { last });
  assert.equal(plan.next.hash, "#learn/vocab/vocab.beginner.1.2");
  assert.equal(plan.again.length, 1);
});

test("an old record without a first date keeps its completion date when redone", () => {
  const old = evening(1).toISOString();
  const progress = { [ID]: { done: true, score: 1, at: old } };
  markDone(progress, ID, 1, true);
  assert.equal(progress[ID].first, old);
  assert.notEqual(progress[ID].at, old);
  const tomorrow = Date.parse(progress[ID].at) + 86400000;
  assert.equal(offersAgain(progress[ID], tomorrow), false);
  for (const record of [undefined, { done: true, score: 1, at: "not a date" }]) {
    const fresh = record ? { [ID]: record } : {};
    markDone(fresh, ID, 1, true);
    assert.equal(fresh[ID].first, fresh[ID].at);
    assert.equal(offersAgain(fresh[ID], Date.parse(fresh[ID].at) + 86400000), true);
  }
});
