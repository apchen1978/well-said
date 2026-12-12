import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PREEXAM_PRINCIPLE, PREEXAM_BLOCKS, PREEXAM_WARMUP, PREEXAM_TRAPS, PREEXAM_PACE, PREEXAM_RESCUE, PREEXAM_SOURCES } from "../codex/js/preexam.js";

const app = readFileSync(new URL("../codex/js/app.js", import.meta.url), "utf8");
const zh = /[一-鿿]/;

test("the pre-exam routine runs in time order and every item can be ticked off", () => {
  assert.deepEqual(PREEXAM_BLOCKS.map((block) => block.id), ["leave", "road", "gate", "seat"]);
  const ids = [];
  for (const block of PREEXAM_BLOCKS) {
    assert.match(block.when, zh);
    assert.ok(block.items.length >= 3, block.id);
    for (const item of block.items) { assert.match(item.text, zh, item.id); ids.push(item.id); }
  }
  assert.equal(new Set(ids).size, ids.length, "item ids must be unique because ticks are saved by id");
  assert.match(PREEXAM_PRINCIPLE, zh);
});

test("it never states test-centre rules as fact and tells people to check their exam notice", () => {
  const text = JSON.stringify(PREEXAM_BLOCKS);
  assert.ok(text.includes("考試通知"));
  assert.ok(!/一定要帶|必須攜帶/.test(text));
});

test("the warm-up buttons point at real actions in the app", () => {
  assert.equal(PREEXAM_WARMUP.length, 4);
  for (const { action } of PREEXAM_WARMUP) assert.ok(app.includes(`case "${action}"`), `${action} has no handler`);
});

test("there are ten traps covering listening, grammar and Part 7, plus pacing, rescue tips and sources", () => {
  assert.equal(PREEXAM_TRAPS.length, 10);
  assert.equal(new Set(PREEXAM_TRAPS.map((trap) => trap.id)).size, 10);
  const parts = PREEXAM_TRAPS.map((trap) => trap.part).join(" ");
  for (const part of ["Part 1", "Part 2", "Part 3/4", "Part 5", "Part 7"]) assert.ok(parts.includes(part), part);
  assert.ok(PREEXAM_TRAPS.some((trap) => /insist/.test(trap.body) && /原形/.test(trap.body)));
  assert.ok(PREEXAM_PACE.rows.length >= 4 && PREEXAM_PACE.note.includes("調整"));
  assert.ok(PREEXAM_RESCUE.length >= 3);
  assert.ok(PREEXAM_SOURCES.length >= 4);
  for (const source of PREEXAM_SOURCES) assert.match(source.href, /^https:\/\//);
});

test("exam links and full mocks are inside the collapsed TOEIC group", () => {
  const start = app.indexOf('id="toeic">');
  const end = app.indexOf('id="offline-card"');
  const exam = app.slice(start, end);
  assert.ok(start > app.indexOf('id="nav-ult"') && end > start);
  for (const section of ["nav-review", "nav-more", "nav-mock", "nav-listening-mock", "nav-parts", "nav-mini", "nav-listen-top"]) assert.ok(exam.includes('id="' + section + '"'), section);
  for (const block of ["preExamCard()", "examPrepBlocks()", "todayStrip(", "resumeCard()"]) assert.ok(exam.includes(block), block);
  for (const action of ["preexam-open", "preexam-reset", "start-warmup", "preexam-tick"]) assert.ok(app.includes(action), action);
  assert.ok(app.includes('data-action="ultimate"') && app.includes("function renderUltimate"));
});

test("the teaching area no longer mentions the exam brand or exam-prep wording", () => {
  const page = readFileSync(new URL("../codex/index.html", import.meta.url), "utf8");
  const manifest = readFileSync(new URL("../codex/manifest.webmanifest", import.meta.url), "utf8");
  for (const text of [page, manifest]) assert.ok(!/TOEIC|多益|ETS/i.test(text), "no exam brand in the page shell or manifest");
  const start = app.indexOf('<header class="home-header">');
  const end = app.indexOf('id="toeic"', start);
  const home = app.slice(start, end);
  assert.ok(start > 0 && end > start);
  assert.ok(!/TOEIC|多益|\bETS\b|備考|模考/.test(home), "teaching template has no exam brand or prep wording");
});
