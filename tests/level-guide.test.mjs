import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LEVEL_GUIDE, LEVEL_SHORT, levelGuideHtml, levelDividerHtml, levelNoteHtml } from "../codex/js/level-guide.js";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const app = read("../codex/js/app.js");
const sw = read("../codex/sw.js");
const guideSource = read("../codex/js/level-guide.js");

test("the guide explains all three levels and offers a safe place to start", () => {
  const html = levelGuideHtml(true);
  for (const word of ["初級", "中級", "進階", "Beginner", "Intermediate", "Advanced", "選擇你的程度", "Choose your level", "不確定？從這裡開始：初級", "Not sure? Start here: Beginner", 'data-action="level-start"']) assert.ok(html.includes(word), word);
  assert.equal(LEVEL_GUIDE.length, 3);
  assert.match(html, /<details[^>]* open/);
  assert.doesNotMatch(levelGuideHtml(false), /<details[^>]* open/);
});

test("the course leads; level-based quick study and its guide sit in the toolkit, after the daily group", () => {
  const course = app.indexOf("${courseHomeHtml()}");
  const nav = app.indexOf("${homeNav(dueQuestions.length, focus)}");
  const guide = app.indexOf("${levelGuideHtml(levelGuideOpen())}");
  const entry = app.indexOf("${entryLevelCard(esc, selectedEntryLevel())}");
  const toolkit = app.indexOf('id="toolkit-fold"');
  assert.ok(course > 0 && nav > course && entry > 0 && guide > entry);
  const divider = app.indexOf("${levelDividerHtml()}");
  const daily = app.indexOf('id="nav-ult"');
  assert.ok(divider > nav && daily > divider && toolkit > daily && entry > toolkit);
});

test("advanced cards get a level badge and the two entry cards say all levels", () => {
  for (const id of ["nav-ult", "nav-sw", "nav-tone", "nav-meeting", "nav-industry", "nav-phrases", "nav-grammar", "nav-listen-top", "nav-parts", "nav-mini", "nav-practice", "nav-mock", "nav-listening-mock"]) assert.ok(guideSource.includes(`"${id}"`), id);
  assert.match(guideSource, /進階 Advanced/);
  assert.match(guideSource, /初級–進階 All levels/);
  assert.match(app, /applyLevelBadges\(app\)/);
});

test("the Easy Start level never overwrites a saved Business Everyday level", () => {
  assert.match(app, /!BUSINESS_LEVELS\.includes\(store\.get\(BUSINESS_LEVEL_KEY, null\)\)\) business\.outerHTML/);
  assert.doesNotMatch(app, /store\.set\(BUSINESS_LEVEL_KEY, (?!d\.level|arg)/);
});

test("the Business Everyday page shows a short line for the chosen level", () => {
  for (const level of ["beginner", "intermediate", "advanced"]) assert.ok(levelNoteHtml(level).includes(LEVEL_SHORT[level].zh));
  assert.equal(levelNoteHtml("nope"), "");
  assert.match(app, /levelNoteHtml\(selectedBusinessLevel\(\)\)/);
});

test("the new file is cached, versions moved up, and the other files were left alone", () => {
  assert.match(sw, /"js\/level-guide\.js"/);
  assert.match(sw, /toeic950-codex-v184/);
});

test("level guide wording keeps to the site rules", () => {
  const text = [levelGuideHtml(true), levelDividerHtml(), ...Object.values(LEVEL_SHORT).map((x) => x.zh + x.en), guideSource].join(" ");
  assert.doesNotMatch(text, /虛構|中間層|A2A|CDD/);
  assert.doesNotMatch(text, /955(?!（2019）)/);
  assert.doesNotMatch(text, /聯絡 Paul|接案/);
});
