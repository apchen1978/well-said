import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../codex/js/app.js", import.meta.url), "utf8");
const practice = app.slice(app.indexOf("function practiceHtml("), app.indexOf("function homeFooter("));

test("the TOEIC area is one overview strip and five closed groups, in a fixed order", () => {
  const ids = [...practice.matchAll(/<details class="card fold toeic-group" id="([\w-]+)"(?! open)/g)].map((m) => m[1]);
  assert.deepEqual(ids, ["nav-review", "toeic-prep", "nav-more", "toeic-mocks", "toeic-more"]);
  assert.ok(practice.indexOf("${todayStrip(") < practice.indexOf('id="nav-review"'), "today strip stays outside the groups");
  assert.equal((practice.match(/<details\b/g) || []).length - (practice.match(/<\/details>/g) || []).length, 0, "every fold is closed");
  assert.doesNotMatch(practice, /data-action="home-jump" data-target="nav-(mock|listening-mock|preexam)"/, "the old jump-button row is gone");
});

test("each target sits in the right group", () => {
  const where = (needle) => {
    const at = practice.indexOf(needle);
    const opens = [...practice.slice(0, at).matchAll(/id="(nav-review|toeic-prep|nav-more|toeic-mocks|toeic-more)"/g)];
    return opens.at(-1)?.[1];
  };
  assert.equal(where("wrongReasonSummary()"), "nav-review");
  assert.equal(where("${preExamCard()}"), "toeic-prep");
  assert.equal(where('id="nav-listen-top"'), "nav-more");
  assert.equal(where('id="nav-mini"'), "nav-more");
  assert.equal(where('id="nav-mock"'), "toeic-mocks");
  assert.equal(where('id="nav-listening-mock"'), "toeic-mocks");
  assert.equal(where("${examPrepBlocks()}"), "toeic-more");
});

test("a jump opens every fold around its target", () => {
  assert.match(app, /for \(let fold = el\?\.closest\?\.\("details"\); fold; fold = fold\.parentElement\?\.closest\?\.\("details"\)\)/);
});
